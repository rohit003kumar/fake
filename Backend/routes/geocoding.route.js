const express = require('express');
const router = express.Router();
const { isAuth } = require('../middleware/isAuth');

/**
 * Proxy route for address search (forward geocoding)
 * This avoids CORS issues by proxying the request through our backend
 */
router.get('/search', isAuth, async (req, res) => {
  try {
    const { q, limit = 5, countrycodes = 'in' } = req.query;
    
    if (!q || q.length < 3) {
      return res.status(400).json({ 
        error: 'Query must be at least 3 characters long' 
      });
    }

    // Use Nominatim (OpenStreetMap) for address search
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` + new URLSearchParams({
        format: 'json',
        addressdetails: '1',
        limit: limit.toString(),
        q: q,
        countrycodes: countrycodes,
        'accept-language': 'en'
      })
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    // Filter and sort results by importance
    const filteredData = data
      .filter(place => place.importance > 0.3)
      .sort((a, b) => b.importance - a.importance);

    res.json(filteredData);
  } catch (error) {
    console.error('Address search error:', error);
    res.status(500).json({ 
      error: 'Failed to search addresses. Please try again.' 
    });
  }
});

/**
 * Proxy route for reverse geocoding (coordinates to address)
 * This avoids CORS issues by proxying the request through our backend
 */
router.get('/reverse', isAuth, async (req, res) => {
  try {
    const { lat, lon, zoom = 18 } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ 
        error: 'Latitude and longitude are required' 
      });
    }

    // Try multiple geocoding services for better accuracy
    const services = [
      // Primary: OpenCage Data (more accurate)
      async () => {
        const response = await fetch(
          `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lon}&key=fbddd9ac0aff4feb840edc8d63a8f264&language=en&countrycode=in`
        );
        const data = await response.json();
        if (data.results && data.results.length > 0) {
          return data.results[0].formatted;
        }
        throw new Error('No results from OpenCage');
      },
      // Fallback 1: Nominatim (OpenStreetMap)
      async () => {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=${zoom}&addressdetails=1&accept-language=en`
        );
        const data = await response.json();
        if (data.display_name) {
          return data.display_name;
        }
        throw new Error('No results from Nominatim');
      },
      // Fallback 2: BigDataCloud (free tier)
      async () => {
        const response = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
        );
        const data = await response.json();
        if (data.locality && data.city) {
          return `${data.locality}, ${data.city}, ${data.countryName}`;
        }
        throw new Error('No results from BigDataCloud');
      }
    ];

    let address = null;
    for (const service of services) {
      try {
        address = await service();
        if (address && address.trim()) {
          break;
        }
      } catch (error) {
        console.warn('Geocoding service failed:', error);
        continue;
      }
    }

    if (!address) {
      // Final fallback: return coordinates
      address = `${parseFloat(lat).toFixed(6)}, ${parseFloat(lon).toFixed(6)}`;
    }

    res.json({ address });
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    res.status(500).json({ 
      error: 'Failed to get address. Please try again.' 
    });
  }
});

/**
 * Validate if coordinates are within India (approximate bounds)
 */
router.get('/validate-india', isAuth, (req, res) => {
  try {
    const { lat, lng } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({ 
        error: 'Latitude and longitude are required' 
      });
    }

    // Approximate bounds for India
    const INDIA_BOUNDS = {
      north: 37.6,
      south: 6.4,
      east: 97.25,
      west: 68.7
    };

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    const isInIndia = (
      latitude >= INDIA_BOUNDS.south &&
      latitude <= INDIA_BOUNDS.north &&
      longitude >= INDIA_BOUNDS.west &&
      longitude <= INDIA_BOUNDS.east
    );

    res.json({ 
      isInIndia,
      bounds: INDIA_BOUNDS,
      coordinates: { lat: latitude, lng: longitude }
    });
  } catch (error) {
    console.error('Validation error:', error);
    res.status(500).json({ 
      error: 'Failed to validate coordinates.' 
    });
  }
});

module.exports = router;
