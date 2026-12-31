const express = require('express');
const router = express.Router();

const gameController = require('../controllers/gameController');

// Game Catalog + RAWG Integration
router.get('/search', gameController.searchExternalGames);
router.get('/', gameController.getAllGames);
router.post('/', gameController.addGameToShop);
router.put('/:id', gameController.updateGame);
router.delete('/:id', gameController.deleteGame);

module.exports = router;