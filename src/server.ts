import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

// Simple in-memory cache definitions
interface CacheEntry<T> {
  data: T;
  expiry: number;
}

const newsCache = new Map<string, CacheEntry<any>>();
const marketCache = new Map<string, CacheEntry<any>>();

const NEWS_CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const MARKET_CACHE_DURATION = 30 * 1000; // 30 seconds

/**
 * API endpoints to proxy requests, avoid CORS issues, and prevent API rate-limiting.
 */
app.get('/api/news', async (req, res) => {
  try {
    const lang = (req.query['lang'] as string) || 'PT';
    const apiKey = req.query['api_key'] as string;
    
    const cacheKey = `${lang}_${apiKey || ''}`;
    const now = Date.now();
    const cached = newsCache.get(cacheKey);

    if (cached && cached.expiry > now) {
      res.json(cached.data);
      return;
    }

    let url = `https://min-api.cryptocompare.com/data/v2/news/?lang=${lang}`;
    if (apiKey) {
      url += `&api_key=${apiKey}`;
    }

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    if (!response.ok) {
      throw new Error(`CryptoCompare API error: ${response.statusText}`);
    }
    const data = await response.json();
    
    // Only cache if it is a successful news response
    if (data && data.Response !== 'Error') {
      newsCache.set(cacheKey, {
        data,
        expiry: now + NEWS_CACHE_DURATION
      });
    }

    res.json(data);
  } catch (error: any) {
    console.error('Error fetching news:', error);
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

app.get('/api/market', async (req, res) => {
  try {
    const vsCurrency = (req.query['vs_currency'] as string) || 'usd';
    const cacheKey = vsCurrency;
    const now = Date.now();
    const cached = marketCache.get(cacheKey);

    if (cached && cached.expiry > now) {
      res.json(cached.data);
      return;
    }

    const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${vsCurrency}&order=market_cap_desc&per_page=10&page=1&sparkline=false`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.statusText}`);
    }
    const data = await response.json();

    marketCache.set(cacheKey, {
      data,
      expiry: now + MARKET_CACHE_DURATION
    });

    res.json(data);
  } catch (error: any) {
    console.error('Error fetching market data:', error);
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});


/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
