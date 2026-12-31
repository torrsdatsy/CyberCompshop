const db = require("../config/db");

exports.getAllMembers = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM members ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
};

exports.createMembers = async (req, res, next) => {
  try {
    const { username, email, password, hours_balance = 0 } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'username, email, and password are required' });
    }

    const [result] = await db.query(
      `INSERT INTO members (username, email, password, hours_balance)
       VALUES (?, ?, ?, ?)`,
      [username, email, password, Number(hours_balance)]
    );

    res.status(201).json({
      message: 'Member created successfully',
      member_id: result.insertId
    });
  } catch (err) {
    next(err);
  }
};

exports.updateMembers = async (req, res, next) => {
  try {
    const { username, email, password, hours_balance } = req.body;
    const memberId = req.params.id;

    const newPassword = password && password.trim() !== '' ? password : null;

    const [result] = await db.query(
      `UPDATE members
       SET username      = COALESCE(?, username),
           email         = COALESCE(?, email),
           password      = COALESCE(?, password),
           hours_balance = COALESCE(?, hours_balance)
       WHERE member_id = ?`,
      [
        username ?? null,
        email ?? null,
        newPassword,
        hours_balance !== undefined && hours_balance !== '' ? Number(hours_balance) : null,
        memberId
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Member not found' });
    }

    res.json({ message: 'Member updated successfully' });
  } catch (err) {
    next(err);
  }
};

exports.deleteMembers = async (req, res, next) => {
  try {
    await db.query("DELETE FROM members WHERE member_id = ?", [req.params.id]);
    res.json({ message: "Member Deleted.." });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, password, role } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const [rows] = await db.query(
      'SELECT * FROM members WHERE username = ? AND role = ?',
      [username, role]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Account not found.' });
    }

    const user = rows[0];

    if (password !== user.password) {
      return res.status(401).json({ error: `Incorrect password for this ${role}.` });
    }

    delete user.password;
    res.json({ message: 'Login successful', user });
  } catch (err) {
    next(err);
  }
};