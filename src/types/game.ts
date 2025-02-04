export interface GameState {
  code: string;
  players: string[];
  is_started: boolean;
  min_interval: number;
  max_interval: number;
  time_until_next_draw?: number;
}
