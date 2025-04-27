"use client";

import { useEffect, useRef } from "react";
import QRCodeStyling, { Options } from "qr-code-styling";

interface QRCodeProps {
  value: string;
  size?: number;
  className?: string;
}

export function QRCode({ value, size = 200, className }: QRCodeProps) {
  const qrRef = useRef<HTMLDivElement>(null);
  const qrCodeRef = useRef<QRCodeStyling | null>(null);

  useEffect(() => {
    if (!qrRef.current) return;
    const qrRefElement = qrRef.current;

    // Clear the container
    if (qrRefElement) {
      qrRefElement.innerHTML = "";
    }

    const options: Partial<Options> = {
      shape: "circle",
      type: "canvas",
      width: size,
      height: size,
      margin: 0,
      data: value,
      image: "/aslak.jpeg",

      dotsOptions: {
        type: "dots",
        color: "#000000",
      },
      backgroundOptions: {
        round: 1,
        color: "#D5B882",
      },
      cornersSquareOptions: {
        type: "rounded",
      },
      cornersDotOptions: {
        type: "rounded",
      },
      imageOptions: {
        crossOrigin: "anonymous",
        margin: 0,
      },
    };

    // Create new QR code
    const qrCode = new QRCodeStyling(options);

    qrCodeRef.current = qrCode;
    qrCode.append(qrRef.current);

    return () => {
      if (qrRefElement) {
        qrRefElement.innerHTML = "";
      }
    };
  }, [size, value]);

  return <div ref={qrRef} className={className} />;
}
