import React, { useState, useEffect, useRef } from 'react';
import { X, QrCode, Camera, CameraOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { api } from '../services/api';

export default function QrCodeScannerModal({ isOpen, onClose, onCheckInSuccess }) {
  const [qrCodeInput, setQrCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const scannerRef = useRef(null);

  const stopCamera = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      } catch {
        // Ignore stop errors if already stopped
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const scanner = new Html5Qrcode('qr-reader-container');
      scannerRef.current = scanner;
      setCameraActive(true);
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 200, height: 200 } },
        (decodedText) => {
          setQrCodeInput(decodedText);
          stopCamera();
          handleSubmit(decodedText);
        },
        () => {}
      );
    } catch {
      setCameraActive(false);
      scannerRef.current = null;
      setCameraError('Caméra indisponible ou autorisation refusée. Utilisez la saisie manuelle ci-dessous.');
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (codeToSubmit) => {
    const code = codeToSubmit || qrCodeInput;
    if (!code || !code.trim()) {
      setError('Veuillez entrer ou scanner un code QR de rendez-vous ou numéro donneur.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await api.checkIn({ qrCode: code.trim() });
      setResult(res);
      if (onCheckInSuccess) {
        onCheckInSuccess(res);
      }
    } catch (err) {
      setError(err.message || 'Impossible de valider ce QR Code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative">
        <button
          onClick={() => { stopCamera(); onClose(); }}
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 bg-blood-100 text-blood-700 rounded-2xl">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg">
              Valideur de Présence
            </h3>
            <p className="text-xs text-slate-500">Scan QR Code caméra ou saisie manuelle</p>
          </div>
        </div>

        {result ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center space-y-3 mb-4">
            <div className="w-12 h-12 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-emerald-950 text-base">Présence Validée !</h4>
              <p className="text-xs text-emerald-800 mt-1">
                Le donneur <strong>{result.donorName}</strong> ({result.donorBloodGroup}) a été enregistré avec succès.
              </p>
            </div>
            <div className="text-[11px] font-mono text-emerald-700 bg-emerald-100/60 py-1.5 px-3 rounded-lg">
              {result.driveTitle} · {result.slotTime?.slice(0, 5)}
            </div>

            <div className="pt-2 flex gap-2">
              <button
                onClick={() => {
                  setResult(null);
                  setQrCodeInput('');
                }}
                className="flex-1 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition"
              >
                Scanner un Autre Donneur
              </button>
              <button
                onClick={() => { stopCamera(); onClose(); }}
                className="py-2 px-3 rounded-xl text-xs font-semibold bg-white border border-emerald-300 text-emerald-800 transition"
              >
                Fermer
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Camera QR scanner container */}
            <div className="relative bg-slate-950 rounded-2xl overflow-hidden border-2 border-dashed border-blood-500/40">
              <div id="qr-reader-container" className={cameraActive ? 'w-full min-h-[200px]' : 'hidden'} />
              {!cameraActive && (
                <div className="h-40 flex flex-col items-center justify-center text-center p-4">
                  <Camera className="w-9 h-9 text-blood-400 mb-2 opacity-80" />
                  <p className="text-xs font-bold text-slate-200">Scanner par Caméra (html5-qrcode)</p>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="mt-2.5 px-3.5 py-1.5 bg-blood-600 hover:bg-blood-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Activer la caméra
                  </button>
                </div>
              )}
              {cameraActive && (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="w-full py-1.5 bg-slate-900 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-800"
                >
                  <CameraOff className="w-3.5 h-3.5" />
                  Arrêter la caméra
                </button>
              )}
            </div>

            {cameraError && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px]">
                {cameraError}
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Code de Réservation ou N° Carte Donneur
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ex: RDV-XXXXXXXX ou DS-2026-XXXXX"
                  value={qrCodeInput}
                  onChange={(e) => setQrCodeInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blood-500 font-mono"
                />
                <button
                  onClick={() => handleSubmit()}
                  disabled={loading}
                  className="px-4 py-2.5 bg-blood-600 hover:bg-blood-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition flex items-center gap-1 shadow-md shadow-blood-600/20"
                >
                  {loading ? 'Validation...' : 'Valider'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
