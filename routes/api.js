const express = require('express');
const axios = require('axios');

const router = express.Router();

// Weather API integration
router.get('/weather', async (req, res) => {
  try {
    const { city = 'London' } = req.query;
    const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=demo&units=metric`);
    
    res.json({
      success: true,
      data: {
        city: response.data.name,
        temperature: response.data.main.temp,
        description: response.data.weather[0].description,
        humidity: response.data.main.humidity,
        windSpeed: response.data.wind.speed
      }
    });
  } catch (error) {
    res.json({
      success: false,
      error: 'Weather data not available',
      demo: {
        city: req.query.city || 'London',
        temperature: 22,
        description: 'Partly cloudy',
        humidity: 65,
        windSpeed: 3.2
      }
    });
  }
});

// Random quote API
router.get('/quote', async (req, res) => {
  try {
    const response = await axios.get('https://api.quotable.io/random');
    res.json({
      success: true,
      data: {
        quote: response.data.content,
        author: response.data.author
      }
    });
  } catch (error) {
    res.json({
      success: false,
      error: 'Quote service unavailable',
      demo: {
        quote: "The only way to do great work is to love what you do.",
        author: "Steve Jobs"
      }
    });
  }
});

// API utility page
router.get('/', (req, res) => {
  res.render('api/index', {
    title: 'API Integration Utility',
    weatherData: null,
    quoteData: null
  });
});

// Handle weather request
router.post('/weather', async (req, res) => {
  try {
    const { city } = req.body;
    const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=demo&units=metric`);
    
    res.render('api/index', {
      title: 'API Integration Utility',
      weatherData: {
        city: response.data.name,
        temperature: response.data.main.temp,
        description: response.data.weather[0].description,
        humidity: response.data.main.humidity,
        windSpeed: response.data.wind.speed
      },
      quoteData: null
    });
  } catch (error) {
    res.render('api/index', {
      title: 'API Integration Utility',
      weatherData: {
        city: req.body.city || 'London',
        temperature: 22,
        description: 'Partly cloudy',
        humidity: 65,
        windSpeed: 3.2
      },
      quoteData: null,
      error: 'Using demo weather data'
    });
  }
});

// Handle quote request
router.post('/quote', async (req, res) => {
  try {
    const response = await axios.get('https://api.quotable.io/random');
    res.render('api/index', {
      title: 'API Integration Utility',
      weatherData: null,
      quoteData: {
        quote: response.data.content,
        author: response.data.author
      }
    });
  } catch (error) {
    res.render('api/index', {
      title: 'API Integration Utility',
      weatherData: null,
      quoteData: {
        quote: "The only way to do great work is to love what you do.",
        author: "Steve Jobs"
      },
      error: 'Using demo quote data'
    });
  }
});

module.exports = router;
