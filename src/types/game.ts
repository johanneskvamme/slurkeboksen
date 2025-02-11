export interface Player {
  id: string;
  name: string;
}

export interface GameState {
  code: string;
  players: Player[];
  is_started: boolean;
  min_interval: number;
  max_interval: number;
  time_until_next_draw?: number;
}
