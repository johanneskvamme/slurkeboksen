interface Position {
  x: number;
  y: number;
}

interface DragEventHandlers {
  onDragStart: (e: React.MouseEvent | React.TouchEvent) => void;
  onDragMove: (e: React.MouseEvent | React.TouchEvent) => void;
  onDragEnd: (e: React.MouseEvent | React.TouchEvent) => void;
}

/**
 * Extract client coordinates from either mouse or touch event
 */
export function getEventCoordinates(
  event: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent,
): Position {
  if ("touches" in event) {
    // Touch event
    const touch = event.touches[0] || event.changedTouches[0];
    return { x: touch.clientX, y: touch.clientY };
  } else {
    // Mouse event
    return { x: event.clientX, y: event.clientY };
  }
}

/**
 * Get the draggable area data attribute from an element or its parents
 */
export function getDraggableArea(target: HTMLElement): string | null {
  const element = target.closest("[data-draggable-area]");
  return element ? element.getAttribute("data-draggable-area") : null;
}

/**
 * Create standardized drag event handlers for both mouse and touch events
 */
export function createDragEventHandlers({
  onDragStart,
  onDragMove,
  onDragEnd,
}: {
  onDragStart: (
    position: Position,
    area: string | null,
    target: HTMLElement,
  ) => void;
  onDragMove: (position: Position) => void;
  onDragEnd: () => void;
}): DragEventHandlers {
  return {
    onDragStart: (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      const target = e.target as HTMLElement;
      const position = getEventCoordinates(e);
      const area = getDraggableArea(target);
      onDragStart(position, area, target);
    },
    onDragMove: (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      const position = getEventCoordinates(e);
      onDragMove(position);
    },
    onDragEnd: (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      onDragEnd();
    },
  };
}

/**
 * Add global event listeners for drag operations that should continue
 * even if the cursor leaves the original element
 */
export function addGlobalDragListeners({
  onMove,
  onEnd,
  passive = false,
}: {
  onMove: (e: MouseEvent | TouchEvent) => void;
  onEnd: () => void;
  passive?: boolean;
}): () => void {
  // Mouse events
  document.addEventListener("mousemove", onMove, { passive });
  document.addEventListener("mouseup", onEnd, { once: true, passive });

  // Touch events
  document.addEventListener("touchmove", onMove, { passive });
  document.addEventListener("touchend", onEnd, { once: true, passive });
  document.addEventListener("touchcancel", onEnd, { once: true, passive });

  // Return a cleanup function
  return () => {
    document.removeEventListener("mousemove", onMove);
    document.removeEventListener("mouseup", onEnd);
    document.removeEventListener("touchmove", onMove);
    document.removeEventListener("touchend", onEnd);
    document.removeEventListener("touchcancel", onEnd);
  };
}

/**
 * Prevent default drag behavior for images
 */
export function preventImageDrag(element: HTMLElement): () => void {
  const dragHandler = (e: Event) => e.preventDefault();

  element.addEventListener("dragstart", dragHandler);

  // Return cleanup function
  return () => {
    element.removeEventListener("dragstart", dragHandler);
  };
}
