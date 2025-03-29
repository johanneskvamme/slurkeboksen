"use client";

import { useState } from "react";
import { uploadPlayerImage } from "@/app/actions/image";
import { Player } from "@/types/game";

interface UsePlayerImageUploadProps {
  gameId: string;
  playerId: string;
  onSuccess?: (newImageUrl: string) => void;
}

export function usePlayerImageUpload({
  gameId,
  playerId,
  onSuccess,
}: UsePlayerImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);

  const handleImageUpload = async (base64Image: string) => {
    setIsUploading(true);
    try {
      const newImageUrl = await uploadPlayerImage(
        gameId,
        playerId,
        base64Image
      );
      if (newImageUrl && onSuccess) {
        onSuccess(newImageUrl);
      }
      return newImageUrl;
    } catch (error) {
      console.error("Error uploading image:", error);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return {
    handleImageUpload,
    isUploading,
  };
}
