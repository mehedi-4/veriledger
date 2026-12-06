"use client";

import React, { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Camera, ImageUp, QrCode, StopCircle } from "lucide-react";

interface Props {
  onDecoded: (payload: string) => void;
  disabled?: boolean;
}

export function QrScannerPanel({ onDecoded, disabled }: Props) {
  const [cameraActive, setCameraActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [manualQrText, setManualQrText] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  function stopCamera() {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  async function startCamera() {
    setErrorMessage(null);
    setStatusMessage("Requesting camera access...");
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Webcam scanning is unavailable in this browser context. Upload a QR image instead."
        );
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setStatusMessage("Point a certificate QR code at the camera.");

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
          scanFrame();
        }
      });
    } catch (err) {
      setStatusMessage(null);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Camera unavailable. Upload a QR code PNG/JPG image below."
      );
      stopCamera();
    }
  }

  function scanFrame() {
    const video = videoRef.current;
    if (!video || !streamRef.current) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imgData.data, imgData.width, imgData.height);
        if (code?.data) {
          stopCamera();
          setStatusMessage(`QR detected: ${code.data}`);
          onDecoded(code.data);
          return;
        }
      }
    }
    rafRef.current = requestAnimationFrame(scanFrame);
  }

  async function handleQrImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    setStatusMessage(`Decoding ${file.name}...`);

    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable");
      ctx.drawImage(bitmap, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imgData.data, imgData.width, imgData.height);

      if (!code?.data) {
        setStatusMessage(null);
        setErrorMessage(
          "No readable QR code was found in that image. Ensure the QR block is sharp and uncropped."
        );
        return;
      }

      setStatusMessage(`Decoded QR payload: ${code.data}`);
      onDecoded(code.data);
    } catch (err) {
      setStatusMessage(null);
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to decode QR image."
      );
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="border border-dashed border-[#B7B2A5] hover:border-[#164A8A] focus-within:outline-2 focus-within:outline-[#164A8A] focus-within:outline-offset-2 bg-[#FAF9F5] rounded-md p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors">
          <ImageUp className="w-6 h-6 text-[#164A8A] mb-2" strokeWidth={1.75} />
          <span className="text-sm font-semibold text-[#171C1A]">
            Upload QR Code Image
          </span>
          <span className="text-xs text-[#666E6A] mt-1">
            PNG, JPG, or screenshot of certificate QR
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleQrImageUpload}
            disabled={disabled}
            className="sr-only"
          />
        </label>

        <div className="border border-[#DCD9D0] bg-[#FAF9F5] rounded-md p-5 flex flex-col items-center justify-center text-center">
          {!cameraActive ? (
            <>
              <Camera className="w-6 h-6 text-[#142925] mb-2" strokeWidth={1.75} />
              <span className="text-sm font-semibold text-[#171C1A]">
                Live Camera Scanner
              </span>
              <span className="text-xs text-[#666E6A] mt-1 mb-3">
                Scan printed or on-screen QR directly
              </span>
              <button
                type="button"
                onClick={startCamera}
                disabled={disabled}
                className="px-3.5 py-1.5 rounded-md bg-[#142925] hover:bg-[#1E3B35] text-xs font-medium text-[#FFFFFF] cursor-pointer disabled:opacity-50"
              >
                Open Camera
              </button>
            </>
          ) : (
            <div className="w-full space-y-2">
              <video
                ref={videoRef}
                muted
                playsInline
                className="w-full h-40 object-cover rounded border border-[#DCD9D0] bg-[#142925]"
              />
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#B42318] text-xs font-medium text-[#FFFFFF] cursor-pointer"
              >
                <StopCircle className="w-3.5 h-3.5" />
                Stop Camera
              </button>
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (manualQrText.trim()) {
            onDecoded(manualQrText.trim());
          }
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <div className="relative flex-1">
          <QrCode className="w-4 h-4 text-[#666E6A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={manualQrText}
            onChange={(e) => setManualQrText(e.target.value)}
            placeholder="Or paste scanned QR link / payload (e.g. http://localhost:3000/verify?id=CERT-2026-AIT-0001)"
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] border border-[#DCD9D0] rounded-md text-[#171C1A] placeholder:text-[#5C6460]"
          />
        </div>
        <button
          type="submit"
          disabled={disabled || !manualQrText.trim()}
          className="px-4 py-2 rounded-md bg-[#164A8A] hover:bg-[#10386B] text-sm font-medium text-[#FFFFFF] disabled:opacity-50 cursor-pointer shrink-0"
        >
          Verify QR Payload
        </button>
      </form>

      {statusMessage ? (
        <div className="text-xs font-medium text-[#0F6B43] bg-[#EAF6F0] border border-[#B8DFCA] rounded-md px-3 py-2">
          {statusMessage}
        </div>
      ) : null}

      {errorMessage ? (
        <div className="text-xs font-medium text-[#B42318] bg-[#FEF1F0] border border-[#F3C1BC] rounded-md px-3 py-2">
          {errorMessage}
        </div>
      ) : null}
    </div>
  );
}
