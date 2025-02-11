CREATE TABLE game (
  id TEXT PRIMARY KEY,
  min_interval INTEGER NOT NULL,
  max_interval INTEGER NOT NULL,
  is_started BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE TABLE player (
  id TEXT PRIMARY KEY,
  game_id TEXT REFERENCES game(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE INDEX idx_player_game_id ON player(game_id);

CREATE TABLE Event (
  id SERIAL PRIMARY KEY,
  game_id INTEGER REFERENCES Game(id),
  player_id INTEGER REFERENCES Player(id),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)