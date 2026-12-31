const db = require('../config/db');
const { createStripeCheckoutSession, retreiveStripeSession } = require('../services/stripeServices');

exports.getTopupHistory = async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT
        t.transaction_id,
        t.member_id,
        t.amount_php,
        t.hours_added,
        t.status,
        t.payment_method,
        t.stripe_session_id,
        t.created_at
      FROM topup_transactions t
      ORDER BY t.transaction_id DESC
    `);
    res.json(rows);
  } catch (err) {
    next(err);
  }
};
exports.initiateTopUp = async (req, res, next) => {
    try {
        const { member_id, amount_php } = req.body;
        if (!member_id || !amount_php || amount_php < 20) {
            return res.status(400).json({ error: 'Valid member_id and minumum amount of PHP 20 are required'});
        }

        const ratePerHour = 25;
        const hoursCredited = Number((amount_php / ratePerHour).toFixed(2));

        const [[member]] = await db.query('SELECT username FROM members WHERE member_id = ?', [member_id]);
        if (!member) return res.status(404).json({ error: 'Member not found'});

        const checkout = await createStripeCheckoutSession({
            memberId: member_id,
            username: member.username,
            amountPhp: amount_php,
            hoursCredited
        });

        const [result] = await db.query(
            `INSERT INTO topup_transactions (member_id, paymongo_session_id, amount_php, hours_credited, payment_status)
             VALUES (?, ?, ?, ?, 'Pending')`,
            [member_id, checkout.session_id, amount_php, hoursCredited]
        );

        res.status(201).json({
            message: 'Checkout session created',
            txn_id: result.insertId,
            stripe_session_id: checkout.session_id,
            checkout_url: checkout.checkout_url,
            hours_to_credit: hoursCredited
        });
    } catch (err) {
        res.status(502).json({
            error: 'Stripe Checkout Error',
            details: err.message
        });
    }
};

exports.createTopup = async (req, res, next) => {
  try {
    const {
      member_id,
      amount_php,
      hours_credited,
      payment_status = 'Paid',
      payment_method = 'Cash' // 'Cash' or 'Online'
    } = req.body;

    if (!member_id || amount_php === undefined || hours_credited === undefined) {
      return res.status(400).json({ error: 'member_id, amount_php, and hours_credited are required' });
    }

    const [result] = await db.query(
      `INSERT INTO transactions (member_id, amount_php, hours_credited, payment_status, payment_method)
       VALUES (?, ?, ?, ?, ?)`,
      [member_id, Number(amount_php), Number(hours_credited), payment_status, payment_method]
    );

    // Add the credited hours directly to the member's balance
    await db.query(
      `UPDATE members
       SET hours_balance = GREATEST(0, hours_balance - ?)
       WHERE member_id = ?`,
      [Number(hours_credited), member_id]
    );

    res.status(201).json({
      message: `Transaction recorded via ${payment_method}`,
      txn_id: result.insertId
    });
  } catch (err) {
    next(err);
  }
};

exports.updateTopup = async (req, res, next) => {
  try {
    const id = req.params.id;
    const {
      member_id,
      amount_php,
      hours_added,
      status,
      payment_method
    } = req.body;

    // 1. Get the existing row BEFORE updating
    const [rows] = await db.query(
      `SELECT * FROM topup_transactions WHERE transaction_id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const oldRow = rows[0];

    // 2. Apply the update
    await db.query(
      `UPDATE topup_transactions
       SET member_id      = COALESCE(?, member_id),
           amount_php     = COALESCE(?, amount_php),
           hours_added    = COALESCE(?, hours_added),
           status         = COALESCE(?, status),
           payment_method = COALESCE(?, payment_method)
       WHERE transaction_id = ?`,
      [
        member_id ?? null,
        amount_php ?? null,
        hours_added ?? null,
        status ?? null,
        payment_method ?? null,
        id
      ]
    );

    // 3. Detect what changed
    const newStatus = status ?? oldRow.status;
    const newMethod = payment_method ?? oldRow.payment_method;

    const changes = {};
    if (oldRow.status !== newStatus) {
      changes.status = `${oldRow.status} -> ${newStatus}`;
    }
    if (oldRow.payment_method !== newMethod) {
      changes.payment_method = `${oldRow.payment_method || '(empty)'} -> ${newMethod}`;
    }

    const becamePaid = oldRow.status === 'pending' && newStatus === 'paid';

    // Log clearly in your Command Prompt
    if (Object.keys(changes).length > 0) {
      console.log(`Transaction #${id} updated:`, changes);
      if (becamePaid) {
        console.log(`Transaction #${id} changed from pending to paid!`);
      }
    }

    res.json({
      message: 'Transaction updated successfully',
      becamePaid,
      changes
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteMemberTopups = async (req, res, next) => {
  try {
    const memberId = req.params.memberId;

    const [result] = await db.query(
      `DELETE FROM topup_transactions WHERE member_id = ?`,
      [memberId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'No transactions found for this member' });
    }

    res.json({
      message: `Deleted ${result.affectedRows} transaction(s) for member #${memberId}`,
      deletedCount: result.affectedRows
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteTopup = async (req, res, next) => {
  try {
    const id = req.params.id;

    const [result] = await db.query(
      `DELETE FROM topup_transactions WHERE transaction_id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    res.json({ message: 'Transaction deleted successfully' });
  } catch (err) {
    next(err);
  }
};


exports.verifyStripeSession = async (req, res, next) => {
    const conn = await db.getConnection();
    try{
        const { session_id } = req.params;

        const session = await retreiveStripeSession(sessionId);
        if (session.payment_status !== 'paid') {
            return res.status(400).json({
                error: 'Payment not completed yet!',
                payment_status: session.payment_status
            });
        }

        await conn.beginTransaction();

        const [txns] = await conn.query(
            `SELECT * FROM topup_transactions 
             WHERE paymongo_session_id = ? AND payment_status = 'Pending' FOR UPDATE`,
            [sessionId]
        );

        if (txns.length === 0) {
            await conn.rollback();
            return res.json({ message: 'Transaction already verified and credited'});
        }

        const { txn_id, member_id, hours_credited } = txns[0];

        await conn.query(`UPDATE topup_transactions SET payment_status = 'Paid' WHERE txn_id = ?`, [txn_id]);
        await conn.query(
            `UPDATE members SET hours_balance = hours_balance + ? WHERE member_id = ?`,
            [hours_credited, member_id]
        );

        await conn.commit();
        
        res.json({
            message: 'Payment verified and hours credited',
            stripe_session_id: sessionId
        });
    } catch {
        await conn.rollback();
        res.status(502).json({ error: 'Stripe Verification Error', details: err.message });
    } finally {
        conn.release();
    }
};



