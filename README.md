# Slurkeboksen deploy


A real-time interactive drinking game application built with Next.js, Supabase, and TypeScript.

## 🎮 What is Slurkeboksen?

Slurkeboksen is a modern, interactive drinking game platform designed for social gatherings. The name is a playful nod to a "sip box" in Danish. Players join a game session via a shared code or QR code, take photos for their avatars, and participate in a randomized roulette that selects players at varying intervals.

The game is designed to run on any device, with Chromecast support for displaying the game on a TV or larger screen.

## ✨ Features

- **Real-time Game Sessions**: Create and join game sessions using unique codes
- **Player Management**: Add players with custom names and profile photos
- **Photo Capture**: Take profile photos directly from your device with circular cropping
- **Real-time Roulette**: Interactive 3D roulette wheel that selects players at random intervals
- **Customizable Timing**: Adjust the minimum and maximum time between selections
- **Chromecast Support**: Cast the game to a TV or larger display
- **Mobile-Friendly**: Responsive design that works on any device
- **QR Code Sharing**: Easily share game sessions via QR code
- **Game State Synchronization**: All players see the same game state in real-time

## 🛠️ Tech Stack

- **Frontend**: React, Next.js 15, TypeScript, Tailwind CSS
- **State Management**: React Context, useState hooks
- **Animation**: Framer Motion
- **Database & Auth**: Supabase
- **Realtime Updates**: Supabase Realtime
- **Deployment**: Vercel (recommended)
- **Storage**: Supabase Storage for player images
- **External Devices**: Chromecast API integration

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- A Supabase account and project
- (Optional) A Google Cast Developer account for Chromecast development

### Setup

1. Clone the repository:

```bash
git clone https://github.com/yourusername/slurkeboksen.git
cd slurkeboksen
```

2. Install dependencies:

```bash
npm install
# or
yarn
```

3. Set up your environment variables:

Create a `.env.local` file with the following variables:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_VAPID_PUBLIC_KEY=BFLH8QjFq-PDybCKeCSquGu5VnsSs_V8JqyNYBy3cE-cVIPUo1cWq9YM2PAHs9ABXpxe1NYYzz1eO-qOFE_C4eU
VAPID_PRIVATE_KEY=your_private_vapid_key
```

Only the public VAPID key should be committed. Keep `VAPID_PRIVATE_KEY` in your deployment/runtime secrets.

4. Run the development server:

```bash
npm run dev
# or
yarn dev
```

5. Open [http://localhost:3000](http://localhost:3000) to see the application.

### Database Setup

The application requires a Supabase database with the following tables:

- `game` - Stores game sessions
- `player` - Stores player information
- `event` - Stores game events
- `scheduled_events` - Stores scheduled events for random selections

## 🎲 How to Play

1. **Create a Game**:

   - Visit the homepage and set the minimum and maximum time intervals
   - Click "Create Game" to generate a unique game code

2. **Join a Game**:

   - Players can join using the game code or by scanning the QR code
   - Each player provides their name to join

3. **Customize Player Profiles**:

   - Take profile photos using the device camera
   - The photo capture includes a circular crop feature for perfect avatars

4. **Start the Game**:

   - When everyone has joined, click "Start Game"
   - The game will randomly select players at intervals between the min and max time

5. **Cast to TV (Optional)**:
   - Use the Chromecast button to display the game on a larger screen
   - The TV will show the current game status and roulette animations

## 🔄 Game Flow

1. **Lobby Phase**:

   - Players join and customize their profiles
   - Game settings can be adjusted

2. **Active Game Phase**:
   - Random intervals between selections (based on min/max settings)
   - 3D roulette animation when selecting a player
   - Selected player is highlighted

## 🧩 Project Structure

- `src/app/` - Next.js app router pages and layouts
- `src/app/actions/` - Server actions for data operations
- `src/app/game/` - Game-related pages and components
- `src/app/chromecast/` - Chromecast receiver integration
- `src/components/` - Reusable UI components
- `src/types/` - TypeScript type definitions
- `src/lib/` - Utility functions and libraries

## 🔧 Development

### Adding Features

1. Create a feature branch
2. Implement your feature
3. Submit a pull request

### Code Style

- Use TypeScript for type safety
- Follow the functional React pattern
- Use server actions for database operations
- Keep components small and focused

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📣 Libraries

- [Next.js](https://nextjs.org/)
- [Supabase](https://supabase.io/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [shadcn/ui](https://ui.shadcn.com/) - UI components
