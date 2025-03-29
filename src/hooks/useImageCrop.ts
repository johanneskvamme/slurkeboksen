"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  constrainImagePosition,
  updateCropPositionForZoom,
  calculateZoomOutPosition,
} from "@/utils/imageUtils";

interface Position {
  x: number;
  y: number;
}

interface Size {
  width: number;
  height: number;
}

interface UseImageCropOptions {
  imageSize: Size;
  initialCropSize: number;
  initialCropPosition: Position;
  onDragStateChange?: (isDragging: boolean) => void;
}

export function useImageCrop({
  imageSize,
  initialCropSize,
  initialCropPosition,
  onDragStateChange,
}: UseImageCropOptions) {
  const [cropPosition, setCropPosition] =
    useState<Position>(initialCropPosition);
  const [cropSize, setCropSize] = useState<number>(initialCropSize);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [imagePosition, setImagePosition] = useState<Position>({ x: 0, y: 0 });

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isImageDragging, setIsImageDragging] = useState<boolean>(false);
  const lastMousePosRef = useRef<Position>({ x: 0, y: 0 });

  useEffect(() => {
    if (
      initialCropPosition.x !== cropPosition.x ||
      initialCropPosition.y !== cropPosition.y
    ) {
      setCropPosition(initialCropPosition);
    }
  }, [initialCropPosition, cropPosition.x, cropPosition.y]);

  useEffect(() => {
    if (initialCropSize !== cropSize && initialCropSize > 0) {
      setCropSize(initialCropSize);
    }
  }, [initialCropSize, cropSize]);

  useEffect(() => {
    if (imageSize.width > 0 && imageSize.height > 0) {
      console.log("Image size updated in useImageCrop:", imageSize);

      if (cropSize > 0) {
        const constrainedCropPosition = {
          x: Math.max(0, Math.min(imageSize.width - cropSize, cropPosition.x)),
          y: Math.max(0, Math.min(imageSize.height - cropSize, cropPosition.y)),
        };

        if (
          constrainedCropPosition.x !== cropPosition.x ||
          constrainedCropPosition.y !== cropPosition.y
        ) {
          setCropPosition(constrainedCropPosition);
        }
      }
    }
  }, [imageSize, cropSize, cropPosition.x, cropPosition.y]);

  const handleDragStart = useCallback(
    (
      event: { clientX: number; clientY: number },
      elementType: "crop" | "image" | null,
    ) => {
      if (!elementType && zoomLevel > 1) {
        setIsImageDragging(true);
        onDragStateChange?.(true);
        lastMousePosRef.current = { x: event.clientX, y: event.clientY };
        return;
      }

      if (elementType === "crop") {
        setIsDragging(true);
        onDragStateChange?.(true);
      } else if (elementType === "image" && zoomLevel > 1) {
        setIsImageDragging(true);
        onDragStateChange?.(true);
        lastMousePosRef.current = { x: event.clientX, y: event.clientY };
      }
    },
    [zoomLevel, onDragStateChange],
  );

  const handleDragMove = useCallback(
    (event: { clientX: number; clientY: number }, containerRect: DOMRect) => {
      if (isDragging) {
        const x =
          (event.clientX - containerRect.left) *
          (imageSize.width / containerRect.width);
        const y =
          (event.clientY - containerRect.top) *
          (imageSize.height / containerRect.height);

        const newX = Math.max(
          0,
          Math.min(imageSize.width - cropSize, x - cropSize / 2),
        );
        const newY = Math.max(
          0,
          Math.min(imageSize.height - cropSize, y - cropSize / 2),
        );

        setCropPosition({ x: newX, y: newY });
      } else if (isImageDragging && zoomLevel > 1) {
        const deltaX = event.clientX - lastMousePosRef.current.x;
        const deltaY = event.clientY - lastMousePosRef.current.y;

        const scaleX = imageSize.width / containerRect.width;
        const scaleY = imageSize.height / containerRect.height;

        const scaledDeltaX = deltaX / zoomLevel / scaleX;
        const scaledDeltaY = deltaY / zoomLevel / scaleY;

        const newPosition = constrainImagePosition(
          {
            x: imagePosition.x + scaledDeltaX,
            y: imagePosition.y + scaledDeltaY,
          },
          imageSize,
          zoomLevel,
        );

        setImagePosition(newPosition);
        lastMousePosRef.current = { x: event.clientX, y: event.clientY };
      }
    },
    [
      isDragging,
      isImageDragging,
      zoomLevel,
      cropSize,
      imagePosition,
      imageSize,
    ],
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    setIsImageDragging(false);
    onDragStateChange?.(false);
  }, [onDragStateChange]);

  const handleZoomChange = useCallback(
    (newZoomLevel: number) => {
      if (newZoomLevel < zoomLevel) {
        const newPosition = calculateZoomOutPosition(
          imagePosition,
          zoomLevel,
          newZoomLevel,
        );
        setImagePosition(newPosition);
      } else {
        setImagePosition(
          constrainImagePosition(imagePosition, imageSize, newZoomLevel),
        );
      }

      setZoomLevel(newZoomLevel);

      setCropPosition(
        updateCropPositionForZoom(cropPosition, cropSize, imageSize),
      );
    },
    [zoomLevel, imagePosition, cropPosition, cropSize, imageSize],
  );

  const resetImagePosition = useCallback(() => {
    setImagePosition({ x: 0, y: 0 });
  }, []);

  return {
    cropPosition,
    cropSize,
    zoomLevel,
    imagePosition,
    isDragging,
    isImageDragging,
    handleDragStart,
    handleDragMove,
    handleDragEnd,
    handleZoomChange,
    resetImagePosition,
    setCropPosition,
  };
}
