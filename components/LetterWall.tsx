import React, { useMemo } from 'react';
import { getRandomColor } from '../utils/helpers';

interface LetterWallProps {
  activeChar: string | null;
  triggeredChar: string | null;
}

// The iconic 3-row layout
const ROW_1 = "ABCDEFGH".split('');
const ROW_2 = "IJKLMNOPQ".split('');
const ROW_3 = "RSTUVWXYZ".split('');
const ROWS = [ROW_1, ROW_2, ROW_3];

const LetterWall: React.FC<LetterWallProps> = ({ activeChar, triggeredChar }) => {
  // Memoize colors so they don't change on re-renders
  const letterColors = useMemo(() => {
    const allLetters = [...ROW_1, ...ROW_2, ...ROW_3];
    return allLetters.reduce((acc, char) => {
      acc[char] = getRandomColor();
      return acc;
    }, {} as Record<string, string>);
  }, []);

  return (
    <div 
        className="relative w-full h-full flex items-center justify-center p-4 overflow-hidden select-none"
        style={{
            backgroundColor: '#cbb092', // Base vintage beige
            backgroundImage: `
                /* 1. The Heavy Vignette (Dark Corners) */
                radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.85) 100%),
                
                /* 2. Vertical Stripe Texture (Subtle) */
                repeating-linear-gradient(90deg, transparent 0, transparent 39px, rgba(80, 50, 30, 0.05) 40px),
                
                /* 3. The Floral Pattern (Simulated via SVG Data URI for reliability) */
                url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%236b4c35' fill-opacity='0.15'%3E%3Cpath d='M50 30c-5-10-15-10-20 0 5 10 15 10 20 0zM50 30c5-10 15-10 20 0-5 10-15 10-20 0zM50 30c0 15-5 25-10 20-5-5 0-15 10-20zM50 30c0 15 5 25 10 20 5-5 0-15-10-20z'/%3E%3Ccircle cx='50' cy='30' r='3' fill-opacity='0.3'/%3E%3Cpath d='M0 80c-5-10-15-10-20 0 5 10 15 10 20 0zM0 80c5-10 15-10 20 0-5 10-15 10-20 0zM0 80c0 15-5 25-10 20-5-5 0-15 10-20zM0 80c0 15 5 25 10 20 5-5 0-15-10-20z' transform='translate(0 0)'/%3E%3Ccircle cx='0' cy='80' r='3' fill-opacity='0.3'/%3E%3Cpath d='M100 80c-5-10-15-10-20 0 5 10 15 10 20 0zM100 80c5-10 15-10 20 0-5 10-15 10-20 0zM100 80c0 15-5 25-10 20-5-5 0-15 10-20zM100 80c0 15 5 25 10 20 5-5 0-15-10-20z' transform='translate(0 0)'/%3E%3Ccircle cx='100' cy='80' r='3' fill-opacity='0.3'/%3E%3C/g%3E%3C/svg%3E")
            `,
            backgroundSize: '100% 100%, 40px 100%, 120px 120px',
            backgroundPosition: '0 0, 0 0, 0 0'
        }}
    >
      <div className="relative w-full max-w-5xl aspect-video flex flex-col justify-center py-10">
        
        {/* Wires - Draped Green Lines (Darker and thicker) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" style={{ filter: 'drop-shadow(0px 4px 3px rgba(0,0,0,0.6))' }}>
            <path d="M 0% 20% Q 10% 35% 20% 25% T 40% 25% T 60% 25% T 80% 25% T 100% 20%" fill="none" stroke="#0f1f0f" strokeWidth="3" />
            <path d="M 0% 50% Q 15% 65% 30% 55% T 55% 55% T 80% 55% T 100% 50%" fill="none" stroke="#0f1f0f" strokeWidth="3" />
            <path d="M 0% 80% Q 15% 95% 35% 85% T 65% 85% T 100% 80%" fill="none" stroke="#0f1f0f" strokeWidth="3" />
        </svg>

        {ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-around items-start h-1/3 w-full px-6 md:px-14 relative">
             {row.map((char, i) => {
                const isActive = activeChar === char;
                const isTriggered = triggeredChar === char;
                const color = letterColors[char];
                
                // Organic positioning
                const randomRotate = (char.charCodeAt(0) % 7) - 3.5; 
                const randomY = (char.charCodeAt(0) % 16) - 8;

                return (
                    <div 
                        key={char} 
                        data-letter={char}
                        className="group flex flex-col items-center relative z-10 w-16 md:w-24 justify-start"
                        style={{
                            marginTop: `${randomY}px`
                        }}
                    >
                        {/* Socket */}
                        <div className="w-4 h-5 bg-[#0a1a0a] rounded-sm z-20 mb-[-4px] shadow-sm"></div>

                        {/* Bulb */}
                        <div 
                            className={`
                                w-6 h-10 md:w-8 md:h-14 bulb-shape z-20
                                transition-all duration-100 ease-out
                            `}
                            style={{
                                backgroundColor: isActive || isTriggered ? color : '#f0f0f0aa', // Milky white when off
                                border: '1px solid rgba(0,0,0,0.4)',
                                boxShadow: isActive || isTriggered 
                                    ? `0 0 15px 2px ${color}, 0 0 40px 10px ${color}, inset 0 0 10px rgba(255,255,255,0.9)` 
                                    : 'inset -2px -2px 5px rgba(0,0,0,0.1), inset 2px 2px 5px rgba(255,255,255,0.3)',
                                transform: isTriggered ? 'scale(1.15)' : 'scale(1)',
                                opacity: isActive || isTriggered ? 1 : 0.8
                            }}
                        >
                             {/* Filament (visible when off/dim) */}
                             <div className="w-[1px] h-4 bg-black/30 mx-auto mt-1 rounded-full"></div>
                        </div>

                        {/* Painted Letter */}
                        <div 
                            className="font-painted text-6xl md:text-8xl font-bold text-[#1a1a1a] opacity-85 transform pointer-events-none mt-1"
                            style={{
                                transform: `rotate(${randomRotate}deg)`,
                                mixBlendMode: 'multiply', // Crucial: makes it look painted ON the wall
                                filter: 'blur(0.5px) contrast(1.2)',
                                textShadow: '2px 2px 0px rgba(255,255,255,0.1)' // Slight highlight on paint edge
                            }}
                        >
                            {char}
                        </div>
                    </div>
                );
             })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LetterWall;