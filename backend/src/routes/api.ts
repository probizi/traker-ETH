import express from 'express';
import { query } from '../db/config';
import { Indexer } from '../services/indexer';
import { Analytics } from '../services/analytics';

const router = express.Router();
const analytics = new Analytics();

// Create or get portfolio
router.post('/portfolios', async (req, res) => {
  try {
    const { address } = req.body;

    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }

    // Normalize address
    const normalizedAddress = address.toLowerCase();

    // Check if portfolio exists
    let result = await query(
      'SELECT id, address FROM portfolios WHERE address = $1',
      [normalizedAddress]
    );

    if (result.rows.length > 0) {
      return res.json(result.rows[0]);
    }

    // Create new portfolio
    result = await query(
      'INSERT INTO portfolios (address) VALUES ($1) RETURNING id, address',
      [normalizedAddress]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error creating portfolio:', error);
    res.status(500).json({ error: 'Failed to create portfolio' });
  }
});

// Reindex portfolio
router.post('/portfolios/:address/reindex', async (req, res) => {
  try {
    const { address } = req.params;
    const normalizedAddress = address.toLowerCase();

    // Get or create portfolio
    let result = await query(
      'SELECT id FROM portfolios WHERE address = $1',
      [normalizedAddress]
    );

    let portfolioId: number;

    if (result.rows.length === 0) {
      result = await query(
        'INSERT INTO portfolios (address) VALUES ($1) RETURNING id',
        [normalizedAddress]
      );
      portfolioId = result.rows[0].id;
    } else {
      portfolioId = result.rows[0].id;
      
      // Clear existing events
      await query('DELETE FROM events WHERE portfolio_id = $1', [portfolioId]);
    }

    // Start indexing
    const rpcUrl = process.env.ARB_RPC_URL || 'https://arb1.arbitrum.io/rpc';
    const startBlock = parseInt(process.env.START_BLOCK || '0');
    const indexer = new Indexer(rpcUrl, startBlock);

    await indexer.indexWallet(normalizedAddress, portfolioId);

    res.json({ success: true, message: 'Reindexing completed' });
  } catch (error) {
    console.error('Error reindexing portfolio:', error);
    res.status(500).json({ error: 'Failed to reindex portfolio', details: error.message });
  }
});

// Get portfolio summary
router.get('/portfolios/:address/summary', async (req, res) => {
  try {
    const { address } = req.params;
    const normalizedAddress = address.toLowerCase();

    const result = await query(
      'SELECT id FROM portfolios WHERE address = $1',
      [normalizedAddress]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    const portfolioId = result.rows[0].id;
    const summary = await analytics.getSummary(portfolioId);

    res.json(summary);
  } catch (error) {
    console.error('Error getting summary:', error);
    res.status(500).json({ error: 'Failed to get summary' });
  }
});

// Get portfolio events
router.get('/portfolios/:address/events', async (req, res) => {
  try {
    const { address } = req.params;
    const { limit = '200' } = req.query;
    const normalizedAddress = address.toLowerCase();

    const result = await query(
      'SELECT id FROM portfolios WHERE address = $1',
      [normalizedAddress]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }

    const portfolioId = result.rows[0].id;
    const events = await analytics.getEvents(portfolioId, parseInt(limit as string));

    res.json({ events });
  } catch (error) {
    console.error('Error getting events:', error);
    res.status(500).json({ error: 'Failed to get events' });
  }
});

// Health check
router.get('/health', async (req, res) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok' });
  } catch (error) {
    res.status(500).json({ status: 'error', error: error.message });
  }
});

export default router;
