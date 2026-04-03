import { useEffect, useRef } from "react";

interface UseBarcodeScannerOptions {
  onScan: (code: string) => void;
  minLength?: number;
  interKeyTimeoutMs?: number;
}

/**
 * Capture fast HID keyboard input from USB barcode scanners.
 * Detects a burst of characters ending with Enter and calls onScan(code).
 */
export function useBarcodeScanner({
  onScan,
  minLength = 3,
  interKeyTimeoutMs = 50,
}: UseBarcodeScannerOptions) {
  const bufferRef = useRef<string>("");
  const lastKeyTimeRef = useRef<number>(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const now = Date.now();

      // Reset buffer if idle between keys for too long
      if (now - lastKeyTimeRef.current > interKeyTimeoutMs) {
        bufferRef.current = "";
      }

      lastKeyTimeRef.current = now;

      if (e.key === "Enter") {
        const code = bufferRef.current;
        bufferRef.current = "";
        if (code.length >= minLength) {
          onScan(code);
        }
        return;
      }

      // Filter out control keys
      if (e.key.length === 1) {
        bufferRef.current += e.key;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onScan, minLength, interKeyTimeoutMs]);
}
