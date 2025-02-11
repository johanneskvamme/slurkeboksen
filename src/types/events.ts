import { PowerUp } from "./game";

type GameProgress = {
  type: "GAME_PROGRESS";
  game_id: string;
  player_id: string;
  created_at: number;
};

type UsePowerUp = {
  type: "USE_POWER_UP";
  game_id: string;
  player_id: string;
  created_at: number;
  power_up: PowerUp;
};

export type Event = GameProgress | UsePowerUp;
