import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export async function initDatabase() {
  // Create game table
  await sql`
    CREATE TABLE IF NOT EXISTS game (
      id VARCHAR(6) PRIMARY KEY,
      min_interval INTEGER NOT NULL,
      max_interval INTEGER NOT NULL,
      is_started BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;

  // Create player table
  await sql`
    CREATE TABLE IF NOT EXISTS player (
      id VARCHAR(255) PRIMARY KEY,
      game_id VARCHAR(6) REFERENCES game(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS event (
      id SERIAL PRIMARY KEY,
      game_id VARCHAR(6) REFERENCES game(id) ON DELETE CASCADE,
      player_id VARCHAR(255) REFERENCES player(id) ON DELETE CASCADE,
      event_type VARCHAR(50) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;
}

// Create events table

// Initialize database tables
initDatabase().catch(console.error);

export { sql };
