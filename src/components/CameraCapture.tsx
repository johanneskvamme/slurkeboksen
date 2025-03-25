"use client";

import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Camera, RefreshCw, CheckCircle, Move } from "lucide-react";

interface CameraCaptureProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

export function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cropCanvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [cropSize, setCropSize] = useState(0);
  const [originalSize, setOriginalSize] = useState({ width: 0, height: 0 });

  // Initialize camera
  useEffect(() => {
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setCameraError("Could not access camera. Please check permissions.");
      }
    }

    startCamera();

    // Cleanup function
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Initialize crop position and size when photo is taken
  useEffect(() => {
    if (photo && originalSize.width > 0) {
      const smallerDimension = Math.min(
        originalSize.width,
        originalSize.height,
      );
      const newCropSize = smallerDimension * 0.8; // 80% of the smaller dimension

      setCropSize(newCropSize);
      setCropPosition({
        x: (originalSize.width - newCropSize) / 2,
        y: (originalSize.height - newCropSize) / 2,
      });
    }
  }, [photo, originalSize]);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      setOriginalSize({ width: video.videoWidth, height: video.videoHeight });

      // Draw the video frame to the canvas
      const context = canvas.getContext("2d");
      if (context) {
        // Flip horizontally for selfie view
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Get the image as base64 string
        const photoData = canvas.toDataURL("image/jpeg", 0.9);
        setPhoto(photoData);
      }
    }
  };

  const retakePhoto = () => {
    setPhoto(null);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!photo) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (originalSize.width / rect.width);
    const y = (e.clientY - rect.top) * (originalSize.height / rect.height);

    // Check if click is within the circle
    const centerX = cropPosition.x + cropSize / 2;
    const centerY = cropPosition.y + cropSize / 2;
    const distance = Math.sqrt(
      Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2),
    );

    if (distance <= cropSize / 2) {
      setIsDragging(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !photo) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (originalSize.width / rect.width);
    const y = (e.clientY - rect.top) * (originalSize.height / rect.height);

    // Limit movement to keep circle within bounds
    const newX = Math.max(
      0,
      Math.min(originalSize.width - cropSize, x - cropSize / 2),
    );
    const newY = Math.max(
      0,
      Math.min(originalSize.height - cropSize, y - cropSize / 2),
    );

    setCropPosition({ x: newX, y: newY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const finalizeImage = () => {
    if (!photo || !cropCanvasRef.current) return;

    // Create a new canvas for the circular crop
    const cropCanvas = cropCanvasRef.current;
    cropCanvas.width = cropSize;
    cropCanvas.height = cropSize;
    const ctx = cropCanvas.getContext("2d");

    if (!ctx) return;

    // Load the original photo to get the cropped part
    const img = new Image();
    img.onload = () => {
      // Draw circular crop
      ctx.beginPath();
      ctx.arc(cropSize / 2, cropSize / 2, cropSize / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      // Draw the selected portion of the image
      ctx.drawImage(
        img,
        cropPosition.x,
        cropPosition.y,
        cropSize,
        cropSize,
        0,
        0,
        cropSize,
        cropSize,
      );

      // Get the circular cropped image as base64
      const croppedImageData = cropCanvas.toDataURL("image/jpeg", 0.9);
      onCapture(croppedImageData);
    };
    img.src = photo;
  };

  if (cameraError) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded">
        <p>{cameraError}</p>
        <Button variant="outline" className="mt-2" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-4 rounded-lg border p-4 bg-muted/20">
      <div className="relative w-full max-w-md rounded-lg overflow-hidden aspect-video bg-black">
        {!photo ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover transform scale-x-[-1]"
          />
        ) : (
          <div
            className="relative w-full h-full"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <img
              src={photo}
              alt="Captured"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute border-2 border-white rounded-full overflow-hidden cursor-move"
              style={{
                left: `${(cropPosition.x / originalSize.width) * 100}%`,
                top: `${(cropPosition.y / originalSize.height) * 100}%`,
                width: `${(cropSize / originalSize.width) * 100}%`,
                height: `${(cropSize / originalSize.height) * 100}%`,
              }}
            >
              <div className="absolute inset-0 bg-white bg-opacity-30 flex items-center justify-center">
                <Move className="text-white drop-shadow-lg" />
              </div>
            </div>
            <p className="absolute bottom-2 left-0 right-0 text-center text-white text-sm bg-black bg-opacity-50 py-1">
              Drag to position the circle where you want to crop
            </p>
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
        <canvas ref={cropCanvasRef} className="hidden" />
      </div>

      <div className="flex gap-2 justify-center">
        {!photo ? (
          <>
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button onClick={takePhoto} className="flex items-center gap-2">
              <Camera size={16} />
              Take Photo
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              onClick={retakePhoto}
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
