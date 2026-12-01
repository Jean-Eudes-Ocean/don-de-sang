import React, { useState } from 'react';
import { Award, Heart, QrCode, ShieldCheck, Download, Sparkles, User, RefreshCw } from 'lucide-react';

export default function DigitalDonorCard({ donorInfo }) {
  const [flipped, setFlipped] = useState(false);

  const handleDownload = () => {
    window.print();
  };

  const bloodGroup = donorInfo?.bloodGroup || 'O+';
  const fullName = donorInfo?.fullName || 'Donneur Anonyme';
  const cardNumber = donorInfo?.donorCardNumber || 'DS-2026-00000';
  const qrToken = donorInfo?.qrCodeToken || 'DS-QR-TOKEN';
  const totalDonations = donorInfo?.totalDonations || 0;
  const livesSaved = donorInfo?.livesSavedEstimate || (totalDonations * 3);
  const badge = donorInfo?.donorBadge || 'Donneur Régulier';

  return (
    <div className="flex flex-col items-center">
      {/* 3D Card Container */}
      <div 
        className="w-full max-w-sm h-60 rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden transition-all duration-500 cursor-pointer transform hover:-translate-y-1 group"
        onClick={() => setFlipped(!flipped)}
        style={{
          background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #991b1b 100%)'
        }}
      >
        {/* Holographic glowing accents */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-br from-blood-500/30 to-amber-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-gradient-to-tr from-rose-500/20 to-transparent rounded-full blur-xl pointer-events-none" />

        {!flipped ? (
          /* CARD FRONT */
          <div className="h-full flex flex-col justify-between relative z-10">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blood-600 flex items-center justify-center shadow-lg shadow-blood-500/40">
                  <Heart className="w-4 h-4 text-white fill-white animate-pulse" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm tracking-wide text-white uppercase font-sans">
                    Carte de Donneur
                  </h4>
                  <p className="text-[10px] text-slate-300 font-medium">République Française · EFS</p>
                </div>
              </div>

              {/* Blood Group Badge */}
              <div className="px-3.5 py-1.5 rounded-2xl bg-gradient-to-br from-blood-600 to-blood-800 border border-blood-400/50 shadow-inner flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-blood-200">Groupe</span>
                <span className="text-xl font-black text-white tracking-wider">{bloodGroup}</span>
              </div>
            </div>

            {/* Middle: Donor Details */}
            <div className="my-auto">
              <p className="text-[11px] text-slate-400 uppercase tracking-widest font-semibold">Titulaire</p>
              <h3 className="text-lg font-extrabold text-white tracking-wide truncate">
                {fullName}
              </h3>
              <p className="text-xs font-mono text-blood-300 tracking-wider mt-0.5">
                N° {cardNumber}
              </p>
            </div>

            {/* Footer with Stats */}
            <div className="flex items-center justify-between border-t border-white/10 pt-3">
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-amber-300">{badge}</span>
              </div>

              <div className="text-right">
                <span className="text-xs text-slate-300">
                  <strong className="text-white font-extrabold">{totalDonations}</strong> dons · <strong className="text-emerald-400 font-extrabold">~{livesSaved}</strong> vies
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* CARD BACK (QR Code for Center Check-in) */
          <div className="h-full flex flex-col justify-between items-center text-center relative z-10 py-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-300">
              <QrCode className="w-4 h-4 text-blood-400" />
              <span>Flash code d'enregistrement rapide au centre</span>
            </div>

            {/* Simulated High-Res QR Code */}
            <div className="bg-white p-2.5 rounded-2xl shadow-xl flex flex-col items-center">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(qrToken)}&color=0f172a`}
                alt="QR Code Donneur"
                className="w-24 h-24 rounded-lg"
              />
              <span className="text-[9px] font-mono text-slate-600 mt-1">{cardNumber}</span>
            </div>

            <p className="text-[10px] text-slate-400">
              Présentez ce QR code à l'accueil de n'importe quelle collecte fixe ou mobile.
            </p>
          </div>
        )}

        {/* Flip hint badge */}
        <div className="absolute bottom-2 right-2 p-1 text-[9px] text-slate-400/80 flex items-center gap-1">
          <RefreshCw className="w-2.5 h-2.5" />
          <span>Cliquer pour tourner</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={() => setFlipped(!flipped)}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1.5 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {flipped ? 'Voir le Recto' : 'Voir le QR Code (Verso)'}
        </button>

        <button
          onClick={handleDownload}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-blood-600 hover:bg-blood-700 text-white transition flex items-center gap-1.5 shadow-md shadow-blood-500/20"
        >
          <Download className="w-3.5 h-3.5" />
          Télécharger la Carte (PDF)
        </button>
      </div>
    </div>
  );
}
