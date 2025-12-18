import { Point } from '../types';

export const LERP_FACTOR = 0.2; // Smoothing factor for cursor movement

export const lerp = (start: number, end: number, t: number): number => {
  return start * (1 - t) + end * t;
};

export const lerpPoint = (current: Point, target: Point, t: number): Point => {
  return {
    x: lerp(current.x, target.x, t),
    y: lerp(current.y, target.y, t)
  };
};

export const getRandomColor = () => {
  const colors = [
    '#ff0000', // Red
    '#00ff00', // Green
    '#0000ff', // Blue
    '#ffff00', // Yellow
    '#ff00ff', // Magenta
    '#00ffff', // Cyan
    '#ffa500', // Orange
    '#ffffff'  // White
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

// Map normalized coordinates (0-1) to screen coordinates
// Mirroring the X axis because webcam is mirrored
export const mapCoordinates = (normX: number, normY: number, screenWidth: number, screenHeight: number): Point => {
  return {
    x: (1 - normX) * screenWidth, 
    y: normY * screenHeight
  };
};