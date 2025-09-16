import React from 'react';
import './RecentPlays.css';

const RecentPlays = ({ transactions }) => {

  return (
    <div className="recent-plays-container">
      <div className="recent-plays-text">
        {transactions.map((tx, index) => {
          const walletName = tx.address ? `${tx.address.slice(0, 6)}...${tx.address.slice(-4)}` : 'Anonymous';
          const choice = tx.choice === true ? 'FISH' : 'KRILL';
          const result = tx.won ? 'WON' : 'LOST';
          const textColor = tx.won ? '#00ff00' : '#ff0000';
          
          return (
            <span key={index} style={{ color: textColor }}>
              {walletName} flipped {tx.amount} ETH on {choice} and {result}
              {index < transactions.length - 1 && ' • '}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default RecentPlays;
