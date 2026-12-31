const express = require('express');
const cors = require('cors');
require('dotenv').config();

const gameRoute = require('./routes/gameRoute');
const memberRoute = require('./routes/memberRoute');
const sessionRoute = require('./routes/sessionsRoute');
const stationRoute = require('./routes/stationRoute');
const topupRoute = require('./routes/topupRoute');

const errorHandler = require('./middlewares/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));


app.use('/api/games', gameRoute);
app.use('/api/members', memberRoute);
app.use('/api/sessions', sessionRoute);
app.use('/api/stations', stationRoute);
app.use('/api/topup', topupRoute);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));
