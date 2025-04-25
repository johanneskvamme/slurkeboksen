export interface Player {
  id: string;
  name: string;
  image_url: string | null;
}

export interface Group {
  id: number;
  name: string;
  game_id: string;
}

export type Drawable = Player | Group;

export interface Game {
  code: string;
  players: Player[];
  is_started: boolean;
  min_interval: number;
  max_interval: number;
}

export type GameState =
  | {
      type: "IDLE";
    }
  | {
      type: "WAITING_FOR_NEXT_DRAW";
      possible_drawables: Drawable[];
    }
  | {
      type: "DRAW";
      possible_drawables: Drawable[];
      selected_drawable: Drawable;
      power_ups: PowerUp[];
    };

export type PowerUp =
  | {
      type: "SPLASH";
      radius: number;
      affectedPlayers: Drawable[];
    }
  | {
      type: "SKIP";
      direction: "FORWARD" | "BACKWARD";
    }
  | {
      type: "MULTIPLIER";
      multiplier: number;
    };
