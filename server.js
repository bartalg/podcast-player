import express from 'express';
import path from 'path';  // Enable path
import dotenv from 'dotenv';
import CryptoJS from 'crypto-js';
import fetch from 'node-fetch';

dotenv.config(); // This one grabs .env variables and pass them to the process const PORT = process.env.PORT || 3000;    and similar operators

import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

const authKey = process.env.AUTH_KEY;
const secretKey = process.env.SECRET_KEY;
const userAgent = process.env.USER_AGENT;
const apiEndpoint = process.env.API_ENDPOINT;

app.use(express.static(path.join(__dirname, "public"))); // Attached "public" folder to the PATH of the main app folder

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html')); // Both this and the above line are required - got a tip from the Copilot
});

// Shared authentication function
function generateAuthHeaders() {
    const apiHeaderTime = Math.floor(new Date().getTime() / 1000);  // Added Math.floor to ensure good rounded number
    const hash = CryptoJS.SHA1(authKey + secretKey + apiHeaderTime).toString(CryptoJS.enc.Hex);

    return {
        'User-Agent': userAgent,
        'X-Auth-Key': authKey,
        'X-Auth-Date': apiHeaderTime.toString(),
        'Authorization': hash
    }
}

// Search for podcasts
app.get("/api/search", async(req, res) => {
    const query = req.query.q;   // Mandatory parameter "q" (required) for a query
    if (!query) {
        return res.status(400).json({ error: 'Query parameter is required' }); // 400 means it is a bad request. We send a JSON - an error object
    }

    const headers = generateAuthHeaders();  // Get the headers

    try {
        const response = await fetch(`${apiEndpoint}/search/byterm?q=${encodeURIComponent(query)}`, {
            method: 'GET',
            headers: headers
        });

        if (response.ok && response.headers.get('content-type').includes('application/json')) { // If content type we are getting is JSON
            const data = await response.json();
            res.json(data);
        } else {
            const rawText = await response.text();
            console.log('Raw Response: ', rawText);
            res.status(500).json({ error: 'Invalid response from API', rawText })
        }

    } catch (error) {
        console.log('Error fetching API:', error.message);
        return res.status(500).json({ error: 'Query parameter is required' }); // 500 means internal server error
    }
})

// Fetch episodes by itunesID
app.get("/api/episodes", async(req, res) => {
    const feedId = req.query.feedId;   // Mandatory parameter "feedId" (required) for a query
    const max = req.query.max;   // Mandatory parameter "max" (required) for a query
    if (!feedId) {
        return res.status(400).json({ error: 'Feed ID parameter is required' }); // 400 means it is a bad request. We send a JSON - an error object
    }

    const headers = generateAuthHeaders();  // Get the headers

    try {
        const response = await fetch(`${apiEndpoint}/episodes/byitunesid?id=${encodeURIComponent(feedId)}&max=${max}`, {
            method: 'GET',
            headers: headers
        });

        if (response.ok && response.headers.get('content-type').includes('application/json')) { // If content type we are getting is JSON
            const data = await response.json();
            res.json(data);
        } else {
            const rawText = await response.text();
            console.log('Raw Response: ', rawText);
            res.status(500).json({ error: 'Invalid response from API', rawText })
        }

    } catch (error) {
        console.log('Error fetching API:', error.message);
        return res.status(500).json({ error: 'Query parameter is required' }); // 500 means internal server error
    }
})

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT} pointing to ${apiEndpoint}`);
});
