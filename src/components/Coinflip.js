import React, { useState, useEffect } from "react";
import { parseEther, formatEther, createPublicClient, http, decodeEventLog } from "viem";
import { abstract } from "viem/chains";
import "./Coinflip.css";

const COINFLIP_ADDRESS = "0xcb300ef13a41E27a29674278b4C4D68A506aFf8D";
const COINFLIP_ABI = [
  {
    "inputs": [],
    "stateMutability": "payable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "player", "type": "address" },
      { "indexed": false, "internalType": "bool", "name": "choice", "type": "bool" },
      { "indexed": false, "internalType": "bool", "name": "result", "type": "bool" },
      { "indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "indexed": false, "internalType": "bool", "name": "won", "type": "bool" }
    ],
    "name": "FlipResult",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "getBalance",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "bool", "name": "_choice", "type": "bool" }],
    "name": "flip",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  }
];

// Create a public client for reading blockchain data
const publicClient = createPublicClient({
  chain: abstract,
  transport: http("https://api.mainnet.abs.xyz")
});

const Coinflip = ({ client, address }) => {
  const [choice, setChoice] = useState(null);
  const [amount, setAmount] = useState("0.0001");
  const [isFlipping, setIsFlipping] = useState(false);

  const playButtonSound = () => {
    const buttonSound = new Audio("/button-press-2.mp3");
    buttonSound.volume = 0.5; // Volumen moderado para sonidos de botón
    buttonSound.play().catch(error => {
      console.log("Could not play button sound:", error);
    });
  };

  const playCoinDropsSound = () => {
    const coinDropsSound = new Audio("/coin-drops.mp3");
    coinDropsSound.volume = 0.6; // Volumen moderado para el sonido de monedas
    coinDropsSound.play().catch(error => {
      console.log("Could not play coin drops sound:", error);
    });
  };

  const [lastResult, setLastResult] = useState(null);
  const [contractBalance, setContractBalance] = useState("0");
  const [selectedImage, setSelectedImage] = useState("default");
  const [resultGif, setResultGif] = useState(null);
  const [showBetMenu, setShowBetMenu] = useState(false);
  const [selectedToken, setSelectedToken] = useState("ETH");
  const [transactions, setTransactions] = useState([]);
  const [hasShownWelcome, setHasShownWelcome] = useState(false);

  useEffect(() => {
    if (client) {
      fetchContractBalance();
    }
  }, [client]);

  // Mostrar mensaje de bienvenida solo una vez al cargar
  useEffect(() => {
    if (!hasShownWelcome) {
      const welcomeTransaction = {
        id: 'welcome',
        player: 'WELCOME',
        amount: 'PFC',
        won: true,
        timestamp: new Date(),
        isWelcome: true
      };
      setTransactions([welcomeTransaction]);
      setHasShownWelcome(true);
    }
  }, [hasShownWelcome]);

  const fetchContractBalance = async () => {
    try {
      setContractBalance("0.5");
    } catch (error) {
      console.error("Error fetching contract balance:", error);
      setContractBalance("0.5");
    }
  };

  const handleFishSelection = () => {
    playButtonSound(); // Reproducir sonido de botón
    setChoice(true);
    setSelectedImage("fish");
  };

  const handleKrillSelection = () => {
    playButtonSound(); // Reproducir sonido de botón
    setChoice(false);
    setSelectedImage("krill");
  };

  const resetToDefault = () => {
    setSelectedImage("default");
    setResultGif(null);
  };

  const clearResultGif = () => {
    setResultGif(null);
  };

  const handleBetMenuClick = () => {
    playButtonSound();
    setShowBetMenu(true);
  };

  const handleCloseBetMenu = () => {
    playButtonSound();
    setShowBetMenu(false);
  };

  const handleTokenSelect = (token) => {
    playButtonSound();
    setSelectedToken(token);
  };

  const handleAmountSelect = (newAmount) => {
    playButtonSound();
    setAmount(newAmount);
    setShowBetMenu(false);
  };

  // Función para agregar una nueva transacción al ticker
  const addTransaction = (playerAddress, amount, won) => {
    const shortAddress = `${playerAddress.slice(0, 6)}...${playerAddress.slice(-4)}`;
    const newTransaction = {
      id: Date.now(),
      player: shortAddress,
      amount: amount,
      won: won,
      timestamp: new Date()
    };
    
    setTransactions(prev => {
      // Filtrar transacciones de bienvenida y agregar la nueva
      const filteredPrev = prev.filter(tx => !tx.isWelcome);
      const updated = [newTransaction, ...filteredPrev].slice(0, 10); // Mantener solo las últimas 10
      return updated;
    });
  };

  const getRealResult = async (txHash, playerAddress) => {
    console.log("Starting to get real result for tx:", txHash);
    
    let attempts = 0;
    const maxAttempts = 15;
    
    while (attempts < maxAttempts) {
      try {
        console.log(`Attempt ${attempts + 1} to get real result...`);
        
        // Wait a bit before checking
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Try to get transaction receipt using public client
        const receipt = await publicClient.getTransactionReceipt({ hash: txHash });
        console.log("Got receipt:", receipt);
        
        if (receipt && receipt.logs && receipt.logs.length > 0) {
          console.log("Processing receipt logs:", receipt.logs);
          
          // Look for FlipResult event in the logs
          for (const log of receipt.logs) {
            try {
              if (log.address && log.address.toLowerCase() === COINFLIP_ADDRESS.toLowerCase()) {
                console.log("Found log from our contract:", log);
                
                // Try to decode the log using Viem
                const decodedLog = decodeEventLog({
                  abi: COINFLIP_ABI,
                  data: log.data,
                  topics: log.topics,
                });
                
                console.log("Decoded log:", decodedLog);
                
                if (decodedLog.eventName === "FlipResult") {
                  console.log("Found FlipResult event!");
                  
                  const { player, choice: eventChoice, result, amount: eventAmount, won } = decodedLog.args;
                  
                  if (player.toLowerCase() === playerAddress.toLowerCase()) {
                    console.log("This is our event! Parsing data...");
                    
                    // Calcular si ganó basado en si choice == result
                    const actuallyWon = eventChoice === result;
                    
                    const realResult = {
                      choice: eventChoice ? "FISH" : "KRILL",
                      result: result ? "FISH" : "KRILL",
                      won: actuallyWon, // Usar nuestra lógica en lugar del campo 'won' del contrato
                      amount: formatEther(eventAmount.toString())
                    };
                    
                    console.log("Real result from contract:", realResult);
                    console.log("Choice:", eventChoice, "Result:", result, "Actually won:", actuallyWon);
                    return realResult;
                  }
                }
              }
            } catch (e) {
              console.log("Error decoding log:", e);
              continue;
            }
          }
        }
      } catch (error) {
        console.log("Error getting transaction receipt:", error);
      }
      
      attempts++;
    }
    
    console.log("Could not get real result after all attempts");
    return null;
  };

  const handleFlip = async () => {
    if (!client || choice === null) return;

    // Reproducir Sound1 cuando se pulse el botón flip
    const flipSound = new Audio("/Sound1.mp3");
    flipSound.volume = 0.7; // Volumen un poco más alto para el sonido de flip
    flipSound.play().catch(error => {
      console.log("Could not play flip sound:", error);
    });

    try {
      setIsFlipping(true);
      setLastResult(null);

      const amountWei = parseEther(amount);

      console.log("Sending flip transaction...");
      
      // Send the transaction using AGW client
      const tx = await client.writeContract({
        address: COINFLIP_ADDRESS,
        abi: COINFLIP_ABI,
        functionName: "flip",
        args: [choice],
        value: amountWei
      });

      console.log("Transaction sent:", tx);

      // Wait a bit for transaction to be processed
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Try to get the real result using public client
      const realResult = await getRealResult(tx, address);

      if (realResult) {
        setLastResult(realResult);
        console.log("Showing real result:", realResult);
        
        // Agregar transacción al ticker
        addTransaction(address, realResult.amount, realResult.won);
        
        // Show appropriate GIF based on result and selected option
        if (realResult.won === true) {
          if (selectedImage === "fish") {
            setResultGif("youwon-fish");
          } else if (selectedImage === "krill") {
            setResultGif("youwon-krill");
          } else {
            setResultGif("youwon-fish"); // Default to fish
          }
          // Reproducir sonido de monedas 0.7 segundos después de mostrar el GIF
          setTimeout(() => {
            playCoinDropsSound();
          }, 700);
        } else if (realResult.won === false) {
          if (selectedImage === "fish") {
            setResultGif("youlost-fish");
          } else if (selectedImage === "krill") {
            setResultGif("youlost-krill");
          } else {
            setResultGif("youlost-fish"); // Default to fish
          }
          // Reproducir sonido de monedas 0.7 segundos después de mostrar el GIF
          setTimeout(() => {
            playCoinDropsSound();
          }, 700);
        }
      } else {
        // Fallback: show a generic message
        setLastResult({
          choice: choice ? "FISH" : "KRILL",
          result: "Transaction completed",
          won: null,
          amount: amount
        });
        console.log("Could not parse real result, showing fallback");
      }

      setIsFlipping(false);
      fetchContractBalance();
      
      // Clear GIF after flip but keep the selected image
      setTimeout(() => {
        clearResultGif();
      }, 5000); // Clear GIF after 5 seconds to allow it to play

    } catch (error) {
      console.error("Error flipping coin:", error);
      setIsFlipping(false);
    }
  };

  return (
    <>
      {/* Cortinillas Overlay */}
      <img 
        src="/cortinillas.png"
        alt="Cortinillas" 
        className="cortinillas-overlay"
      />
      
      {/* PFCBOSSq Background Image */}
      <img 
        src="/PFCBOSSq.png" 
        alt="PFC Boss Q" 
        className="pfc-boss-background"
      />
      
      {/* Header Strip */}
      <div className="header-strip"></div>
      
      {/* Transaction Ticker */}
      <div className="transaction-ticker">
        <div className="ticker-content">
          {transactions.map((tx, index) => (
            <span key={tx.id} className={`ticker-item ${tx.isWelcome ? 'welcome' : (tx.won ? 'won' : 'lost')}`}>
              {tx.isWelcome ? (
                `WELCOME TO PFC COINFLIP! PLACE YOUR BETS AND WIN BIG!`
              ) : (
                `${tx.player} BET AND ${tx.won ? 'WON' : 'LOST'} ${tx.amount} ETH`
              )}
            </span>
          ))}
        </div>
      </div>
      
      {/* Image Display */}
      <div className="image-display">
        {resultGif ? (
          <img 
            src={
              resultGif === "youwon-fish" ? "/YOUWON.gif" :
              resultGif === "youlost-fish" ? "/YOULOST.gif" :
              resultGif === "youwon-krill" ? "/YOUWONKRILL.gif" :
              resultGif === "youlost-krill" ? "/YOULOSTKRILL.gif" :
              "/YOUWON.gif" // Default fallback
            } 
            alt={
              resultGif === "youwon-fish" ? "YOU WON FISH!" :
              resultGif === "youlost-fish" ? "YOU LOST FISH!" :
              resultGif === "youwon-krill" ? "YOU WON KRILL!" :
              resultGif === "youlost-krill" ? "YOU LOST KRILL!" :
              "YOU WON!"
            }
            className="result-gif"
          />
        ) : (
          <img 
            src={
              selectedImage === "fish" ? "/FISH.png" : 
              selectedImage === "krill" ? "/Krill.png" : 
              "/DEFAULT.png"
            } 
            alt={
              selectedImage === "fish" ? "FISH" : 
              selectedImage === "krill" ? "KRILL" : 
              "DEFAULT"
            }
            className="selected-image"
          />
        )}
      </div>

      {/* Bet Amount Display */}
      <div className="bet-amount-display">
        <div className="bet-amount-text">
          {amount} ETH
        </div>
      </div>

      <div className="game-buttons">
        <img 
          src={choice !== null ? "/BUTTONFLIPTHECOIN2.png" : "/BUTTONFLIPTHECOIN.png"} 
          alt="FLIP COIN" 
          className="flip-image"
          onClick={handleFlip}
          style={{ 
            cursor: (isFlipping || choice === null) ? 'not-allowed' : 'pointer', 
            opacity: isFlipping ? 0.6 : 1 
          }}
        />

        <img 
          src={choice === true ? "/BUTTONFISH2.png" : "/BOTONFISH.png"} 
          alt="FISH" 
          className="fish-image"
          onClick={handleFishSelection}
          style={{ cursor: isFlipping ? 'not-allowed' : 'pointer', opacity: isFlipping ? 0.6 : 1 }}
        />
        
        <img 
          src={choice === false ? "/BUTONKRILL2.png" : "/BUTTONKRILL.png"} 
          alt="KRILL" 
          className="krill-image"
          onClick={handleKrillSelection}
          style={{ cursor: isFlipping ? 'not-allowed' : 'pointer', opacity: isFlipping ? 0.6 : 1 }}
        />
        
        <img 
          src="/PFCETHBET.png" 
          alt="BET ETH" 
          className="bet-image"
          onClick={handleBetMenuClick}
          style={{ 
            cursor: isFlipping ? 'not-allowed' : 'pointer', 
            opacity: isFlipping ? 0.6 : 1 
          }}
        />


      </div>

      {/* Bet Menu Modal */}
      {showBetMenu && (
        <div className="bet-menu-overlay">
          <div className="bet-menu-content">
            <div className="bet-menu-header">
              <h2 className="bet-menu-title">SELECT BET AMOUNT</h2>
              <button className="bet-menu-close" onClick={handleCloseBetMenu}>
                ✕
              </button>
            </div>
            
            <div className="token-selection">
              <div className="token-options">
                <button 
                  className={`token-option ${selectedToken === "ETH" ? "selected" : ""}`}
                  onClick={() => handleTokenSelect("ETH")}
                >
                  ETH
                </button>
                <button 
                  className={`token-option ${selectedToken === "PFC" ? "selected" : ""}`}
                  onClick={() => handleTokenSelect("PFC")}
                >
                  PFC
                </button>
              </div>
            </div>

            <div className="amount-selection">
              <div className="amount-options">
                <button className="amount-option" onClick={() => handleAmountSelect("0.0001")}>
                  0.0001 {selectedToken}
                </button>
                <button className="amount-option" onClick={() => handleAmountSelect("0.001")}>
                  0.001 {selectedToken}
                </button>
                <button className="amount-option" onClick={() => handleAmountSelect("0.01")}>
                  0.01 {selectedToken}
                </button>
                <button className="amount-option" onClick={() => handleAmountSelect("0.1")}>
                  0.1 {selectedToken}
                </button>
                <button className="amount-option" onClick={() => handleAmountSelect("0.5")}>
                  0.5 {selectedToken}
                </button>
                <button className="amount-option" onClick={() => handleAmountSelect("1")}>
                  1 {selectedToken}
                </button>
              </div>
            </div>

            <div className="current-bet">
              <p>Current Bet: <span className="current-amount">{amount} {selectedToken}</span></p>
            </div>
          </div>
        </div>
      )}

    </>
  );
};

export default Coinflip;




