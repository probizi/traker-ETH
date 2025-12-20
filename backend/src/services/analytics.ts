import { query } from '../db/config';

interface SummaryMetrics {
  totalDeposited: number;
  totalWithdrawn: number;
  assetsValue: number;  // Current value of all positions
  netProfit: number;
  incomeLast30Days: number;
  incomeLast90Days: number;
  apr30d: number;
  safeWithdrawal: number;
}

export class Analytics {
  async getSummary(portfolioId: number): Promise<SummaryMetrics> {
    // Get total deposited
    const depositResult = await query(
      `SELECT COALESCE(SUM(usd), 0) as total FROM events WHERE portfolio_id = $1 AND kind = 'DEPOSIT'`,
      [portfolioId]
    );
    const totalDeposited = parseFloat(depositResult.rows[0]?.total || '0');

    // Get total withdrawn
    const withdrawResult = await query(
      `SELECT COALESCE(SUM(usd), 0) as total FROM events WHERE portfolio_id = $1 AND kind = 'WITHDRAW'`,
      [portfolioId]
    );
    const totalWithdrawn = parseFloat(withdrawResult.rows[0]?.total || '0');

    // Get total fees earned
    const feesResult = await query(
      `SELECT COALESCE(SUM(usd), 0) as total FROM events WHERE portfolio_id = $1 AND kind = 'INCOME'`,
      [portfolioId]
    );
    const feesEarned = parseFloat(feesResult.rows[0]?.total || '0');

    // Calculate current assets value (what you have in positions now)
    // Assets Value = Total Deposited - Total Withdrawn + Fees Earned
    const assetsValue = totalDeposited - totalWithdrawn + feesEarned;

    // Calculate net profit (total gain/loss)
    // Net Profit = Assets Value + Total Withdrawn - Total Deposited
    const netProfit = assetsValue + totalWithdrawn - totalDeposited;

    // Get income last 30 days
    const income30Result = await query(
      `SELECT COALESCE(SUM(usd), 0) as total FROM events 
       WHERE portfolio_id = $1 AND kind = 'INCOME' AND ts >= NOW() - INTERVAL '30 days'`,
      [portfolioId]
    );
    const incomeLast30Days = parseFloat(income30Result.rows[0]?.total || '0');

    // Get income last 90 days
    const income90Result = await query(
      `SELECT COALESCE(SUM(usd), 0) as total FROM events 
       WHERE portfolio_id = $1 AND kind = 'INCOME' AND ts >= NOW() - INTERVAL '90 days'`,
      [portfolioId]
    );
    const incomeLast90Days = parseFloat(income90Result.rows[0]?.total || '0');

    // Calculate average capital over last 30 days
    const avgCapital30d = await this.calculateAvgCapital(portfolioId, 30);

    // Calculate APR (30d annualized)
    let apr30d = 0;
    if (avgCapital30d > 0) {
      apr30d = (incomeLast30Days / avgCapital30d) * (365 / 30) * 100;
    }

    // Calculate safe withdrawal ($/month)
    const safeWithdrawal = (incomeLast90Days / 3) * 0.7;

    return {
      totalDeposited,
      totalWithdrawn,
      assetsValue,
      netProfit,
      incomeLast30Days,
      incomeLast90Days,
      apr30d,
      safeWithdrawal,
    };
  }

  private async calculateAvgCapital(portfolioId: number, days: number): Promise<number> {
    // Get all events in the period
    const eventsResult = await query(
      `SELECT kind, usd, ts FROM events 
       WHERE portfolio_id = $1 AND ts >= NOW() - INTERVAL '${days} days'
       ORDER BY ts ASC`,
      [portfolioId]
    );

    if (eventsResult.rows.length === 0) {
      // No events in period, get capital at start of period
      const beforeResult = await query(
        `SELECT 
          COALESCE(SUM(CASE WHEN kind = 'DEPOSIT' THEN usd ELSE 0 END), 0) as deposits,
          COALESCE(SUM(CASE WHEN kind = 'WITHDRAW' THEN usd ELSE 0 END), 0) as withdraws
         FROM events 
         WHERE portfolio_id = $1 AND ts < NOW() - INTERVAL '${days} days'`,
        [portfolioId]
      );
      const deposits = parseFloat(beforeResult.rows[0]?.deposits || '0');
      const withdraws = parseFloat(beforeResult.rows[0]?.withdraws || '0');
      return deposits - withdraws;
    }

    // Calculate capital at start of period
    const beforeResult = await query(
      `SELECT 
        COALESCE(SUM(CASE WHEN kind = 'DEPOSIT' THEN usd ELSE 0 END), 0) as deposits,
        COALESCE(SUM(CASE WHEN kind = 'WITHDRAW' THEN usd ELSE 0 END), 0) as withdraws
       FROM events 
       WHERE portfolio_id = $1 AND ts < NOW() - INTERVAL '${days} days'`,
      [portfolioId]
    );
    const initialDeposits = parseFloat(beforeResult.rows[0]?.deposits || '0');
    const initialWithdraws = parseFloat(beforeResult.rows[0]?.withdraws || '0');
    let capital = initialDeposits - initialWithdraws;

    // Track capital changes and calculate time-weighted average
    let totalCapitalDays = 0;
    let lastTimestamp = Date.now() - (days * 24 * 60 * 60 * 1000);

    for (const event of eventsResult.rows) {
      const eventTimestamp = new Date(event.ts).getTime();
      const daysSinceLastEvent = (eventTimestamp - lastTimestamp) / (24 * 60 * 60 * 1000);
      
      totalCapitalDays += capital * daysSinceLastEvent;

      if (event.kind === 'DEPOSIT') {
        capital += parseFloat(event.usd);
      } else if (event.kind === 'WITHDRAW') {
        capital -= parseFloat(event.usd);
      }

      lastTimestamp = eventTimestamp;
    }

    // Add remaining days to now
    const daysSinceLastEvent = (Date.now() - lastTimestamp) / (24 * 60 * 60 * 1000);
    totalCapitalDays += capital * daysSinceLastEvent;

    return totalCapitalDays / days;
  }

  async getEvents(portfolioId: number, limit: number = 200) {
    const result = await query(
      `SELECT kind, tx_hash, usd, ts FROM events 
       WHERE portfolio_id = $1
       ORDER BY ts DESC, log_index DESC
       LIMIT $2`,
      [portfolioId, limit]
    );

    return result.rows.map(row => ({
      date: row.ts,
      type: row.kind,
      usd: parseFloat(row.usd),
      txHash: row.tx_hash,
    }));
  }
}
