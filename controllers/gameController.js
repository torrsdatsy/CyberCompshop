const db = require('../config/db');
const { searchAndMapGames } = require('../services/RAWG_services');

exports.searchExternalGames = async (req, res, next) => {
    try {
        const { q } = req.query;
        if(!q || q.trim() === '') {
            return res.status(400).json({
                error: 'Search query is required!'
            });
        }

        const mappedGames = await searchAndMapGames(q);
        res.json(mappedGames);
    } catch (err) {
        res.status(502).json({ error: err.message});
    }
};

exports.getAllGames = async (req, res, next) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM installed_games ORDER BY title ASC'
        );
        res.json(rows);
    } catch (err) {
        next(err);
    }
};

exports.addGameToShop = async (req, res, next) => {
    try {
        const { rawg_id, title, genres, rating } = req.body;
        if (!rawg_id || !title) {
            return res.status(400).json({ error: 'rawg_id and title are required' });
        }

        const [result] = await db.query(
            'INSERT INTO installed_games (rawg_id, title, genres, rating) VALUES (?, ?, ?, ?)',
            [rawg_id, title, genres || null, rating || null]
        );

        res.status(201).json({
            message: 'Game added to shop successfully',
            game_id: result.insertId
        });
    } catch (err) {
        next(err);
    }
};

exports.updateGame = async (req, res, next) => {
    try {
        const { rawg_id, title, genres, rating } = req.body;
        const [result] = await db.query(
            'UPDATE installed_games SET rawg_id = ?, title = ?, genres = ?, rating = ? WHERE game_id = ?',
            [rawg_id, title, genres || null, rating || null, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Game not found' });
        }
        res.json({ message: 'Game updated successfully' });
    } catch (err) {
        next(err);
    }
};

exports.deleteGame = async (req, res, next) => {
    try {
        const [result] = await db.query('DELETE FROM installed_games WHERE game_id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Game not found' });
        }
        res.json({ message: 'Game deleted successfully' });
    } catch (err) {
        next(err);
    }
};