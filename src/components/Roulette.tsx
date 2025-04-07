"use client";

import { useMemo, useState } from "react";
import { easeOut, motion, ResolvedValues } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Player } from "@/types/game";
import { PlayerAvatar } from "./PlayerAvatar";

type RouletteProps = {
  names: Player[];
  winner: Player;
  theme?: "light" | "dark";
};

const Roulette = ({ names, winner, theme = "light" }: RouletteProps) => {
  const [showWinner, setShowWinner] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  // Calculate the angle for each card
  const stepAngle = 360 / names.length;
  // Calculate the winner's position
  const winnerIndex = names.findIndex((player) => player.id === winner.id);

  // Animation parameters
  const spinDuration = useMemo(() => 5 + Math.floor(5 * Math.random()), []);
  const spinRevolutions = useMemo(() => 3 + Math.floor(3 * Math.random()), []);
  const totalTicks = spinRevolutions * names.length + winnerIndex;

  // Calculate the final rotation to have the winner at the front (0 degrees)
  // We want to rotate counterclockwise by the winner's angle
  // Add full revolutions and then subtract the winner's angle
  const finalRotation = -(totalTicks * stepAngle);

  // Calculate appropriate carousel radius based on number of items
  const radius = Math.max(300, names.length * 40); // Minimum 300px, or more for many items

  const handleAnimationUpdate = (latest: ResolvedValues) => {
    const nextStep =
      typeof latest.rotateY === "string"
        ? parseInt(latest.rotateY)
        : latest.rotateY;
    if (stepIndex * -stepAngle >= nextStep) {
      const audioNode = document.getElementById(
        "audioClip",
      ) as HTMLMediaElement;
      (audioNode.cloneNode() as HTMLMediaElement).play();
      setStepIndex((i) => i + 1);
    }
  };

  const textColor = theme === "dark" ? "text-white" : "text-emerald-800";

  return (
    <div className="relative flex min-h-[600px] flex-col items-center justify-center py-8">
      <audio id="audioClip" src="/tick.mp3" />
      <motion.h1
        className={`mb-8 text-center font-display text-3xl font-bold ${showWinner ? textColor : "text-transparent"}`}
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
              onUpdate={handleAnimationUpdate}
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
                      className={`size-full transition-all duration-200 ${
                        winnerIndex === index && showWinner
                          ? `border-2 ${
                              theme === "dark"
                                ? "border-emerald-400 bg-emerald-900 shadow-xl"
                                : "border-emerald-500 bg-emerald-50 shadow-xl"
                            }`
                          : theme === "dark"
                            ? "bg-gray-800 shadow-lg hover:shadow-xl"
                            : "bg-white shadow-lg hover:shadow-xl"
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
                          <p
                            className={`break-words text-center font-body text-xl font-medium ${
                              theme === "dark"
                                ? "text-white"
                                : "text-emerald-900"
                            }`}
                          >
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
