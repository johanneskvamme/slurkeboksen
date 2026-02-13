import { FC } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { purchasePowerUp } from "@/app/actions/power_ups";

interface PowerUp {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: string;
}

const POWER_UPS: PowerUp[] = [
  {
    id: "insta-spin",
    name: "Insta-spin",
    description: "Trigger a roulette draw immediately",
    cost: 3,
    icon: "🎰",
  },
  {
    id: "splash",
    name: "Splash",
    description: "When you're selected, the players next to you also drink",
    cost: 5,
    icon: "💦",
  },
];

interface PowerUpsProps {
  gameCode: string;
  playerId: string;
  slurpcoins: number;
}

export const PowerUps: FC<PowerUpsProps> = ({
  gameCode,
  playerId,
  slurpcoins,
}) => {
  const router = useRouter();

  const handlePurchase = async (powerUp: PowerUp) => {
    if (slurpcoins < powerUp.cost) {
      alert("Not enough slurpcoins!");
      return;
    }

    const result = await purchasePowerUp(
      gameCode,
      playerId,
      powerUp.id,
      powerUp.cost,
    );

    if (!result.success) {
      alert(result.error);
      return;
    }

    router.refresh();
  };

  return (
    <div className="space-y-4">
      {POWER_UPS.map((powerUp) => (
        <Card key={powerUp.id} className="border-primary/10 bg-white/95 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{powerUp.icon}</span>
                <div>
                  <h3 className="font-display text-lg font-bold text-primary">
                    {powerUp.name}
                  </h3>
                  <p className="text-sm text-primary/80">
                    {powerUp.description}
                  </p>
                </div>
              </div>
              <Button
                onClick={() => handlePurchase(powerUp)}
                disabled={slurpcoins < powerUp.cost}
                className={`flex items-center gap-1 ${
                  slurpcoins >= powerUp.cost
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {powerUp.cost}
                <Image
                  src="/slurpcoin.png"
                  alt="Slurpcoin"
                  width={16}
                  height={16}
                  className="inline-block"
                />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
