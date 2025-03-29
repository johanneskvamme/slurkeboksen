"use client";

import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Camera,
  RefreshCw,
  CheckCircle,
  Move,
  ZoomIn,
  ZoomOut,
  Maximize,
} from "lucide-react";
import styles from "./CameraCapture.module.css";

interface CameraCaptureProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

export function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cropCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isImageDragging, setIsImageDragging] = useState(false);
  const [cropSize, setCropSize] = useState(0);
  const [originalSize, setOriginalSize] = useState({ width: 0, height: 0 });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [imagePosition, setImagePosition] = useState({ x: 0, y: 0 });
  const imageRef = useRef<HTMLImageElement | null>(null);
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  // Init camera - må være useEffect fordi det er async med cleanup
  useEffect(() => {
    async function startCamera() {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          track.stop();
        });
      }

      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        // Keep a reference to the stream for cleanup
        streamRef.current = mediaStream;

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setCameraError("Could not access camera. Please check permissions.");
      }
    }

    startCamera();

    // Cleanup function that uses the ref instead of state
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [streamRef]);

  const initializeCrop = (width: number, height: number) => {
    const smallerDimension = Math.min(width, height);
    const newCropSize = smallerDimension * 0.8;
    setCropSize(newCropSize);
    setCropPosition({
      x: (width - newCropSize) / 2,
      y: (height - newCropSize) / 2,
    });
    setZoomLevel(1);
    setImagePosition({ x: 0, y: 0 });
  };

  const preloadImage = (photoUrl: string) => {
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
    };
    img.src = photoUrl;
    return photoUrl;
  };

  const updateCropPositionForZoom = () => {
    if (!photo || originalSize.width === 0 || cropSize === 0) return;

    const centerX = cropPosition.x + cropSize / 2;
    const centerY = cropPosition.y + cropSize / 2;

    setCropPosition({
      x: Math.max(
        0,
        Math.min(originalSize.width - cropSize, centerX - cropSize / 2),
      ),
      y: Math.max(
        0,
        Math.min(originalSize.height - cropSize, centerY - cropSize / 2),
      ),
    });
  };

  // Calculate maximum pan limits based on zoom level
  const getPanLimits = () => {
    if (!originalSize.width || !originalSize.height)
      return { maxX: 0, maxY: 0 };

    // Calculate how much the image extends beyond its container when zoomed
    const overflowX = (originalSize.width * (zoomLevel - 1)) / 2;
    const overflowY = (originalSize.height * (zoomLevel - 1)) / 2;

    return { maxX: overflowX, maxY: overflowY };
  };

  // Constrain image position within valid pan limits
  const constrainImagePosition = (x: number, y: number) => {
    const { maxX, maxY } = getPanLimits();

    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const newSize = { width: video.videoWidth, height: video.videoHeight };
      setOriginalSize(newSize);

      const context = canvas.getContext("2d");
      if (context) {
        // Flip horizontally for selfie view
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        const photoData = canvas.toDataURL("image/jpeg", 0.9);

        initializeCrop(newSize.width, newSize.height);
        setPhoto(preloadImage(photoData));

        // Make sure we stop all camera tracks
        stopAllCameraTracks();
      }
    }
  };

  const retakePhoto = () => {
    setPhoto(null);
    setZoomLevel(1);
    setImagePosition({ x: 0, y: 0 });
    imageRef.current = null;

    // Restart the camera since we stopped it when taking the photo
    async function restartCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        // Update the stream reference
        streamRef.current = mediaStream;

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch((err) => {
            console.error("Error playing video:", err);
            setCameraError("Could not restart camera. Please try again.");
          });
        }
      } catch (err) {
        console.error("Error restarting camera:", err);
        setCameraError("Could not restart camera. Please check permissions.");
      }
    }

    // Restart the camera
    restartCamera();
  };

  // Handle dragging the crop circle
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!photo) return;

    // Prevent default browser behavior (like image dragging)
    e.preventDefault();

    // Get the clicked element and check its data attribute
    const target = e.target as HTMLElement;
    const dragArea = target
      .closest("[data-draggable-area]")
      ?.getAttribute("data-draggable-area");

    if (dragArea === "crop") {
      // Start dragging the crop circle
      setIsDragging(true);
      // Add a class to the body to change cursor globally
      document.body.classList.add(styles.dragging);
    } else if (dragArea === "image" && zoomLevel > 1) {
      // Start dragging the image (panning)
      setIsImageDragging(true);
      document.body.classList.add(styles.dragging);
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    } else if (zoomLevel > 1) {
      // Handle clicks on the container when zoomed
      setIsImageDragging(true);
      document.body.classList.add(styles.dragging);
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!photo) return;

    // Prevent default browser behavior
    e.preventDefault();

    if (isDragging) {
      // Handle moving the crop circle
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (originalSize.width / rect.width);
      const y = (e.clientY - rect.top) * (originalSize.height / rect.height);

      const newX = Math.max(
        0,
        Math.min(originalSize.width - cropSize, x - cropSize / 2),
      );
      const newY = Math.max(
        0,
        Math.min(originalSize.height - cropSize, y - cropSize / 2),
      );

      setCropPosition({ x: newX, y: newY });
    } else if (isImageDragging && zoomLevel > 1) {
      // Handle panning the image
      const deltaX = e.clientX - lastMousePosRef.current.x;
      const deltaY = e.clientY - lastMousePosRef.current.y;

      // Calculate scale factor for movement relative to original image size
      const containerRect = e.currentTarget.getBoundingClientRect();
      const scaleX = originalSize.width / containerRect.width;
      const scaleY = originalSize.height / containerRect.height;

      // Calculate the actual movement in image coordinates
      const scaledDeltaX = deltaX / zoomLevel / scaleX;
      const scaledDeltaY = deltaY / zoomLevel / scaleY;

      const newPosition = constrainImagePosition(
        imagePosition.x + scaledDeltaX,
        imagePosition.y + scaledDeltaY,
      );

      setImagePosition(newPosition);
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setIsImageDragging(false);
    // Remove the dragging class
    document.body.classList.remove(styles.dragging);
  };

  // Touch event handlers for mobile devices
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!photo) return;

    // Prevent default browser behavior
    e.preventDefault();

    const touch = e.touches[0];

    // Get the touched element and check its data attribute
    const target = e.target as HTMLElement;
    const dragArea = target
      .closest("[data-draggable-area]")
      ?.getAttribute("data-draggable-area");

    if (dragArea === "crop") {
      // Start dragging the crop circle
      setIsDragging(true);
      document.body.classList.add(styles.dragging);
    } else if (dragArea === "image" && zoomLevel > 1) {
      // Start dragging the image (panning)
      setIsImageDragging(true);
      document.body.classList.add(styles.dragging);
      lastMousePosRef.current = { x: touch.clientX, y: touch.clientY };
    } else if (zoomLevel > 1) {
      // Handle touches on the container when zoomed
      setIsImageDragging(true);
      document.body.classList.add(styles.dragging);
      lastMousePosRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!photo) return;

    // Prevent default browser behavior
    e.preventDefault();

    const touch = e.touches[0];

    if (isDragging) {
      // Handle moving the crop circle
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (touch.clientX - rect.left) * (originalSize.width / rect.width);
      const y =
        (touch.clientY - rect.top) * (originalSize.height / rect.height);

      const newX = Math.max(
        0,
        Math.min(originalSize.width - cropSize, x - cropSize / 2),
      );
      const newY = Math.max(
        0,
        Math.min(originalSize.height - cropSize, y - cropSize / 2),
      );

      setCropPosition({ x: newX, y: newY });
    } else if (isImageDragging && zoomLevel > 1) {
      // Handle panning the image
      const deltaX = touch.clientX - lastMousePosRef.current.x;
      const deltaY = touch.clientY - lastMousePosRef.current.y;

      // Calculate scale factor for movement relative to original image size
      const containerRect = e.currentTarget.getBoundingClientRect();
      const scaleX = originalSize.width / containerRect.width;
      const scaleY = originalSize.height / containerRect.height;

      // Calculate the actual movement in image coordinates
      const scaledDeltaX = deltaX / zoomLevel / scaleX;
      const scaledDeltaY = deltaY / zoomLevel / scaleY;

      const newPosition = constrainImagePosition(
        imagePosition.x + scaledDeltaX,
        imagePosition.y + scaledDeltaY,
      );

      setImagePosition(newPosition);
      lastMousePosRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setIsImageDragging(false);
    // Remove the dragging class
    document.body.classList.remove(styles.dragging);
  };

  const handleZoomChange = (value: number[]) => {
    const newZoomLevel = value[0];

    // When zooming out, gradually reset image position to center
    if (newZoomLevel < zoomLevel) {
      const factor = Math.max(0, (newZoomLevel - 1) / (zoomLevel - 1));
      const newPosition = {
        x: imagePosition.x * factor,
        y: imagePosition.y * factor,
      };
      setImagePosition(newPosition);
    } else {
      // Make sure position is still in bounds with new zoom level
      setImagePosition(
        constrainImagePosition(imagePosition.x, imagePosition.y),
      );
    }

    setZoomLevel(newZoomLevel);
    updateCropPositionForZoom();
  };

  const resetImagePosition = () => {
    setImagePosition({ x: 0, y: 0 });
  };

  const finalizeImage = () => {
    if (!photo || !cropCanvasRef.current || !imageRef.current) return;

    const cropCanvas = cropCanvasRef.current;
    cropCanvas.width = cropSize;
    cropCanvas.height = cropSize;
    const ctx = cropCanvas.getContext("2d");

    if (!ctx) return;

    // Create circular crop mask
    ctx.beginPath();
    ctx.arc(cropSize / 2, cropSize / 2, cropSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const centerX = cropPosition.x + cropSize / 2;
    const centerY = cropPosition.y + cropSize / 2;

    // Apply image position offset when calculating the source area
    const zoomedX =
      centerX - cropSize / zoomLevel / 2 - imagePosition.x * zoomLevel;
    const zoomedY =
      centerY - cropSize / zoomLevel / 2 - imagePosition.y * zoomLevel;
    const zoomedWidth = cropSize / zoomLevel;
    const zoomedHeight = cropSize / zoomLevel;

    ctx.drawImage(
      imageRef.current,
      zoomedX,
      zoomedY,
      zoomedWidth,
      zoomedHeight,
      0,
      0,
      cropSize,
      cropSize,
    );

    const croppedImageData = cropCanvas.toDataURL("image/jpeg", 0.9);

    // Ensure camera is fully stopped before returning
    stopAllCameraTracks();

    onCapture(croppedImageData);
  };

  // Handle drag prevention globally
  const handleDragStart = (e: React.DragEvent) => {
    e.preventDefault();
    return false;
  };

  // This ensures the component initializes with drag prevention
  useEffect(() => {
    // If we're viewing the photo, prevent browser's native drag behavior
    if (photo) {
      const container = document.querySelector("#camera-capture-container");
      if (container) {
        // Use type casting for event handlers
        const dragHandler = ((e: Event) => e.preventDefault()) as EventListener;
        container.addEventListener("dragstart", dragHandler);

        // Add non-passive touch event listeners to ensure preventDefault works
        const touchStartHandler = ((e: Event) => {
          const touchEvent = e as unknown as TouchEvent;
          if (
            touchEvent.target &&
            (touchEvent.target as HTMLElement).tagName === "IMG"
          ) {
            touchEvent.preventDefault();
          }
        }) as EventListener;

        const touchMoveHandler = ((e: Event) => {
          const touchEvent = e as unknown as TouchEvent;
          if (zoomLevel > 1) {
            touchEvent.preventDefault();
          }
        }) as EventListener;

        // Use non-passive event listeners for Safari/iOS
        container.addEventListener("touchstart", touchStartHandler, {
          passive: false,
        });
        container.addEventListener("touchmove", touchMoveHandler, {
          passive: false,
        });

        return () => {
          container.removeEventListener("dragstart", dragHandler);
          container.removeEventListener("touchstart", touchStartHandler);
          container.removeEventListener("touchmove", touchMoveHandler);
        };
      }
    }
  }, [photo, zoomLevel]);

  // Add a new function to specifically stop all camera tracks
  const stopAllCameraTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        console.log(`Stopping track: ${track.kind}, ${track.id}`);
        track.stop();
      });
      streamRef.current = null;
    }

    // Also clear any video element references
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // Also ensure camera stops when component unmounts
  useEffect(() => {
    return () => {
      stopAllCameraTracks();
    };
  }, []);

  if (cameraError) {
    return (
      <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
        <p>{cameraError}</p>
        <Button variant="outline" className="mt-2" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-4 rounded-lg border bg-muted/20 p-4">
      <div className="relative aspect-video w-full max-w-md overflow-hidden rounded-lg bg-black">
        {!photo ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="size-full -scale-x-100 object-cover"
          />
        ) : (
          <div
            id="camera-capture-container"
            className={`relative size-full ${
              styles.noDrag
            } ${isImageDragging ? styles.dragging : ""}`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onDragStart={handleDragStart}
          >
            <div className="absolute inset-0 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                alt="Captured"
                className={`size-full object-cover ${
                  zoomLevel > 1 ? styles.draggable : ""
                }`}
                data-draggable-area="image"
                style={{
                  transform: `scale(${zoomLevel}) translate(${imagePosition.x}px, ${imagePosition.y}px)`,
                  transformOrigin: "center center",
                  cursor: zoomLevel > 1 ? "move" : "default",
                }}
                draggable="false"
              />
            </div>
            <div
              className="absolute cursor-move overflow-hidden rounded-full border-2 border-white"
              data-draggable-area="crop"
              style={{
                left: `${(cropPosition.x / originalSize.width) * 100}%`,
                top: `${(cropPosition.y / originalSize.height) * 100}%`,
                width: `${(cropSize / originalSize.width) * 100}%`,
                height: `${(cropSize / originalSize.height) * 100}%`,
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center bg-white/30">
                <Move className="text-white drop-shadow-lg" />
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-2 flex flex-col items-center gap-2 px-4">
              <p className="w-full rounded-md bg-black/50 px-2 py-1 text-center text-sm text-white">
                {zoomLevel > 1
                  ? "Drag image to pan, drag circle to position"
                  : "Drag circle to position, use slider to zoom"}
              </p>

              <div className="flex w-full max-w-xs items-center rounded-full bg-black/70 px-3 py-2">
                <ZoomOut className="mr-2 size-4 text-white" />
                <Slider
                  value={[zoomLevel]}
                  min={1}
                  max={3}
                  step={0.1}
                  onValueChange={handleZoomChange}
                  className="flex-1"
                />
                <ZoomIn className="ml-2 size-4 text-white" />
                <span className="ml-2 w-8 text-center text-xs text-white">
                  {zoomLevel.toFixed(1)}x
                </span>
                {zoomLevel > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="ml-1 size-6 text-white hover:text-white/80"
                    onClick={resetImagePosition}
                    title="Center image"
                  >
                    <Maximize className="size-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
        <canvas ref={cropCanvasRef} className="hidden" />
      </div>

      <div className="flex justify-center gap-2">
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
