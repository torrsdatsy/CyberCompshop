const axios = require('axios');
const RAWG_BASE_URL = 'https://api.rawg.io/api';

async function searchAndMapGames(query) {
    const response = await axios.get(`${RAWG_BASE_URL}/games`, {
        params: {
            key: process.env.RAWG_API_KEY,
            search: query,
            page_size: 10
        }
    });

    return response.data.results.map(game => ({
        rawg_id: game.id,
        title: game.name,
        genres: games.genres.map(g => g.name).join(', '),
        cover_image_url: game.background_image,
        released_date: game.released,
        rating: game.rating
    }));
}

module.exports = { searchAndMapGames };