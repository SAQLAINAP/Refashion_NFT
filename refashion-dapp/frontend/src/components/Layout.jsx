import React from 'react';
import useAptos from '../hooks/useAptos';
import { formatAddress } from '../utils';

export default function Layout({ children }) {
  const { account, isConnected, connect, disconnect } = useAptos();

  return (
    <header className="header">
      <nav className="nav container">
        <div className="brand">
          <span>👗</span>
          <span>ReFashion</span>
        </div>
        <div className="navlinks">
          <a href="#mint" className="btn">Mint</a>
          <a href="#stats" className="btn">Stats</a>
          {!isConnected ? (
            <button className="btn btn-primary" onClick={connect}>Connect Wallet</button>
          ) : (
            <button className="btn" onClick={disconnect}>{formatAddress(account)}</button>
          )}
        </div>
      </nav>
      {children}
    </header>
  );
}
