const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const searchesFilePath = path.join(__dirname, '../data/searches.json');

// Ensure data file exists
const ensureDataFile = () => {
    const dataDir = path.dirname(searchesFilePath);
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    if (!fs.existsSync(searchesFilePath)) fs.writeFileSync(searchesFilePath, JSON.stringify([]));
};

const readSearches = () => {
    ensureDataFile();
    return JSON.parse(fs.readFileSync(searchesFilePath, 'utf8'));
};

const writeSearches = (searches) => {
    ensureDataFile();
    fs.writeFileSync(searchesFilePath, JSON.stringify(searches, null, 2));
};

// GET /weather - ALWAYS return weather data
router.get('/weather', async (req, res) => {
    try {
        const { city } = req.query;
        if (!city) return res.status(400).json({ error: 'City is required' });

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));

        const descriptions = ['Sunny', 'Cloudy', 'Partly Cloudy', 'Rainy', 'Clear', 'Windy'];
        const icons = {'Sunny':'☀️','Cloudy':'☁️','Partly Cloudy':'🌤️','Rainy':'🌧️','Clear':'☀️','Windy':'💨'};
        
        const randomDesc = descriptions[Math.floor(Math.random() * descriptions.length)];
        
        const weatherData = {
            city: city,
            country: 'US',
            temperature: Math.floor(Math.random() * 35) + 5,
            humidity: Math.floor(Math.random() * 60) + 30,
            windSpeed: Math.floor(Math.random() * 20) + 5,
            description: randomDesc,
            icon: icons[randomDesc]
        };
        
        res.json(weatherData);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// POST /searches - Save search
router.post('/searches', (req, res) => {
    try {
        const { city } = req.body;
        if (!city) return res.status(400).json({ error: 'City is required' });

        const searches = readSearches();
        const newSearch = {
            id: Date.now().toString(),
            city: city,
            timestamp: new Date().toISOString()
        };
        
        searches.unshift(newSearch);
        if (searches.length > 10) searches.splice(10);
        
        writeSearches(searches);
        res.json({ message: 'Search saved', search: newSearch });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// DELETE /searches/:id - Delete search
router.delete('/searches/:id', (req, res) => {
    try {
        const { id } = req.params;
        const searches = readSearches();
        const filtered = searches.filter(search => search.id !== id);
        
        if (filtered.length === searches.length) {
            return res.status(404).json({ error: 'Search not found' });
        }
        
        writeSearches(filtered);
        res.json({ message: 'Search deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /searches - Get all searches
router.get('/searches', (req, res) => {
    try {
        const searches = readSearches();
        res.json(searches);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;