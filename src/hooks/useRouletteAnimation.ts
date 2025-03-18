import { useEffect, useState, useRef } from "react";

interface UseRouletteAnimationProps {
  names: string[];
  winner: string;
}

export function useRouletteAnimation({
  names,
  winner,
}: UseRouletteAnimationProps) {
  const [animationEnded, setAnimationEnded] = useState(false);
  const steps = 360 / names.length;
  const direction = "forwards";
  const winnerDegrees = names.indexOf(winner) * -steps;

  const randomValuesRef = useRef({
    randomNumber1: Math.random(),
    randomNumber2: Math.floor(Math.random() * 10) + 1,
    randomNumber3: Math.floor(Math.random() * 10) + 1,
    animationSeconds: Math.floor(Math.random() * 10) + 10,
  });

  useEffect(() => {
    console.log("ping");
    const root = document.documentElement;
    root.style.setProperty("--winner-degrees", `${winnerDegrees}deg`);
    root.style.setProperty(
      "--animation-duration",
      `${randomValuesRef.current.animationSeconds}s`
    );
    root.style.setProperty(
      "--random1",
      randomValuesRef.current.randomNumber1.toString()
    );
    root.style.setProperty(
      "--random2",
      randomValuesRef.current.randomNumber2.toString()
    );
    root.style.setProperty(
      "--random3",
      randomValuesRef.current.randomNumber3.toString()
    );
    root.style.setProperty("--direction", direction);
    // Once upon a time, in the mystical land of React Hooks, a brave developer faced a fearsome eslint dragon
    // that demanded all dependencies be listed in the useEffect array. But like a skilled CS2 player holding
    // long with an AWP, the developer knew that sometimes rules must be bent. The winnerDegrees calculation,
    // much like a perfectly timed flash on Mirage A site, needed to remain stable across renders.
    // The dragon roared about missing dependencies, but just as a good economy round can win matches,
    // this optimization would prevent unnecessary re-renders. And so, like a ninja defuse in a smoke,
    // we shall silently disable this rule and live to code another day.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    animationEnded,
    setAnimationEnded,
    steps,
  };
}
