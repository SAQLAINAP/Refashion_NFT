import React from 'react';
import Layout from './components/Layout';
import MintingSection from './components/MintingSection';
import StatsSection from './components/StatsSection';

export default function App() {
  return (
    <>
      <Layout>
        <main>
          <section className="section container">
            <div className="panel">
              <h1>ReFashion: Sustainable Fashion NFTs</h1>
              <p className="small">Mint garment NFTs and discount vouchers on Aptos.</p>
            </div>
          </section>
          <MintingSection />
          <StatsSection />
        </main>
        <footer className="footer">© {new Date().getFullYear()} ReFashion</footer>
      </Layout>
    </>
  );
}
