import React, { useState } from 'react';
import useAptos from '../hooks/useAptos';

export default function MintingSection() {
  const { isConnected, createCollection, mintGarment, mintDiscount, loading, txStatus, stats } = useAptos();
  const [garmentId, setGarmentId] = useState('1');
  const [discountPct, setDiscountPct] = useState('10');

  return (
    <section id="mint" className="section container">
      <div className="panel">
        <h2>Minting</h2>
        <p className="small">Create the collection and mint garment or discount NFTs.</p>
        <div className="grid" style={{ marginTop: 16 }}>
          <div className="card">
            <h3>Create Collection</h3>
            <p className="small">Run once per account.</p>
            <button disabled={!isConnected || loading || stats.exists} className="btn btn-primary" onClick={createCollection}>
              {stats.exists ? 'Collection Exists' : 'Create Collection'}
            </button>
          </div>
          <div className="card">
            <h3>Mint Garment</h3>
            <label className="label">Garment ID</label>
            <input className="input" type="number" min="1" value={garmentId} onChange={e => setGarmentId(e.target.value)} />
            <div style={{ height: 8 }} />
            <button disabled={!isConnected || loading} className="btn" onClick={() => mintGarment(garmentId)}>Mint Garment</button>
          </div>
          <div className="card">
            <h3>Mint Discount</h3>
            <label className="label">Discount %</label>
            <input className="input" type="number" min="1" max="100" value={discountPct} onChange={e => setDiscountPct(e.target.value)} />
            <div style={{ height: 8 }} />
            <button disabled={!isConnected || loading} className="btn" onClick={() => mintDiscount(discountPct)}>Mint Discount</button>
          </div>
        </div>
        <div className="hr" />
        <div className="status">{txStatus}</div>
      </div>
    </section>
  );
}
