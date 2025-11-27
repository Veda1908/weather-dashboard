const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'searches.json');

// GET /api/weather
app.get('/api/weather', (req, res) => {
    const city = req.query.city;
    const weatherData = {
        city: city,
        temperature: Math.floor(Math.random() * 30) + 10,
        humidity: Math.floor(Math.random() * 50) + 30,
        windSpeed: Math.floor(Math.random() * 20) + 5,
        description: 'Sunny',
        icon: '☀️',
        country: 'US'
    };
    res.json(weatherData);
});

// POST /api/searches
app.post('/api/searches', (req, res) => {
    const { city } = req.body;
    let searches = [];
    
    if (fs.existsSync(DATA_FILE)) {
        searches = JSON.parse(fs.readFileSync(DATA_FILE));
    }
    
    searches.unshift({
        id: Date.now().toString(),
        city: city,
        timestamp: new Date().toISOString()
    });
    
    if (searches.length > 10) searches = searches.slice(0, 10);
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(searches));
    res.json({ message: 'Search saved' });
});

// GET /api/searches
app.get('/api/searches', (req, res) => {
    if (fs.existsSync(DATA_FILE)) {
        const searches = JSON.parse(fs.readFileSync(DATA_FILE));
        res.json(searches);
    } else {
        res.json([]);
    }
});

// DELETE /api/searches/:id
app.delete('/api/searches/:id', (req, res) => {
    const id = req.params.id;
    let searches = [];
    
    if (fs.existsSync(DATA_FILE)) {
        searches = JSON.parse(fs.readFileSync(DATA_FILE));
    }
    
    searches = searches.filter(search => search.id !== id);
    fs.writeFileSync(DATA_FILE, JSON.stringify(searches));
    res.json({ message: 'Search deleted' });
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});