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
    const buttonSound = new Audio(process.env.PUBLIC_URL + "/button-press-2.mp3");
    buttonSound.volume = 0.5;
    buttonSound.play().catch(error => {
      console.log("Could not play button sound:", error);
    });
  };

  const playCoinDropsSound = () => {
    const coinDropsSound = new Audio(process.env.PUBLIC_URL + "/coin-drops.mp3");
    buttonSound.volume = 0.6;
    coinDropsSound.play().catch(error => {
      console.log("Could not play coin drops sound:", error);
    });
  };
