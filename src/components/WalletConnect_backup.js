import React, { useState } from "react";
import { useLoginWithAbstract, useAbstractClient } from "@abstract-foundation/agw-react";
import { useAccount } from "wagmi";
import Coinflip from "./Coinflip";
import "./WalletConnect.css";

const WalletConnect = () => {
  const { login } = useLoginWithAbstract();
  const { data: client } = useAbstractClient();
  const { address, isConnected } = useAccount();
  const [isLoading, setIsLoading] = useState(false);
  const [isSigned, setIsSigned] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  const handleConnect = async () => {
    try {
      setIsLoading(true);
      await login();
    } catch (error) {
      console.error("Failed to connect wallet:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignMessage = async () => {
    if (!client) return;

    try {
      setIsLoading(true);
      const message = "Welcome to Penguin Fishing Club coinflip";
      
      // Sign the message using Abstract Global Wallet
      const signature = await client.signMessage({
        message: message,
      });
      
      setIsSigned(true);
      console.log("Message signed:", signature);
      console.log("Message:", message);
      
      // Show intro GIF after successful login/signature
      setShowIntro(true);
      console.log("Showing intro GIF after login");
      
      // Hide intro GIF after it finishes playing once (no loop)
      setTimeout(() => {
        console.log("Hiding intro GIF after single play");
        setShowIntro(false);
      }, 2000);
      
    } catch (error) {
      console.error("Failed to sign message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoBack = () => {
    window.location.href = "https://penguin-fishing-club.vercel.app/game";
  };

  return (
    <div className="wallet-container">
      {/* Intro GIF when wallet connects */}
      {showIntro && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.8)',
          zIndex: 999999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <img 
            src="/INTRONEW.gif"
            alt="Intro Animation"
            style={{
              width: '100vw',
              height: '100vh',
              objectFit: 'cover'
            }}
            loop={false}
            autoPlay={true}
            muted={true}
            onLoad={() => {
              console.log("Intro GIF loaded - will auto-hide after duration");
            }}
          />
        </div>
      )}
      
      {/* JODER Login Overlay */}
      {!isSigned && (
        <img 
          src="/JODER.png"
          alt="Login Background"
          className="login-overlay"
        />
      )}
      
      {/* Back button */}
      <img 
        src="/BACK.png"
        alt="Back to Penguin Fishing Club"
        className="back-button"
        onClick={handleGoBack}
        style={{ cursor: 'pointer' }}
      />


      {/* Wallet display after signing */}
      {isSigned && address && (
        <div className="wallet-display">
          <div className="wallet-address">
            {address.slice(0, 6)}...{address.slice(-4)}
          </div>
        </div>
      )}

      {/* Show coinflip after signing */}
      {isSigned && client && address ? (
        <Coinflip client={client} address={address} />
      ) : isConnected && !isSigned ? (
        <div className="wallet-connected">
          <img 
            src="/WALLETCONNECT.png"
            alt="Sign Message"
            className="sign-button-image"
            onClick={handleSignMessage}
            style={{ 
              cursor: isLoading ? 'not-allowed' : 'pointer', 
              opacity: isLoading ? 0.7 : 1 
            }}
          />
        </div>
      ) : !isConnected ? (
        <div className="wallet-connect">
          <button 
            onClick={handleConnect}
            disabled={isLoading}
            className="connect-button"
          >
            {isLoading ? "Connecting..." : "Connect with Abstract Global Wallet"}
          </button>
        </div>
      ) : null}
    </div>
  );
};

export default WalletConnect;
