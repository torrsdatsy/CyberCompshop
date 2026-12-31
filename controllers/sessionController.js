const db = require('../config/db');

exports.getAllSessions = async (req, res, next) => {
    try {
        const [rows] = await db.query(
            `SELECT s.*, m.username, st.station_code
            FROM sessions s
            JOIN members m ON s.member_id = m.member_id
            JOIN stations st ON s.station_id = st.station_id
            ORDER BY s.started_at DESC`
        );
        res.json(rows);
    } catch (err) {
        next(err);
    }
};

exports.startSessions = async (req, res, next) => {
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        const { member_id, station_id, hours_booked } = req.body;

        const [[member]] = await conn.query(
            'SELECT hours_balance FROM members WHERE member_id = ?', [member_id]
        );

        const [[stations]] = await conn.query(
            'SELECT hourly_rate, status FROM stations WHERE station_id = ?', [station_id]
        );

        if (!station || station.status !== 'Available') {
            throw new Error('Station is not available');
        }
        if(!member || member.hours_balance < hours_booked) {
            throw new Error('Insufficient hours balance');
        } 

        const totalCost = hours_booked * stations.hourly_rate

        await conn.query('UPDATE members SET hours_balance = hours_balance - ? WHERE member_id', [hours_booked, member_id]);
        await conn.query('UPDATE stations SET status = "In-Use" WHERE station_id = ?', [station_id]);

        const [result] = await db.query(
            'INSERT INTO sessions (member_id, station_id, hours_booked, total_cost) VALUES (?, ?, ?, ?)',
            [member_id, station_id, hours_booked, totalCost]  
        );

        await conn.commit();
        res.status(201).json({ message: 'Session Started', session_id: result.insertId });
    } catch (err) {
        await conn.rollback();
        res.status(400).json({ err: err.message });
    } finally {
        conn.release();
    }
};

exports.completeSessions = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { incident_note } = req.body;

        const [[session]] = await db.query(
            'SELECT station_id FROM sessions WHERE session_id = ?', [id]
        );
        if (!session) {
            return res.status(401).json({ message: 'Session not found'});
        }

        await db.query(
            'UPDATE sessions SET session_status = "Completed", incident_note = ?, WHERE session_id = ?',
            [incident_note || null, id]
        );
        const nextStatus = incident_note ? 'Maintenance' : 'Available';
        await db.query('UPDATE stations SET status = ?, WHERE station_id = ?', nextStatus, session.station_id);

        res.json({ message: `Session completed. Station marked as ${nextStatus}`});
    } catch (err) {
        next(err);
    }
};