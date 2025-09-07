import React, { useEffect } from 'react';
import useAptos from '../hooks/useAptos';

export default function StatsSection() {
  const { account, stats, refreshStats } = useAptos();

  useEffect(() => { if (account) refreshStats(account); }, [account, refreshStats]);

  return (
    <section id="stats" className="section container">
      <div className="panel">
        <h2>Stats</h2>
        <p className="small">Track your minted NFTs.</p>
        <div className="kpis" style={{ marginTop: 12 }}>
          <div className="kpi">
            <div className="value">{stats.garments}</div>
            <div className="label">Garments Minted</div>
          </div>
          <div className="kpi">
            <div className="value">{stats.discounts}</div>
            <div className="label">Discounts Minted</div>
          </div>
          <div className="kpi">
            <div className="value">{stats.exists ? 'Yes' : 'No'}</div>
            <div className="label">Collection Exists</div>
          </div>
        </div>
      </div>
    </section>
  );
}
