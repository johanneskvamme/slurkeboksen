export interface Player {
  id: string;
  name: string;
  image_url: string | null;
}

export interface Game {
  code: string;
  players: Player[];
  is_started: boolean;
  min_interval: number;
  max_interval: number;
  next_draw_timestamp?: number;
}

export type GameState =
  | {
      type: "IDLE";
    }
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
