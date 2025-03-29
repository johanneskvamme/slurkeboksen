"use client";

import { useState, useRef, useEffect, useCallback } from "react";

interface CameraState {
  photoData: string | null;
  cameraError: string | null;
  isInitializing: boolean;
}

interface CameraSize {
  width: number;
  height: number;
}

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<CameraState>({
    photoData: null,
    cameraError: null,
    isInitializing: true,
  });

  // Stop all tracks and clean up
  const stopAllCameraTracks = useCallback(() => {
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
  }, []);

  // Initialize camera
  const initializeCamera = useCallback(async () => {
    // First stop any existing tracks
    stopAllCameraTracks();

    setState((prev) => ({ ...prev, isInitializing: true }));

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

      setState((prev) => ({
        ...prev,
        cameraError: null,
        isInitializing: false,
      }));

      return true;
    } catch (err) {
      console.error("Error accessing camera:", err);
      setState((prev) => ({
        ...prev,
        cameraError: "Could not access camera. Please check permissions.",
        isInitializing: false,
      }));
      return false;
    }
  }, [stopAllCameraTracks]);

  // Take a photo
  const takePhoto = useCallback((): {
    photoData: string;
    originalSize: CameraSize;
  } | null => {
    if (!videoRef.current || !canvasRef.current) return null;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const originalSize = { width: video.videoWidth, height: video.videoHeight };

    const context = canvas.getContext("2d");
    if (!context) return null;

    // Flip horizontally for selfie view
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const photoData = canvas.toDataURL("image/jpeg", 0.9);

    // Make sure we stop all camera tracks
    stopAllCameraTracks();

    // Update state
    setState((prev) => ({ ...prev, photoData }));

    return { photoData, originalSize };
  }, [stopAllCameraTracks]);

  // Reset camera state and restart camera
  const resetCamera = useCallback(async () => {
    setState((prev) => ({ ...prev, photoData: null }));
    return initializeCamera();
  }, [initializeCamera]);

  // Cleanup on unmount
  useEffect(() => {
    // Initial camera setup
    initializeCamera();

    // Cleanup on unmount
    return () => {
      stopAllCameraTracks();
    };
  }, [initializeCamera, stopAllCameraTracks]);

  return {
    videoRef,
    canvasRef,
    photoData: state.photoData,
    cameraError: state.cameraError,
    isInitializing: state.isInitializing,
    takePhoto,
    resetCamera,
    stopAllCameraTracks,
    setVideoRef: (ref: HTMLVideoElement | null) => {
      videoRef.current = ref;
    },
    setCanvasRef: (ref: HTMLCanvasElement | null) => {
      canvasRef.current = ref;
    },
  };
}
