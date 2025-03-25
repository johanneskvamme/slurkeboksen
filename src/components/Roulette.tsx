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
  const spinDuration = Math.random() * 5 + 5; // 8-13 seconds
  const spinRevolutions = Math.floor(Math.random() * 5) + 5; // 5-10 full rotations
  const initialRotation = 0;

  // Calculate the final rotation to have the winner at the front (0 degrees)
  // We want to rotate counterclockwise by the winner's angle
  // Add full revolutions and then subtract the winner's angle
  const finalRotation = -(spinRevolutions * 360 + winnerIndex * stepAngle);

  // Calculate appropriate carousel radius based on number of items
  const radius = Math.max(300, names.length * 40); // Minimum 300px, or more for many items
  console.log({ names });

  return (
    <div className="flex flex-col items-center justify-center min-h-[600px] relative py-8">
      {showWinner && (
        <motion.h1
          className="text-center text-2xl font-bold mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {winner} is the winner!
        </motion.h1>
      )}

      <div className="w-full max-w-[1000px] h-[500px] relative">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full h-full" style={{ perspective: "2000px" }}>
            <motion.div
              exit={{ rotateY: finalRotation }}
              className="w-full h-full relative"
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
                      className={`w-full h-full ${
                        winnerIndex === index && showWinner
                          ? "bg-green-100 border-green-500 border-2"
                          : ""
                      }`}
                    >
                      <CardContent className="flex items-center justify-center h-full p-6">
                        {player.image_url ? (
                          <PlayerAvatar
                            imageUrl={player.image_url}
                            playerName={player.name}
                            size="xxl"
                          />
                        ) : (
                          <p className="text-xl font-medium text-center break-words">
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
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-20 bg-gradient-to-b from-transparent via-black/10 to-transparent rounded-full"></div>
      </div>
    </div>
  );
};

export default Roulette;
