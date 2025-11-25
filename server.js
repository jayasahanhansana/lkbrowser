require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');
const { JSDOM } = require('jsdom');
const { Readability } = require('@mozilla/readability');
const { singlishToSinhala } = require('singlish-to-sinhala');

const app = express();
app.use(express.json());
app.use(express.static('.'));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/summarise', async (req, res) => {
    try {
        const { url } = req.body;

        const { data } = await axios.get(url);
        const dom = new JSDOM(data, { url });
        const reader = new Readability(dom.window.document);
        const article = reader.parse();

        if (!article || !article.textContent) {
            return res.status(400).json({ error: 'Could not extract article content.' });
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
        const prompt = `Summarize the following article in Sinhala: ${article.textContent}`;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = await response.text();
        res.json({ summary: text });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to summarise' });
    }
});

app.post('/search', async (req, res) => {
    try {
        const { query } = req.body;
        const lowerCaseQuery = query.toLowerCase();

        if (lowerCaseQuery.includes('lottery') || lowerCaseQuery.includes('ලොතරැයි')) {
            res.json([{
                title: 'National Lotteries Board',
                url: 'https://www.nlb.lk/',
                snippet: 'Official website of the National Lotteries Board of Sri Lanka.'
            }]);
            return;
        } else if (lowerCaseQuery.includes('bus schedule') || lowerCaseQuery.includes('බස්')) {
            res.json([{
                title: 'Sri Lanka Transport Board',
                url: 'https://www.sltb.lk/',
                snippet: 'Official website of the Sri Lanka Transport Board.'
            }]);
            return;
        }

        const transliteratedQuery = singlishToSinhala(lowerCaseQuery);
        const apiUrl = `https://www.googleapis.com/customsearch/v1?key=${process.env.GOOGLE_API_KEY}&cx=${process.env.SEARCH_ENGINE_ID}&q=${encodeURIComponent(transliteratedQuery)}&siteSearch=lk`;

        const { data } = await axios.get(apiUrl);
        if (!data.items) {
            return res.json([]);
        }

        const results = data.items.map(item => ({
            title: item.title,
            url: item.link,
            snippet: item.snippet
        }));

        res.json(results);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to perform search' });
    }
});


const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});
