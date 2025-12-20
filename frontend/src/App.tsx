import { useState } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface Summary {
  totalDeposited: number;
  totalWithdrawn: number;
  feesEarned: number;
  netProfit: number;
  incomeLast30Days: number;
  incomeLast90Days: number;
  apr30d: number;
  safeWithdrawal: number;
}

interface Event {
  date: string;
  type: 'DEPOSIT' | 'WITHDRAW' | 'INCOME';
  usd: number;
  txHash: string;
}

function App() {
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<Summary | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [hasIndexed, setHasIndexed] = useState(false);

  const handleReindex = async () => {
    if (!address.trim()) {
      setError('Please enter a wallet address');
      return;
    }

    setLoading(true);
    setError('');
    setSummary(null);
    setEvents([]);

    try {
      // Reindex the wallet
      await axios.post(`${API_URL}/api/portfolios/${address}/reindex`);

      // Fetch summary
      const summaryRes = await axios.get(`${API_URL}/api/portfolios/${address}/summary`);
      setSummary(summaryRes.data);

      // Fetch events
      const eventsRes = await axios.get(`${API_URL}/api/portfolios/${address}/events`);
      setEvents(eventsRes.data.events || []);

      setHasIndexed(true);
    } catch (err: any) {
      console.error('Error:', err);
      setError(err.response?.data?.error || 'Failed to index wallet');
    } finally {
      setLoading(false);
    }
  };

  const formatUSD = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const shortenHash = (hash: string) => {
    return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🪙 Crypto Income Tracker</h1>
        <p>Track your Uniswap v3 LP income on Arbitrum</p>
      </header>

      <div className="container">
        <div className="input-section">
          <input
            type="text"
            placeholder="Enter wallet address (0x...)"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            disabled={loading}
            className="address-input"
          />
          <button
            onClick={handleReindex}
            disabled={loading}
            className="reindex-button"
          >
            {loading ? 'Indexing...' : 'Reindex'}
          </button>
        </div>

        {error && (
          <div className="error">
            <strong>Error:</strong> {error}
          </div>
        )}

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Indexing wallet... This may take a few minutes.</p>
          </div>
        )}

        {!loading && hasIndexed && summary && events.length === 0 && (
          <div className="empty-state">
            <h2>No WBTC/ETH Positions Found</h2>
            <p>This wallet doesn't have any Uniswap v3 WBTC/ETH liquidity positions on Arbitrum.</p>
          </div>
        )}

        {!loading && summary && events.length > 0 && (
          <>
            <div className="summary-section">
              <h2>Summary</h2>
              <div className="metrics-grid">
                <div className="metric">
                  <label>Total Deposited</label>
                  <value>{formatUSD(summary.totalDeposited)}</value>
                </div>
                <div className="metric">
                  <label>Total Withdrawn</label>
                  <value>{formatUSD(summary.totalWithdrawn)}</value>
                </div>
                <div className="metric">
                  <label>Fees Earned</label>
                  <value className="positive">{formatUSD(summary.feesEarned)}</value>
                </div>
                <div className="metric">
                  <label>Net Profit</label>
                  <value className={summary.netProfit >= 0 ? 'positive' : 'negative'}>
                    {formatUSD(summary.netProfit)}
                  </value>
                </div>
                <div className="metric">
                  <label>Income (Last 30 Days)</label>
                  <value>{formatUSD(summary.incomeLast30Days)}</value>
                </div>
                <div className="metric">
                  <label>Income (Last 90 Days)</label>
                  <value>{formatUSD(summary.incomeLast90Days)}</value>
                </div>
                <div className="metric">
                  <label>APR (30d Annualized)</label>
                  <value>{summary.apr30d.toFixed(2)}%</value>
                </div>
                <div className="metric">
                  <label>Safe Withdrawal ($/month)</label>
                  <value>{formatUSD(summary.safeWithdrawal)}</value>
                </div>
              </div>
            </div>

            <div className="events-section">
              <h2>Events</h2>
              <div className="table-container">
                <table className="events-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>USD Value</th>
                      <th>Tx Hash</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((event, index) => (
                      <tr key={index}>
                        <td>{formatDate(event.date)}</td>
                        <td>
                          <span className={`event-type ${event.type.toLowerCase()}`}>
                            {event.type}
                          </span>
                        </td>
                        <td>{formatUSD(event.usd)}</td>
                        <td>
                          <a
                            href={`https://arbiscan.io/tx/${event.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tx-link"
                          >
                            {shortenHash(event.txHash)}
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      <footer className="footer">
        <p>MVP v1.0 • WBTC/ETH Pool on Arbitrum • Uniswap v3</p>
      </footer>
    </div>
  );
}

export default App;
