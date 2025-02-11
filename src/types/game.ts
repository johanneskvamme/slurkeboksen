export interface Player {
  id: string;
  name: string;
}

export interface Game {
  code: string;
  players: Player[];
  is_started: boolean;
  min_interval: number;
  max_interval: number;
  time_until_next_draw?: number;
}

export type GameState =
  | {
      type: "WAITING_FOR_NEXT_DRAW";
      possible_players: Player[];
    }
  | {
      type: "DRAW";
      possible_players: Player[];
      selected_player: Player;
      power_ups: PowerUp[];
    };

export type PowerUp =
  | {
      type: "SPLASH";
      radius: number;
    }
  | {
      type: "SKIP";
      direction: "FORWARD" | "BACKWARD";
    }
  | {
      type: "MULTIPLIER";
      multiplier: number;
    };
