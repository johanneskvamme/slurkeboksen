import Roulette from "../../components/Roulette";

const RoulettePage = () => {
  const names = Array.from({ length: 20 }, (_, i) => `Name ${i + 1}`);
  return (
    <Roulette
      randomNumber1={Math.random()}
      randomNumber2={Math.floor(Math.random() * 10) + 1}
      randomNumber3={Math.floor(Math.random() * 10)}
      randomNumber4={Math.floor(Math.random() * 10)}
      animationSeconds={Math.floor(Math.random() * 10) + 10}
      names={names}
      winner="Name 10"
    />
  );
};

export default RoulettePage;
