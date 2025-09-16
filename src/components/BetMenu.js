import React, { useState } from 'react';
import './BetMenu.css';

const BetMenu = ({ isVisible, onClose, onConfirmBet }) => {
  const [selectedCurrency, setSelectedCurrency] = useState('ETH');
  const [amount, setAmount] = useState('');

  const handleConfirm = () => {
    if (amount && parseFloat(amount) > 0) {
      onConfirmBet({
        currency: selectedCurrency,
        amount: parseFloat(amount)
      });
      setAmount('');
      onClose();
    }
  };

  const handleClose = () => {
    setAmount('');
    onClose();
  };

  if (!isVisible) return null;

  return (
    <div className="bet-menu-overlay">
      <div className="bet-menu-container">
        <div className="bet-menu-header">
          <h3>Place Your Bet</h3>
          <button className="close-button" onClick={handleClose}>×</button>
        </div>
        
        <div className="bet-menu-content">
          <div className="currency-selector">
            <label>Select Currency:</label>
            <div className="currency-options">
              <button 
                className={`currency-btn ${selectedCurrency === 'ETH' ? 'active' : ''}`}
                onClick={() => setSelectedCurrency('ETH')}
              >
                ETH
              </button>
              <button 
                className={`currency-btn ${selectedCurrency === 'PFC' ? 'active' : ''}`}
                onClick={() => setSelectedCurrency('PFC')}
              >
                PFC
              </button>
            </div>
          </div>

          <div className="amount-input">
            <label>Amount to Bet:</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              min="0"
              step="0.001"
            />
            <span className="currency-label">{selectedCurrency}</span>
          </div>

          <div className="bet-menu-actions">
            <button className="cancel-btn" onClick={handleClose}>
              Cancel
            </button>
            <button 
              className="confirm-btn" 
              onClick={handleConfirm}
              disabled={!amount || parseFloat(amount) <= 0}
            >
              Confirm Bet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BetMenu;

