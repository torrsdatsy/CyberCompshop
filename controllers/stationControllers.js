const db = require('../config/db');

exports.getAllStations = async (req, res, next) => {
    try {
        const [rows] = await db.query('SELECT * FROM stations ORDER BY station_code ASC');
        res.json(rows);
    } catch (err) {
        next(err);
    }
};

exports.createStations = async (req, res, next) => {
    try {
        const { station_code, station_type, specs, hourly_rate } = req.body;
        const [result] = await db.query(
            'INSERT INTO stations (station_code, station_type, specs, hourly_rate) VALUES (?, ?, ?, ?)',
            [station_code, station_type, specs, hourly_rate]
        );
        res.status(201).json({ message: 'Station Created', station_id: result.insert});
    } catch (err) {
        next(err);
        res.status(400).json({ message: 'Failed to create'});
    }
};


exports.updateStations = async (req, res, next) => {
  try {
    const { station_code, station_type, specs, hourly_rate, status } = req.body;

    const [result] = await db.query(
      `UPDATE stations
       SET station_code = COALESCE(?, station_code),
           station_type = COALESCE(?, station_type),
           specs        = COALESCE(?, specs),
           hourly_rate  = COALESCE(?, hourly_rate),
           status       = COALESCE(?, status)
       WHERE station_id = ?`,
      [
        station_code ?? null,
        station_type ?? null,
        specs ?? null,
        hourly_rate ?? null,
        status ?? null,
        req.params.id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Station not found' });
    }

    res.json({ message: 'Station updated successfully' });
  } catch (err) {
    next(err);
  }
};

exports.deleteStations = async (req, res, next) => {
    try {
        await db.query('DELETE FROM stations WHERE station_id = ?', [req.params.id]);
        res.json({ message: 'Station Deleted..'});
    } catch (err) {
        next(err);
        res.json({ message: 'Unable to delete stations' });
    }
};