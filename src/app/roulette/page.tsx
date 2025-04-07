import Roulette from "../../components/Roulette";

const RoulettePage = () => {
  const names = Array.from({ length: 20 }, (_, i) => ({
    id: `player-${i + 1}`,
    name: `Name ${i + 1}`,
    image_url: null,
  }));
  return <Roulette names={names} winner={names[7]} />;
};

export default RoulettePage;
