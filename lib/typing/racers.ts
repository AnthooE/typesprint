export interface RacerVisual {
  id: string;
  label: string;
  color: string;
  progress: number; // 0..1
  isPlayer: boolean;
  moving: boolean;
}

export const PLAYER_COLOR = "#2563eb"; // blue-600
export const BOT_COLORS = ["#10b981", "#f59e0b", "#ef4444"]; // emerald / amber / rose
