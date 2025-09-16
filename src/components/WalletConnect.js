import React, { useState, useEffect } from "react";
import { useLoginWithAbstract, useAbstractClient } from "@abstract-foundation/agw-react";
import { useAccount } from "wagmi";
import Coinflip from "./Coinflip";
import "./WalletConnect.css";
// Cursor personalizado - usando ruta absoluta

// Importar imagen DOCS
const docsImage = process.env.PUBLIC_URL + '/DOCS.png';

const WalletConnect = () => {
  const { login } = useLoginWithAbstract();
  const { data: client } = useAbstractClient();
  const { address, isConnected } = useAccount();
  const [isLoading, setIsLoading] = useState(false);
  const [isSigned, setIsSigned] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [showFaqModal, setShowFaqModal] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [backgroundMusic, setBackgroundMusic] = useState(null);
  const [sound1, setSound1] = useState(null);
  const [sound2, setSound2] = useState(null);

  const playIntroSounds = () => {
    if (isMuted) return; // No reproducir sonidos si estÃ¡ muteado
    
    // Detener mÃºsica de fondo cuando se reproducen los sonidos de intro
    if (backgroundMusic) {
      backgroundMusic.pause();
      backgroundMusic.currentTime = 0; // Reiniciar la mÃºsica al principio
    }
    
    // Reproducir Sound1
    const sound1Audio = new Audio("/Sound1.mp3");
    setSound1(sound1Audio);
    sound1Audio.play();
    
    // Reproducir Sound2 inmediatamente despuÃ©s
    sound1Audio.onended = () => {
      if (!isMuted) { // Verificar nuevamente antes de reproducir Sound2
        const sound2Audio = new Audio("/Sound2.mp3");
        setSound2(sound2Audio);
        sound2Audio.play();
        
        // No reanudar mÃºsica de fondo automÃ¡ticamente despuÃ©s de los sonidos de intro
        sound2Audio.onended = () => {
          // La mÃºsica de fondo se queda detenida
          console.log("Intro sounds finished, background music stays stopped");
        };
      }
    };
  };

  // Inicializar mÃºsica de fondo
  useEffect(() => {
    const music = new Audio("/JAZZ-EDITED.mp3");
    music.loop = true;
    music.volume = 0.3; // Volumen mÃ¡s bajo para mÃºsica de fondo
    setBackgroundMusic(music);
    
    // Reproducir automÃ¡ticamente al cargar la pÃ¡gina
    const playMusic = async () => {
      try {
        await music.play();
      } catch (error) {
        console.log("Autoplay blocked by browser, user interaction required");
      }
    };
    
    playMusic();
    
    // Cleanup al desmontar el componente
    return () => {
      if (music) {
        music.pause();
        music.currentTime = 0;
      }
    };
  }, []);

  // Aplicar cursor personalizado
  useEffect(() => {
    const applyCustomCursor = () => {
      // Limpiar estilos anteriores
      const existingStyles = document.querySelectorAll('style[data-cursor-custom]');
      existingStyles.forEach(style => style.remove());
      
      // Agregar timestamp para evitar cache
      const timestamp = Date.now();
      const cursorUrl = `/CursorNuevo.png?t=${timestamp}`;
      
      // Preload la imagen para verificar que existe y obtener sus dimensiones
      const img = new Image();
      img.onload = () => {
        console.log('Cursor image loaded successfully', img.width, 'x', img.height);
        
        // Si la imagen es muy grande, crear una versiÃ³n redimensionada
        if (img.width > 64 || img.height > 64) {
          console.log('Image too large for cursor, creating resized version');
          
          // Crear canvas para redimensionar
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          // Calcular nuevo tamaÃ±o (mÃ¡ximo 64x64)
          const maxSize = 64;
          const scale = Math.min(maxSize / img.width, maxSize / img.height);
          const newWidth = Math.floor(img.width * scale);
          const newHeight = Math.floor(img.height * scale);
          
          canvas.width = newWidth;
          canvas.height = newHeight;
          
          // Dibujar imagen redimensionada
          ctx.drawImage(img, 0, 0, newWidth, newHeight);
          
          // Convertir a data URL
          const resizedDataUrl = canvas.toDataURL('image/png');
          
          // Calcular hotspot para la imagen redimensionada
          const hotspotX = Math.min(16, Math.floor(newWidth / 2));
          const hotspotY = Math.min(16, Math.floor(newHeight / 2));
          
          const style = document.createElement('style');
          style.setAttribute('data-cursor-custom', 'true');
          style.textContent = `
            * {
              cursor: url('${resizedDataUrl}') ${hotspotX} ${hotspotY}, auto !important;
            }
            body {
              cursor: url('${resizedDataUrl}') ${hotspotX} ${hotspotY}, auto !important;
            }
            button, img, a, [onclick], input, textarea, select {
              cursor: url('${resizedDataUrl}') ${hotspotX} ${hotspotY}, pointer !important;
            }
            .selected-image, .result-gif, .bet-image, .fish-image, .krill-image, .flip-image, .back-button, .faq-button, .mute-button {
              cursor: url('${resizedDataUrl}') ${hotspotX} ${hotspotY}, pointer !important;
            }
          `;
          document.head.appendChild(style);
        } else {
          // Imagen del tamaÃ±o correcto, usar directamente
          const hotspotX = Math.min(16, Math.floor(img.width / 2));
          const hotspotY = Math.min(16, Math.floor(img.height / 2));
          
          const style = document.createElement('style');
          style.setAttribute('data-cursor-custom', 'true');
          style.textContent = `
            * {
              cursor: url('${cursorUrl}') ${hotspotX} ${hotspotY}, auto !important;
            }
            body {
              cursor: url('${cursorUrl}') ${hotspotX} ${hotspotY}, auto !important;
            }
            button, img, a, [onclick], input, textarea, select {
              cursor: url('${cursorUrl}') ${hotspotX} ${hotspotY}, pointer !important;
            }
            .selected-image, .result-gif, .bet-image, .fish-image, .krill-image, .flip-image, .back-button, .faq-button, .mute-button {
              cursor: url('${cursorUrl}') ${hotspotX} ${hotspotY}, pointer !important;
            }
          `;
          document.head.appendChild(style);
        }
      };
      img.onerror = () => {
        console.error('Failed to load cursor image, using default cursor');
      };
      img.src = cursorUrl;
    };

    applyCustomCursor();
  }, []);

  // Controlar mÃºsica de fondo y sonidos segÃºn el estado de mute
  useEffect(() => {
    if (isMuted) {
      // Pausar mÃºsica de fondo
      if (backgroundMusic) {
        backgroundMusic.pause();
      }
      // Pausar sonidos de intro si estÃ¡n reproduciÃ©ndose
      if (sound1) {
        sound1.pause();
      }
      if (sound2) {
        sound2.pause();
      }
    } else {
      // Solo reanudar mÃºsica de fondo si no hay sonidos de intro reproduciÃ©ndose
      // y si la mÃºsica no fue detenida por los sonidos de intro
      if (backgroundMusic && !sound1 && !sound2 && backgroundMusic.currentTime === 0) {
        // Solo reanudar si la mÃºsica estÃ¡ al principio (no fue detenida por intro)
        backgroundMusic.play().catch(error => {
          console.log("Could not play background music:", error);
        });
      }
    }
  }, [isMuted, backgroundMusic, sound1, sound2]);

  // Limpiar sonidos cuando terminen
  useEffect(() => {
    if (sound1) {
      const handleSound1End = () => setSound1(null);
      sound1.addEventListener('ended', handleSound1End);
      return () => sound1.removeEventListener('ended', handleSound1End);
    }
  }, [sound1]);

  useEffect(() => {
    if (sound2) {
      const handleSound2End = () => setSound2(null);
      sound2.addEventListener('ended', handleSound2End);
      return () => sound2.removeEventListener('ended', handleSound2End);
    }
  }, [sound2]);

  // Detectar cuando aparece el GIF de la intro
  useEffect(() => {
    if (showIntro) {
      // Reproducir sonidos cuando aparezca el GIF de la intro
      playIntroSounds();
    }
  }, [showIntro]);


  const handleConnect = async () => {
    playButtonSound(); // Reproducir sonido de botÃ³n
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

    playButtonSound(); // Reproducir sonido de botÃ³n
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
    playButtonSound(); // Reproducir sonido de botÃ³n
    window.location.href = "https://penguin-fishing-club.vercel.app/game";
  };

  const handleFaqClick = () => {
    playButtonSound(); // Reproducir sonido de botÃ³n
    setShowFaqModal(true);
  };

  const handleCloseFaqModal = () => {
    playButtonSound(); // Reproducir sonido de botÃ³n
    setShowFaqModal(false);
  };

  const handleToggleMute = () => {
    playButtonSound(); // Reproducir sonido de botÃ³n
    setIsMuted(!isMuted);
  };

  const playButtonSound = () => {
    if (isMuted) return; // No reproducir sonido si estÃ¡ muteado
    
    const buttonSound = new Audio("/button-press-2.mp3");
    buttonSound.volume = 0.5; // Volumen moderado para sonidos de botÃ³n
    buttonSound.play().catch(error => {
      console.log("Could not play button sound:", error);
    });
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

      {/* FAQ Modal */}
      {showFaqModal && (
        <div 
          className="faq-modal-overlay"
          onClick={handleCloseFaqModal}
        >
          <div className="faq-modal-content">
            <img 
              src="/FAQEXTENS.png"
              alt="FAQ Extended"
              className="faq-modal-image"
              onClick={(e) => e.stopPropagation()}
            />
            <button 
              className="faq-modal-docs"
              onClick={() => window.open('https://penguin-fishing-club.gitbook.io/penguin-fishing-club/', '_blank')}
            >
              <img 
                src={docsImage}
                alt="Documentation"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={(e) => {
                  console.log('Error loading DOCS image, trying fallback');
                  e.target.src = '/DOCS.png';
                  e.target.onError = () => {
                    e.target.src = '/docs.png';
                    e.target.onError = () => {
                      e.target.src = '/DOCS.PNG';
                      e.target.onError = () => {
                        e.target.src = '/docs.PNG';
                      };
                    };
                  };
                }}
              />
            </button>
            <button 
              className="faq-modal-close"
              onClick={handleCloseFaqModal}
            >
              <img 
                src="/XMODAL.png"
                alt="Close"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </button>
          </div>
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

      {/* FAQ button */}
      <img 
        src="/BUTTONFAQ.png"
        alt="FAQ"
        className="faq-button"
        onClick={handleFaqClick}
        style={{ cursor: 'pointer' }}
      />

      {/* Mute button */}
      <img 
        src={isMuted ? "/BUTTONSOUND.png" : "/BUTTONMUTE.png"}
        alt={isMuted ? "Unmute" : "Mute"}
        className="mute-button"
        onClick={handleToggleMute}
        style={{ cursor: 'pointer' }}
      />

      {/* Wallet display after signing */}
      {isSigned && address && (
        <div className="wallet-display">
          <img 
            src="/MADARA.png"
            alt="Madara Container"
            className="madara-container"
          />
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
          <img 
            src="/WALLETCONNECT.png"
            alt="Connect Wallet"
            className="connect-button-image"
            onClick={handleConnect}
            style={{ 
              cursor: isLoading ? 'not-allowed' : 'pointer', 
              opacity: isLoading ? 0.7 : 1 
            }}
          />
        </div>
      ) : null}
    </div>
  );
};

export default WalletConnect;





