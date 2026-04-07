/**
 * QRScanner — Camera-based QR code scanner.
 *
 * Usage:
 *   <QRScanner onScan={(text) => handleQR(text)} onError={(err) => console.error(err)} />
 */

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

const SCANNER_ID = 'qr-scanner-region';

export function QRScanner({ onScan, onError, className = '' }) {
  const scannerRef = useRef(null);
  const [active, setActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const lastScanRef = useRef('');

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current.clear().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, []);

  const startScanner = async () => {
    setCameraError(null);
    try {
      const scanner = new Html5Qrcode(SCANNER_ID);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1 },
        (decodedText) => {
          // Debounce: ignore same code scanned within 3 seconds
          if (decodedText === lastScanRef.current) return;
          lastScanRef.current = decodedText;
          setTimeout(() => { lastScanRef.current = ''; }, 3000);
          onScan?.(decodedText);
        },
        () => {}, // ignore scan failures (normal while scanning)
      );

      setActive(true);
    } catch (err) {
      const msg = err?.message || String(err);
      setCameraError(msg.includes('NotAllowed') ? 'Acces camera refuse. Autorisez la camera dans les parametres.' : msg);
      onError?.(err);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      await scannerRef.current.stop().catch(() => {});
      await scannerRef.current.clear().catch(() => {});
      scannerRef.current = null;
    }
    setActive(false);
  };

  return (
    <div className={className}>
      <div id={SCANNER_ID} className="rounded-xl overflow-hidden bg-black" style={{ minHeight: active ? 300 : 0 }} />

      {cameraError && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {cameraError}
        </div>
      )}

      <div className="mt-3 flex gap-2">
        {!active ? (
          <button
            onClick={startScanner}
            className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
          >
            Activer la camera
          </button>
        ) : (
          <button
            onClick={stopScanner}
            className="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors"
          >
            Arreter le scan
          </button>
        )}
      </div>
    </div>
  );
}
