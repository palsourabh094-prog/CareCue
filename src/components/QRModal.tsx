"use client";

import { useEffect, useRef } from "react";
import QRCode from "qrcode";

export default function QRModal({
  url,
  onClose,
}: {
  url: string;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    void QRCode.toCanvas(c, url, {
      width: 220,
      margin: 2,
      color: { dark: "#04342C", light: "#ffffff" },
    });
  }, [url]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div
        className="w-full max-w-sm rounded-modal bg-white p-6 shadow-elevated"
        onClick={(e) => e.stopPropagation()}
        role="presentation"
      >
        <p className="text-center text-sm font-semibold text-teal-dark">
          Scan to open profile
        </p>
        <div className="mt-4 flex justify-center">
          <canvas ref={canvasRef} />
        </div>
        <p className="mt-3 break-all text-center text-xs text-neutral-mid">{url}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-btn border border-teal py-2.5 text-sm font-semibold text-teal"
        >
          Close
        </button>
      </div>
    </div>
  );
}
