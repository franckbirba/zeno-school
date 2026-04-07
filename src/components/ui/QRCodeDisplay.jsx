/**
 * QRCodeDisplay — Generic QR code renderer (local, no external API).
 *
 * Usage:
 *   <QRCodeDisplay value="https://example.com" size={200} />
 *   <QRCodeDisplay value={token} size={150} label="Scan to check in" />
 */

import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

export function QRCodeDisplay({ value, size = 200, label, className = '', downloadName }) {
  const canvasRef = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!value || !canvasRef.current) return;
    setError(false);

    QRCode.toCanvas(canvasRef.current, value, {
      width: size,
      margin: 2,
      color: { dark: '#1a1a2e', light: '#ffffff' },
      errorCorrectionLevel: 'M',
    }).catch(() => setError(true));
  }, [value, size]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = downloadName || `qr-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  if (!value) return null;

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-gray-50 rounded-lg ${className}`} style={{ width: size, height: size }}>
        <span className="text-xs text-gray-400">QR indisponible</span>
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
      <canvas ref={canvasRef} className="rounded-lg shadow-sm" />
      {label && <span className="text-xs text-gray-500 text-center">{label}</span>}
      {downloadName && (
        <button
          onClick={handleDownload}
          className="text-xs text-primary-600 hover:text-primary-800 font-medium"
        >
          Telecharger PNG
        </button>
      )}
    </div>
  );
}
