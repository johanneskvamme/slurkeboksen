"use client";

import { useEffect, useState } from "react";
import { easeOut, motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Player } from "@/types/game";
import { PlayerAvatar } from "./PlayerAvatar";

type RouletteProps = {
  names: Player[];
  winner: Player;
};

const Roulette = ({ names, winner }: RouletteProps) => {
  const [showWinner, setShowWinner] = useState(false);
  const [audioInitialized, setAudioInitialized] = useState(false);

  // Calculate the angle for each card
  const stepAngle = 360 / names.length;
  // Calculate the winner's position
  const winnerIndex = names.findIndex((player) => player.id === winner.id);

  // Animation parameters
  const spinRevolutions = 1; // 1-5 full rotations
  const spinDuration = 5; // 5-10 seconds

  const totalTicks = spinRevolutions * names.length + winnerIndex;

  // Calculate the final rotation to have the winner at the front (0 degrees)
  // We want to rotate counterclockwise by the winner's angle
  // Add full revolutions and then subtract the winner's angle
  const finalRotation = -(totalTicks * stepAngle);

  // Calculate appropriate carousel radius based on number of items
  const radius = Math.max(300, names.length * 40); // Minimum 300px, or more for many items

  useEffect(() => {
    (async () => {
      const auau = document.getElementById("a1") as HTMLMediaElement;

      if (auau && !audioInitialized) {
        const context = new AudioContext();

        function beep(
          duration: number,
          frequency: number,
          volume: number,
          type: OscillatorType,
          startTime: number,
        ) {
          const oscillator = context.createOscillator();
          const gainNode = context.createGain();

          oscillator.connect(gainNode);
          gainNode.connect(context.destination);

          if (volume) {
            gainNode.gain.value = volume;
          }
          if (frequency) {
            oscillator.frequency.value = frequency;
          }
          if (type) {
            oscillator.type = type;
          }

          oscillator.start(context.currentTime + startTime);
          oscillator.stop(
            context.currentTime + startTime + (duration || 500) / 1000,
          );
        }
        const audioBuffer = await fetch(auau.src)
          .then((r) => r.arrayBuffer())
          .then((buffer) => context.decodeAudioData(buffer));

        for (let i = 0; i <= totalTicks; i++) {
          const portion = i === 0 ? 0 : i === totalTicks ? 1 : i / totalTicks;
          const easeProgress = easeOut(portion);
          const time = spinDuration - easeProgress * spinDuration;

          console.log({
            i,
            portion,
            easeProgress,
            linearTime: portion * spinDuration,
            time,
            totalTicks,
          });
          const sourceNode = context.createBufferSource();
          sourceNode.buffer = audioBuffer;
          sourceNode.connect(context.destination);
          //sourceNode.start(context.currentTime + time);
          beep(50, 800, 0.5, "sine", time);
        }
        setAudioInitialized(true);
      }
    })();
  }, [audioInitialized, finalRotation, totalTicks]);

  return (
    <div className="relative flex min-h-[600px] flex-col items-center justify-center py-8">
      <audio id="a1" src="/test.mp3" />
      <motion.h1
        className={`mb-8 text-center text-2xl font-bold ${showWinner ? "" : "text-transparent"}`}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {winner.name} is the winner!
      </motion.h1>

      <div className="relative h-[500px] w-full max-w-[1000px]">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="size-full" style={{ perspective: "2000px" }}>
            <motion.div
              className="relative size-full"
              style={{
                transformStyle: "preserve-3d",
                transformOrigin: "center center",
              }}
              animate={{
                rotateY: finalRotation,
                transition: {
                  duration: spinDuration,
                  ease: easeOut,
                },
              }}
              onAnimationComplete={() => {
                setShowWinner(true);
              }}
            >
              {names.map((player, index) => {
                // Calculate angle for this card
                const angle = index * stepAngle;

                return (
                  <motion.div
                    key={index}
                    className="absolute origin-center"
                    style={{
                      transformStyle: "preserve-3d",
                      left: "50%",
                      top: "50%",
                      marginLeft: "-125px", // Half of card width
                      marginTop: "-100px", // Half of card height
                      transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                      width: "250px",
                      height: "200px",
                    }}
                  >
                    <Card
                      className={`size-full ${
                        winnerIndex === index && showWinner
                          ? "border-2 border-green-500 bg-green-100"
                          : ""
                      }`}
                    >
                      <CardContent className="flex h-full items-center justify-center p-6">
                        {player.image_url ? (
                          <PlayerAvatar
                            imageUrl={player.image_url}
                            playerName={player.name}
                            size="xxl"
                          />
                        ) : (
                          <p className="break-words text-center text-xl font-medium">
                            {player.name}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Roulette;
