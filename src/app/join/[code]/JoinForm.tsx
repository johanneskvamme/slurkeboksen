"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { joinGame } from "@/app/actions/game";
import { useRouter } from "next/navigation";

interface JoinFormProps {
  gameCode: string;
}

export default function JoinForm({ gameCode }: JoinFormProps) {
  const [name, setName] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (name.trim()) {
      await joinGame(gameCode, name);
      router.push(`/game/${gameCode}/player`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Your Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
          required
        />
      </div>
      <Button type="submit" className="w-full">
        Join Game
      </Button>
    </form>
  );
}
