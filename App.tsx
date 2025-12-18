import React, { useEffect, useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { initializeHandLandmarker, detectHands } from './services/visionService';
import LetterWall from './components/LetterWall';
import MagicCursor from './components/MagicCursor';
import { mapCoordinates, lerpPoint, LERP_FACTOR } from './utils/helpers';
import { Point, AppState } from './types';

// Constants for Dwell Interaction
const DWELL_TIME_MS = 800;
const LANDMARK_INDEX_TIP = 8; // Index finger tip ID in MediaPipe

const App: React.FC = () => {
  const webcamRef = useRef<Webcam>(null);
  const [appState, setAppState] = useState<AppState>(AppState.LOADING);
  const [loadingMessage, setLoadingMessage] = useState<string>("Connecting to the Upside Down...");
  const [message, setMessage] = useState<string>("");
  const [showDebugCam, setShowDebugCam] = useState<boolean>(true);
  
  // Real-time tracking refs (Refs used for 60fps loop to avoid React re-renders)
  const cursorRef = useRef<Point>({ x: 0, y: 0 }); // Current smoothed position
  const targetRef = useRef<Point>({ x: 0, y: 0 }); // Target raw position from vision
  const lastHoverCharRef = useRef<string | null>(null);
  const hoverStartTimeRef = useRef<number>(0);
  const requestRef = useRef<number>(0);
  
  // UI State for React rendering
  const [cursorPos, setCursorPos] = useState<Point | null>(null); // Synced less frequently if needed, or used for cursor
  const [activeChar, setActiveChar] = useState<string | null>(null);
  const [triggeredChar, setTriggeredChar] = useState<string | null>(null);
  const [dwellProgress, setDwellProgress] = useState<number>(0);

  // Initialize Vision
  useEffect(() => {
    let timeoutId: number;

    const init = async () => {
      try {
        // Set a timeout to warn user if model loading takes too long
        timeoutId = window.setTimeout(() => {
          setLoadingMessage("Taking longer than expected... Please check your connection.");
        }, 10000);

        await initializeHandLandmarker();
        clearTimeout(timeoutId);
        setAppState(AppState.IDLE);
      } catch (err) {
        console.error(err);
        setAppState(AppState.ERROR);
      }
    };
    init();

    return () => clearTimeout(timeoutId);
  }, []);

  // Main Loop
  const loop = useCallback(() => {
    const webcam = webcamRef.current;
    
    // Check if webcam is ready
    if (webcam && webcam.video && webcam.video.readyState === 4 && appState !== AppState.LOADING) {
       const video = webcam.video;
       const now = performance.now();
      
      // 1. Detect Hands
      const results = detectHands(video, now);
      
      let foundHand = false;

      if (results && results.landmarks && results.landmarks.length > 0) {
        // Assume first hand
        const hand = results.landmarks[0];
        const indexTip = hand[LANDMARK_INDEX_TIP];
        
        // 2. Map Coordinates
        const rawPoint = mapCoordinates(
            indexTip.x, 
            indexTip.y, 
            window.innerWidth, 
            window.innerHeight
        );

        targetRef.current = rawPoint;
        foundHand = true;
      }

      // 3. Smooth Cursor Movement (Linear Interpolation)
      if (foundHand) {
        if (appState !== AppState.TRACKING) setAppState(AppState.TRACKING);
        
        const smoothed = lerpPoint(cursorRef.current, targetRef.current, LERP_FACTOR);
        cursorRef.current = smoothed;
        setCursorPos({ ...smoothed }); // Update state for Canvas component
        
        // 4. Collision Detection (Finger vs Letters)
        // Hide cursor temporarily so we don't pick up the cursor canvas itself (pointer-events: none handles this usually)
        const element = document.elementFromPoint(cursorRef.current.x, cursorRef.current.y);
        // Find closest parent that has data-letter
        const letterDiv = element?.closest('[data-letter]');
        const char = letterDiv?.getAttribute('data-letter') || null;

        // 5. Dwell Logic
        if (char) {
            setActiveChar(char);
            
            if (char === lastHoverCharRef.current) {
                // Same char, check time
                const elapsed = now - hoverStartTimeRef.current;
                const progress = Math.min(elapsed / DWELL_TIME_MS, 1);
                setDwellProgress(progress);

                if (elapsed > DWELL_TIME_MS) {
                    // TRIGGER!
                    handleLetterTrigger(char);
                    // Reset to avoid double trigger
                    hoverStartTimeRef.current = now + 500; // Small refractory period
                    setDwellProgress(0);
                }
            } else {
                // New char entered
                lastHoverCharRef.current = char;
                hoverStartTimeRef.current = now;
                setDwellProgress(0);
            }
        } else {
            // Not hovering anything
            setActiveChar(null);
            lastHoverCharRef.current = null;
            setDwellProgress(0);
        }

      } else {
          // Lost hand tracking
          // Optional: Set to Idle after a timeout if needed, but keeping TRACKING avoids flickering
          setActiveChar(null);
          setDwellProgress(0);
      }
    }

    requestRef.current = requestAnimationFrame(loop);
  }, [appState]);

  // Start Loop
  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [loop]);

  const handleLetterTrigger = (char: string) => {
    setTriggeredChar(char);
    
    // Add to message
    setMessage(prev => (prev + char));

    // Visual feedback reset
    setTimeout(() => {
        setTriggeredChar(null);
    }, 400); // Flash duration
  };

  const clearMessage = () => setMessage("");
  const deleteLastChar = () => setMessage(prev => prev.slice(0, -1));

  return (
    <div className="min-h-screen w-full relative bg-black overflow-hidden">
         
      {/* Magic Particle Canvas */}
      <MagicCursor 
        cursorPosition={cursorPos} 
        dwellProgress={dwellProgress} 
        isHovering={!!activeChar}
      />

      {/* Main UI */}
      <div className="relative z-10 flex flex-col h-screen">
        
        {/* Header - Hidden in "Cinematic Mode" mostly, or very subtle */}
        {/* 
        <header className="absolute top-0 w-full pt-4 text-center z-30 pointer-events-none opacity-0 hover:opacity-100 transition-opacity">
            <h1 className="text-4xl text-red-600 font-creepster tracking-widest drop-shadow-[0_0_15px_rgba(220,38,38,0.8)]">
                WILL'S MESSAGE
            </h1>
        </header>
        */}

        {/* Lights Wall - Takes up full background */}
        <main className="flex-grow flex items-center justify-center relative">
            {appState === AppState.LOADING && (
                <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/90">
                    <div className="text-white text-2xl animate-pulse font-serif text-center px-4">
                        <div className="mb-4 text-4xl">💡</div>
                        {loadingMessage}<br/>
                        <span className="text-sm text-gray-400 mt-2 block">Loading Vision Model...</span>
                    </div>
                </div>
            )}
            
            {appState === AppState.ERROR && (
                <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/90">
                     <div className="text-red-500 text-2xl font-serif p-8 text-center max-w-lg mx-4">
                        <div className="text-4xl mb-2">🚫</div>
                        Connection Failed.<br/>
                        Please ensure you have granted camera permissions.<br/>
                        <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-red-900 text-white text-base rounded hover:bg-red-800 transition">
                          Reload
                        </button>
                    </div>
                </div>
            )}

            <LetterWall activeChar={activeChar} triggeredChar={triggeredChar} />
        </main>

        {/* Cinematic Subtitle Box */}
        <div className="absolute bottom-10 left-0 w-full z-30 pointer-events-none flex justify-center">
            <div className="bg-black/50 backdrop-blur-sm border border-white/20 rounded-xl px-8 py-4 max-w-2xl w-full mx-4 shadow-2xl">
                <div className="flex items-center gap-2">
                    <span className="text-yellow-400 font-serif font-bold text-xl tracking-wider uppercase mr-2">WILL:</span>
                    <span className="text-white font-sans text-2xl tracking-widest font-light flex-grow">
                        {message.split('').join('-')}<span className="animate-pulse">|</span>
                    </span>
                </div>
                
                {/* Controls (visible but subtle) */}
                <div className="absolute top-[-40px] right-0 pointer-events-auto flex gap-2">
                    <button 
                        onClick={deleteLastChar}
                        className="bg-black/60 text-white/70 hover:text-white px-3 py-1 rounded text-xs uppercase tracking-wider border border-white/10"
                    >
                        Backspace
                    </button>
                    <button 
                        onClick={clearMessage}
                        className="bg-red-900/60 text-red-200 hover:text-white px-3 py-1 rounded text-xs uppercase tracking-wider border border-red-500/20"
                    >
                        Clear
                    </button>
                </div>
            </div>
        </div>

        {/* Debug Camera View */}
        <div className="absolute top-4 right-4 z-40 flex flex-col items-end gap-2">
             <button 
                onClick={() => setShowDebugCam(!showDebugCam)}
                className="bg-black/40 text-white/30 text-[10px] px-2 py-1 rounded hover:bg-black/80 hover:text-white transition-colors border border-white/10 uppercase tracking-widest"
             >
                {showDebugCam ? 'Hide Vision' : 'Vision'}
             </button>
             
             <div className={`transition-all duration-300 origin-top-right ${showDebugCam ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}>
                 <div className="relative border border-white/20 rounded overflow-hidden shadow-2xl bg-black">
                    <Webcam
                        ref={webcamRef}
                        className="w-32 h-24 object-cover transform scale-x-[-1] opacity-60" 
                        width={320}
                        height={240}
                        mirrored={true}
                        screenshotFormat="image/jpeg"
                        videoConstraints={{ facingMode: "user" }}
                    />
                    {appState === AppState.TRACKING && (
                         <div className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full shadow-[0_0_5px_#22c55e]"></div>
                    )}
                 </div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default App;