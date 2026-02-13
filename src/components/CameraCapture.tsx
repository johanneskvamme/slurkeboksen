"use client";

import React, { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Camera, RefreshCw, CheckCircle } from "lucide-react";
import { useCamera } from "@/hooks/useCamera";

interface CameraCaptureProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

// Define types for the crop area
interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const camera = useCamera();
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const onCropComplete = useCallback(
    (croppedArea: Area, croppedAreaPixelsData: Area) => {
      setCroppedAreaPixels(croppedAreaPixelsData);
    },
    [],
  );

  const finalizeImage = useCallback(async () => {
    if (!camera.photoData || !croppedAreaPixels) return;

    try {
      // Create an image element from the photo data
      const image = new Image();
      image.src = camera.photoData;
      await new Promise((resolve) => {
        image.onload = resolve;
      });

      // Create a canvas to draw the cropped image
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        console.error("Could not get canvas context");
        return;
      }

      // Set canvas dimensions to the cropped size
      canvas.width = croppedAreaPixels.width;
      canvas.height = croppedAreaPixels.height;

      // Draw the image with the cropped area
      ctx.drawImage(
        image,
        croppedAreaPixels.x,
        croppedAreaPixels.y,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
        0,
        0,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
      );

      // Get the cropped image as a data URL
      const croppedImageData = canvas.toDataURL("image/jpeg", 0.95);

      // Stop camera tracks and pass the cropped image to the parent
      camera.stopAllCameraTracks();
      onCapture(croppedImageData);
    } catch (e) {
      console.error("Error creating cropped image:", e);
    }
  }, [camera, croppedAreaPixels, onCapture]);

  if (camera.cameraError) {
    return (
      <div className="rounded border border-accent/30 bg-accent/10 p-4 text-accent">
        <p>{camera.cameraError}</p>
        <Button variant="outline" className="mt-2" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-4 rounded-lg border bg-muted/20 p-4">
      <div className="relative aspect-video w-full max-w-md overflow-hidden rounded-lg bg-black">
        {!camera.photoData ? (
          <video
            ref={camera.videoRef}
            autoPlay
            playsInline
            muted
            className="size-full -scale-x-100 object-cover"
          />
        ) : (
          <div className="relative size-full">
            <Cropper
              image={camera.photoData}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
              objectFit="cover"
            />
            <div className="absolute bottom-2 z-10 flex size-0 flex-col items-center gap-2 px-4">
              <div className="flex w-full max-w-xs items-center rounded-full bg-black/70 px-3 py-2">
                <Slider
                  value={[zoom]}
                  min={1}
                  max={3}
                  step={0.1}
                  onValueChange={(values) => setZoom(values[0])}
                  className="flex-1"
                />
                <span className="ml-2 w-8 text-center text-xs text-white">
                  {zoom.toFixed(1)}x
                </span>
              </div>
            </div>
          </div>
        )}
        <canvas ref={camera.canvasRef} className="hidden" />
      </div>

      <div className="flex justify-center gap-2">
        {!camera.photoData ? (
          <>
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button
              onClick={camera.takePhoto}
              className="flex items-center gap-2"
            >
              <Camera size={16} />
              Take Photo
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={camera.resetCamera}
              className="flex items-center gap-2"
            >
              <RefreshCw size={16} />
              Retake
            </Button>
            <Button onClick={finalizeImage} className="flex items-center gap-2">
              <CheckCircle size={16} />
              Use Cropped Photo
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
