"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { joinGame } from "@/app/actions/game";
import { useRouter } from "next/navigation";
import { CameraCapture } from "@/components/CameraCapture";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { Camera } from "lucide-react";
import { uploadPlayerImage } from "@/app/actions/image";

interface JoinFormProps {
  gameCode: string;
}

export default function JoinForm({ gameCode }: JoinFormProps) {
  const [name, setName] = useState("");
  const [showCamera, setShowCamera] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    if (name.trim()) {
      const playerId = await joinGame(gameCode, name);
      localStorage.setItem("currentUserId", playerId);

      // If there's a captured image, upload it
      if (imageUrl) {
        await uploadPlayerImage(gameCode, playerId, imageUrl);
      }
      router.push(`/game/${gameCode}/player`);
    }
    setIsLoading(false);
  };

  const handleCaptureImage = async (base64Image: string) => {
    setUploadingImage(true);
    try {
      setImageUrl(base64Image);
      setShowCamera(false);
    } catch (error) {
      console.error("Error handling captured image:", error);
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <div className="space-y-6">
      {showCamera ? (
        <div className="my-8">
          <h3 className="mb-4 text-lg font-medium">Take a Photo</h3>
          <CameraCapture
            onCapture={handleCaptureImage}
            onCancel={() => setShowCamera(false)}
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="playerName">Your Name</Label>
            <Input
              id="playerName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
              className="border-emerald-900 bg-white font-body text-emerald-900 placeholder:text-emerald-900 focus:border-emerald-900 focus:ring-emerald-900"
            />
          </div>

          <div className="flex flex-col items-center gap-4">
            <PlayerAvatar imageUrl={imageUrl} playerName={name} size="lg" />
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCamera(true)}
              loading={uploadingImage}
              disabled={uploadingImage}
            >
              <Camera className="mr-2 size-4" />
              {imageUrl ? "Retake Photo" : "Take Photo"}
            </Button>
          </div>

          <Button
            type="submit"
            className="w-full"
            loading={isLoading}
            disabled={isLoading}
          >
            Join Game
          </Button>
        </form>
      )}
    </div>
  );
}
