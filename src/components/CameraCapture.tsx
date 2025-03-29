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
import { useCamera } from "@/hooks/useCamera";
import { useImageCrop } from "@/hooks/useImageCrop";
import {
  calculateInitialCrop,
  cropImage,
  preloadImage,
} from "@/utils/imageUtils";
import {
  createDragEventHandlers,
  getDraggableArea,
  getEventCoordinates,
} from "@/utils/dragUtils";

interface CameraCaptureProps {
  onCapture: (base64Image: string) => void;
  onCancel: () => void;
}

export function CameraCapture({ onCapture, onCancel }: CameraCaptureProps) {
  const cropCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [originalSize, setOriginalSize] = useState({ width: 0, height: 0 });
  const camera = useCamera();
  const [cropInitialized, setCropInitialized] = useState(false);
  const [initialCropData, setInitialCropData] = useState({
    cropSize: 0,
    cropPosition: { x: 0, y: 0 },
  });

  useEffect(() => {
    if (camera.photoData) {
      console.log("Photo data detected, preloading image...");
      setCropInitialized(false); // Reset crop initialization status

      preloadImage(camera.photoData)
        .then((img) => {
          console.log(
            "Image preloaded successfully, dimensions:",
            img.width,
            img.height,
          );
          imageRef.current = img;
          const newSize = { width: img.width, height: img.height };
          setOriginalSize(newSize);

          // Calculate crop dimensions based on loaded image size
          const { cropSize, cropPosition } = calculateInitialCrop(newSize);
          console.log("Calculated initial crop:", { cropSize, cropPosition });

          setInitialCropData({
            cropSize,
            cropPosition,
          });

          // Set crop as initialized after everything is set up
          setTimeout(() => {
            setCropInitialized(true);
            console.log("Crop initialized");
          }, 0);
        })
        .catch((err) => console.error("Error preloading image:", err));
    } else {
      // Reset state when no photo data
      setCropInitialized(false);
    }
  }, [camera.photoData]);

  const imageCrop = useImageCrop({
    imageSize: originalSize,
    initialCropSize: initialCropData.cropSize,
    initialCropPosition: initialCropData.cropPosition,
    onDragStateChange: (isDragging) => {
      if (isDragging) {
        document.body.classList.add(styles.dragging);
      } else {
        document.body.classList.remove(styles.dragging);
      }
    },
  });

  useEffect(() => {
    if (cropInitialized && initialCropData.cropSize > 0) {
      imageCrop.setCropPosition(initialCropData.cropPosition);
    }
  }, [cropInitialized, initialCropData]);

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (!camera.photoData) return;
    e.preventDefault();

    const target = e.target as HTMLElement;
    const area = getDraggableArea(target);
    const position = getEventCoordinates(e);

    if (!containerRef.current) return;

    if (area === "crop") {
      document.body.classList.add(styles.dragging);
      imageCrop.handleDragStart(
        { clientX: position.x, clientY: position.y },
        "crop",
        containerRef.current.getBoundingClientRect(),
      );
    } else if (area === "image" && imageCrop.zoomLevel > 1) {
      document.body.classList.add(styles.dragging);
      imageCrop.handleDragStart(
        { clientX: position.x, clientY: position.y },
        "image",
        containerRef.current.getBoundingClientRect(),
      );
    } else if (imageCrop.zoomLevel > 1) {
      document.body.classList.add(styles.dragging);
      imageCrop.handleDragStart(
        { clientX: position.x, clientY: position.y },
        null,
        containerRef.current.getBoundingClientRect(),
      );
    }
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!camera.photoData || !containerRef.current) return;
    e.preventDefault();

    const position = getEventCoordinates(e);
    imageCrop.handleDragMove(
      { clientX: position.x, clientY: position.y },
      containerRef.current.getBoundingClientRect(),
    );
  };

  const handleDragEnd = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    imageCrop.handleDragEnd();
  };

  const takePhoto = () => {
    setCropInitialized(false);
    setInitialCropData({
      cropSize: 0,
      cropPosition: { x: 0, y: 0 },
    });

    const result = camera.takePhoto();

    if (result) {
      setOriginalSize(result.originalSize);
    }
  };

  const finalizeImage = () => {
    if (!camera.photoData || !cropCanvasRef.current || !imageRef.current) {
      console.error("Missing data for cropping:", {
        photoData: !!camera.photoData,
        canvas: !!cropCanvasRef.current,
        imageRef: !!imageRef.current,
      });
      return;
    }

    if (!cropInitialized || imageCrop.cropSize <= 0) {
      console.error("Crop not properly initialized:", {
        cropInitialized,
        cropSize: imageCrop.cropSize,
        cropPosition: imageCrop.cropPosition,
      });
      return;
    }

    // Verbose logging to track values
    console.log("Finalizing with crop values:", {
      cropPosition: imageCrop.cropPosition,
      cropSize: imageCrop.cropSize,
      imagePosition: imageCrop.imagePosition,
      zoomLevel: imageCrop.zoomLevel,
      originalSize,
      imageElement: {
        width: imageRef.current.width,
        height: imageRef.current.height,
        complete: imageRef.current.complete,
      },
    });

    // Ensure the image is fully loaded
    if (!imageRef.current.complete) {
      console.error("Image not fully loaded");
      return;
    }

    const croppedImageData = cropImage(
      imageRef.current,
      imageCrop.cropPosition,
      imageCrop.cropSize,
      imageCrop.imagePosition,
      imageCrop.zoomLevel,
      cropCanvasRef.current,
    );

    if (croppedImageData) {
      console.log(
        "Successfully created cropped image data, size:",
        croppedImageData.length,
      );
      camera.stopAllCameraTracks();
      onCapture(croppedImageData);
    } else {
      console.error("Failed to create cropped image");
    }
  };

  // Debug logging
  useEffect(() => {
    if (cropInitialized) {
      console.log("Crop circle should render with:", {
        cropInitialized,
        imageCropPosition: imageCrop.cropPosition,
        imageCropSize: imageCrop.cropSize,
        originalSize,
      });
    }
  }, [
    cropInitialized,
    imageCrop.cropPosition,
    imageCrop.cropSize,
    originalSize,
  ]);

  if (camera.cameraError) {
    return (
      <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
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
          <div
            ref={containerRef}
            className={`relative w-full h-full camera-capture-container ${
              styles.noDrag
            } ${imageCrop.isImageDragging ? styles.dragging : ""}`}
            onMouseDown={handleDragStart}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
            onTouchStart={handleDragStart}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
          >
            <div className="absolute inset-0 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={camera.photoData}
                alt="Captured"
                className={`w-full h-full object-cover ${
                  imageCrop.zoomLevel > 1 ? styles.draggable : ""
                }`}
                data-draggable-area="image"
                style={{
                  transform: `scale(${imageCrop.zoomLevel}) translate(${imageCrop.imagePosition.x}px, ${imageCrop.imagePosition.y}px)`,
                  transformOrigin: "center center",
                  cursor: imageCrop.zoomLevel > 1 ? "move" : "default",
                }}
                draggable="false"
              />
            </div>
            {cropInitialized && (
              <div
                className="absolute border-2 border-white rounded-full overflow-hidden cursor-move shadow-lg"
                data-draggable-area="crop"
                style={{
                  left: `${(imageCrop.cropPosition.x / originalSize.width) * 100}%`,
                  top: `${(imageCrop.cropPosition.y / originalSize.height) * 100}%`,
                  width: `${(imageCrop.cropSize / originalSize.width) * 100}%`,
                  height: `${(imageCrop.cropSize / originalSize.height) * 100}%`,
                  boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.5)",
                }}
              >
                <div className="absolute inset-0 flex items-center justify-center bg-white/30">
                  <Move className="text-white drop-shadow-lg" />
                </div>
              </div>
            )}
            <div className="absolute bottom-2 left-0 right-0 flex flex-col items-center gap-2 px-4">
              <p className="text-center text-white text-sm bg-black bg-opacity-50 py-1 px-2 rounded-md w-full">
                {imageCrop.zoomLevel > 1
                  ? "Drag image to pan, drag circle to position"
                  : "Drag circle to position, use slider to zoom"}
              </p>

              <div className="flex items-center w-full max-w-xs bg-black bg-opacity-70 rounded-full px-3 py-2">
                <ZoomOut className="text-white h-4 w-4 mr-2" />
                <Slider
                  value={[imageCrop.zoomLevel]}
                  min={1}
                  max={3}
                  step={0.1}
                  onValueChange={(values) =>
                    imageCrop.handleZoomChange(values[0])
                  }
                  className="flex-1"
                />
                <ZoomIn className="text-white h-4 w-4 ml-2" />
                <span className="text-white text-xs ml-2 w-8 text-center">
                  {imageCrop.zoomLevel.toFixed(1)}x
                </span>
                {imageCrop.zoomLevel > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="ml-1 h-6 w-6 text-white hover:text-white/80"
                    onClick={imageCrop.resetImagePosition}
                    title="Center image"
                  >
                    <Maximize className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
        <canvas ref={camera.canvasRef} className="hidden" />
        <canvas ref={cropCanvasRef} className="hidden" />
      </div>

      <div className="flex justify-center gap-2">
        {!camera.photoData ? (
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
