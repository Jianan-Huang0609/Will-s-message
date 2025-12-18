export interface Point {
  x: number;
  y: number;
}

export interface LetterState {
  char: string;
  color: string; // Hex color for the light
  isActive: boolean; // Hovering
  isTriggered: boolean; // Selected/Inputted
}

export enum AppState {
  LOADING = 'LOADING',
  IDLE = 'IDLE',
  TRACKING = 'TRACKING',
  ERROR = 'ERROR'
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}