"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Player } from "@/types/game";
import { PlayerAvatar } from "./PlayerAvatar";

type RouletteProps = {
  names: Player[];
  winner: string;
};

const Roulette = ({ names, winner }: RouletteProps) => {
  const [showWinner, setShowWinner] = useState(false);

  // Calculate the angle for each card
  const stepAngle = 360 / names.length;
  // Calculate the winner's position
  const winnerIndex = names.findIndex((player) => player.id === winner);

  // Animation parameters
  const spinRevolutions = Math.floor(Math.random() * 5) + 1; // 5-10 full rotations
  const spinDuration = Math.random() * 5 + 5; // 8-13 seconds
  const initialRotation = 0;

  // Calculate the final rotation to have the winner at the front (0 degrees)
  // We want to rotate counterclockwise by the winner's angle
  // Add full revolutions and then subtract the winner's angle
  const finalRotation = -(spinRevolutions * 360 + winnerIndex * stepAngle);

  // Calculate appropriate carousel radius based on number of items
  const radius = Math.max(300, names.length * 40); // Minimum 300px, or more for many items
  console.log({ names });

  return (
    <div className="relative flex min-h-[600px] flex-col items-center justify-center py-8">
      {showWinner && (
        <motion.h1
          className="mb-8 text-center text-2xl font-bold"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {winner} is the winner!
        </motion.h1>
      )}

      <div className="relative h-[500px] w-full max-w-[1000px]">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="size-full" style={{ perspective: "2000px" }}>
            <motion.div
              exit={{ rotateY: finalRotation }}
              className="relative size-full"
              style={{
                transformStyle: "preserve-3d",
                transformOrigin: "center center",
              }}
              initial={!showWinner ? { rotateY: initialRotation } : {}}
              animate={!showWinner ? { rotateY: finalRotation } : {}}
              transition={
                !showWinner
                  ? {
                      duration: spinDuration,
                      ease: "easeOut",
                      times: [0],
                    }
                  : undefined
              }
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

        {/* Indicator for the front position */}
        <div className="absolute left-1/2 top-1/2 h-20 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-b from-transparent via-black/10 to-transparent"></div>
      </div>
    </div>
  );
};

export default Roulette;
