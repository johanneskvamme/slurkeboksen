"use client";

import { useEffect } from "react";

type RouletteProps = {
  names: string[];
  winner: string;
};

const Roulette = ({ names, winner }: RouletteProps) => {
  const steps = 360 / names.length;
  const width = Math.floor(3000 / names.length);
  const winnerDegrees = names.indexOf(winner) * -steps;

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--winner-degrees",
      `${winnerDegrees}deg`
    );
  }, [winner, winnerDegrees]);

  return (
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
          animation: "rotate360 5s linear, stopAtWinner 5s 5s forwards",
        }}
        className="absolute w-full h-full"
      >
        {names.map((name, index) => (
          <div
            className="absolute h-[200px] top-[20px] left-[10px] right-[10px] bg-cover flex items-center justify-center bg-black/50"
            style={{
              transform: `rotateY(${steps * index}deg) translateZ(450px)`,
            }}
            key={index}
          >
            {name}
          </div>
        ))}
      </div>
    </div>
  );
};
export default Roulette;
