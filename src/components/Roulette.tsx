"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useRouletteAnimation } from "@/hooks/useRouletteAnimation";
import "./roulette.css";

type RouletteProps = {
  names: string[];
  winner: string;
};

const Roulette = ({ names, winner }: RouletteProps) => {
  const width = Math.max(Math.floor(3000 / names.length), 100);
  const { animationEnded, setAnimationEnded, steps } = useRouletteAnimation({
    names,
    winner,
  });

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
          className="absolute w-full h-full roulette-animation"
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
