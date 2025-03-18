"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import "./roulette.css";

type RouletteProps = {
  names: string[];
  winner: string;
  animationSeconds: number;
  randomNumber1: number;
  randomNumber2: number;
  randomNumber3: number;
  randomNumber4: number;
};

const Roulette = ({
  names,
  winner,
  animationSeconds,
  randomNumber1,
  randomNumber2,
  randomNumber3,
  randomNumber4,
}: RouletteProps) => {
  const steps = 360 / names.length;
  const width = Math.floor(3000 / names.length);
  const winnerDegrees = names.indexOf(winner) * -steps;
  const [animationEnded, setAnimationEnded] = useState(false);

  console.log({
    randomNumber1,
    randomNumber2,
    randomNumber3,
    randomNumber4,
    animationSeconds,
  });

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--winner-degrees",
      `${winnerDegrees}deg`
    );
  }, [winner, winnerDegrees]);

  return (
    <div>
      {animationEnded && (
        <h1 className="text-center text-2xl font-bold">
          {winner} is the winner!
        </h1>
      )}
      <div
        style={{
          perspective: "2000px",
          width: `${width}px`,
        }}
        className={`relative mx-auto mt-[100px]`}
      >
        <div
          style={{
            transformStyle: "preserve-3d",
            animation: `rotate360 ${animationSeconds}s cubic-bezier(${randomNumber1}, ${randomNumber2}, 0.5, ${randomNumber4}), stopAtWinner ${
              animationSeconds / 2
            }s ${animationSeconds % 2 === 0 ? "forwards" : "backwards"}`,
          }}
          className="absolute w-full h-full"
          onAnimationEnd={(e) => {
            if (e.animationName === "stopAtWinner") {
              setAnimationEnded(true);
            }
          }}
        >
          {names.map((name, index) => (
            <div
              className="absolute h-[200px] top-[20px] left-[10px] right-[10px] roulette-card-container"
              style={{
                transform: `rotateY(${steps * index}deg) translateZ(450px)`,
              }}
              key={index}
            >
              <Card className="roulette-card h-full w-full">
                <CardContent className="flex items-center justify-center h-full">
                  <p className="text-xl font-medium">{name}</p>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default Roulette;
