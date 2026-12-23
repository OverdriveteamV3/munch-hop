"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeUpc } from "@/lib/inventory/upc";
import { cn } from "@/lib/utils";
import { Camera, ScanLine } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface ProductScannerProps {
  open: boolean;
  onClose: () => void;
  onScan: (upc: string) => void;
}

type CameraState = "idle" | "requesting" | "active" | "denied" | "unsupported";

export function ProductScanner({ open, onClose, onScan }: ProductScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [manualUpc, setManualUpc] = useState("");
  const [nativeScan, setNativeScan] = useState<boolean | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    if (!open) {
      stopCamera();
      return;
    }

    let cancelled = false;

    async function start() {
      setNativeScan(typeof window !== "undefined" && "BarcodeDetector" in window);
      if (!navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) setCameraState("unsupported");
        return;
      }
      if (!cancelled) setCameraState("requesting");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        if (!cancelled) setCameraState("active");

        if ("BarcodeDetector" in window) {
          const detector = new (window as unknown as { BarcodeDetector: new (opts: { formats: string[] }) => { detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector({
            formats: ["ean_13", "ean_8", "upc_a", "upc_e"],
          });
          const tick = async () => {
            if (!videoRef.current || !open) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes[0]?.rawValue) {
                onScan(normalizeUpc(codes[0].rawValue));
                return;
              }
            } catch {
              /* simulated fallback */
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      } catch {
        if (!cancelled) setCameraState("denied");
      }
    }
    void start();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [open, onScan, stopCamera]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white">
      <div className="flex items-center justify-between p-4">
        <p className="font-semibold">Product scanner</p>
        <Button type="button" variant="ghost" className="text-white" onClick={onClose}>
          Close
        </Button>
      </div>
      <div className="relative mx-4 flex-1 overflow-hidden rounded-2xl border border-white/20 bg-black">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          playsInline
          muted
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className={cn(
              "h-48 w-64 rounded-xl border-2 border-dashed",
              cameraState === "active" ? "border-emerald-400" : "border-white/50",
            )}
          />
        </div>
        {nativeScan === false ? (
          <p className="absolute bottom-3 left-3 right-3 rounded-lg bg-amber-500/90 px-3 py-2 text-center text-xs font-medium text-black">
            Simulated scanning — use manual UPC entry or tap Simulate scan
          </p>
        ) : null}
      </div>
      <div className="space-y-3 p-4">
        <p className="flex items-center gap-2 text-sm text-white/80">
          <Camera className="h-4 w-4" />
          Camera: {cameraState}
        </p>
        <div className="flex gap-2">
          <Input
            className="h-11 flex-1 rounded-xl bg-white/10 text-white placeholder:text-white/50"
            placeholder="Manual UPC entry"
            value={manualUpc}
            onChange={(e) => setManualUpc(e.target.value)}
          />
          <Button
            type="button"
            className="h-11 rounded-xl"
            onClick={() => manualUpc && onScan(normalizeUpc(manualUpc))}
          >
            Submit
          </Button>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="h-11 w-full gap-2 rounded-xl"
          onClick={() => onScan("012345678905")}
        >
          <ScanLine className="h-4 w-4" />
          Simulate scan (demo)
        </Button>
      </div>
    </div>
  );
}