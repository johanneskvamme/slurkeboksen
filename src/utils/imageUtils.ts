interface Size {
  width: number;
  height: number;
}

interface Position {
  x: number;
  y: number;
}

/**
 * Calculate the initial crop position and size based on the image dimensions
 */
export function calculateInitialCrop(imageSize: Size): {
  cropSize: number;
  cropPosition: Position;
} {
  const smallerDimension = Math.min(imageSize.width, imageSize.height);
  const cropSize = smallerDimension * 0.8;

  const cropPosition = {
    x: (imageSize.width - cropSize) / 2,
    y: (imageSize.height - cropSize) / 2,
  };

  return { cropSize, cropPosition };
}

/**
 * Calculate maximum pan limits based on zoom level
 */
export function getPanLimits(
  imageSize: Size,
  zoomLevel: number,
): {
  maxX: number;
  maxY: number;
} {
  if (!imageSize.width || !imageSize.height) {
    return { maxX: 0, maxY: 0 };
  }

  const overflowX = (imageSize.width * (zoomLevel - 1)) / 2;
  const overflowY = (imageSize.height * (zoomLevel - 1)) / 2;

  return { maxX: overflowX, maxY: overflowY };
}

/**
 * Constrain image position within valid pan limits
 */
export function constrainImagePosition(
  position: Position,
  imageSize: Size,
  zoomLevel: number,
): Position {
  const { maxX, maxY } = getPanLimits(imageSize, zoomLevel);

  return {
    x: Math.max(-maxX, Math.min(maxX, position.x)),
    y: Math.max(-maxY, Math.min(maxY, position.y)),
  };
}

/**
 * Update crop position after zoom to keep it within bounds
 */
export function updateCropPositionForZoom(
  cropPosition: Position,
  cropSize: number,
  imageSize: Size,
): Position {
  if (!imageSize.width || !imageSize.height) {
    return cropPosition;
  }

  const centerX = cropPosition.x + cropSize / 2;
  const centerY = cropPosition.y + cropSize / 2;

  return {
    x: Math.max(
      0,
      Math.min(imageSize.width - cropSize, centerX - cropSize / 2),
    ),
    y: Math.max(
      0,
      Math.min(imageSize.height - cropSize, centerY - cropSize / 2),
    ),
  };
}

/**
 * Calculate the transition position when zooming out
 */
export function calculateZoomOutPosition(
  currentPosition: Position,
  currentZoom: number,
  newZoom: number,
): Position {
  const factor = Math.max(0, (newZoom - 1) / (currentZoom - 1));

  return {
    x: currentPosition.x * factor,
    y: currentPosition.y * factor,
  };
}

/**
 * Create a cropped image from the original image based on crop settings
 */
export function cropImage(
  imageElement: HTMLImageElement,
  cropPosition: Position,
  cropSize: number,
  imagePosition: Position,
  zoomLevel: number,
  canvas: HTMLCanvasElement,
): string | null {
  if (!canvas || !imageElement) {
    console.error("Canvas or image element is missing");
    return null;
  }

  if (cropSize <= 0) {
    console.error("Invalid crop size:", cropSize);
    return null;
  }

  try {
    // Set explicit dimensions for the canvas
    canvas.width = cropSize;
    canvas.height = cropSize;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      console.error("Could not get canvas context");
      return null;
    }

    // Clear existing content
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Save context state before transformations
    ctx.save();

    // Create circular crop mask
    ctx.beginPath();
    ctx.arc(cropSize / 2, cropSize / 2, cropSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const centerX = cropPosition.x + cropSize / 2;
    const centerY = cropPosition.y + cropSize / 2;

    const zoomedSize = cropSize / zoomLevel;

    // Calculate source coordinates with proper positioning
    const sourceX = centerX - zoomedSize / 2 - imagePosition.x / zoomLevel;
    const sourceY = centerY - zoomedSize / 2 - imagePosition.y / zoomLevel;

    // Only draw if we have valid dimensions
    if (
      !isNaN(sourceX) &&
      !isNaN(sourceY) &&
      !isNaN(zoomedSize) &&
      zoomedSize > 0
    ) {
      // Draw the image
      ctx.drawImage(
        imageElement,
        sourceX,
        sourceY,
        zoomedSize,
        zoomedSize,
        0,
        0,
        cropSize,
        cropSize,
      );

      // Restore context state
      ctx.restore();

      // Generate high-quality JPEG
      const dataUrl = canvas.toDataURL("image/jpeg", 0.95);

      // Validate output
      if (dataUrl.length < 100) {
        console.error("Generated image data is too small:", dataUrl.length);
        return null;
      }

      return dataUrl;
    } else {
      console.error("Invalid drawing parameters:", {
        sourceX,
        sourceY,
        zoomedSize,
      });
      return null;
    }
  } catch (err) {
    console.error("Error cropping image:", err);
    return null;
  }
}

/**
 * Preload an image and return a Promise that resolves with the loaded image
 */
export function preloadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}
