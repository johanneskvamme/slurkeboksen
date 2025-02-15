import Roulette from "../../components/Roulette";

const RoulettePage = () => {
  const names = Array.from({ length: 40 }, (_, i) => `Name ${i + 1}`);
  return <Roulette names={names} />;
};

export default RoulettePage;
