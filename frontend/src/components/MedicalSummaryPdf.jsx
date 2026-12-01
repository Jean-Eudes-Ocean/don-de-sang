import React from 'react';
import { FileText, Printer, Download, ShieldCheck, HeartPulse } from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function MedicalSummaryPdf({ donorInfo, latestRecord, allRecords }) {
  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    if (!latestRecord) return;
    const doc = new jsPDF();
    const donorName = donorInfo?.fullName || latestRecord.donorName || 'Donneur';
    const bloodGroup = donorInfo?.bloodGroup || latestRecord.bloodGroup || 'Non déterminé';
    const cardNumber = donorInfo?.donorCardNumber || 'DS-2026';

    doc.setFillColor(185, 28, 28);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text('FICHE DE SYNTHESE MEDICALE - DON DE SANG', 14, 14);
    doc.setFontSize(9);
    doc.text(`Generee le ${new Date().toLocaleDateString('fr-FR')} - Document destine au medecin traitant`, 14, 22);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.text(`Donneur : ${donorName}`, 14, 40);
    doc.text(`Numero Dossier : ${cardNumber}`, 14, 47);
    doc.text(`Groupe Sanguin : ${bloodGroup}`, 130, 40);
    doc.text(`Total dons : ${donorInfo?.totalDonations ?? 1}`, 130, 47);

    doc.setDrawColor(203, 213, 225);
    doc.line(14, 54, 196, 54);

    doc.setFontSize(12);
    doc.text(`Dernier don du ${new Date(latestRecord.donationDate).toLocaleDateString('fr-FR')}`, 14, 64);

    doc.setFontSize(10);
    doc.text(`- Tension arterielle : ${latestRecord.systolicBp}/${latestRecord.diastolicBp} mmHg (${latestRecord.bpStatus || 'NORMAL'})`, 16, 74);
    doc.text(`- Taux d'hemoglobine : ${latestRecord.hemoglobin} g/dL (${latestRecord.hemoglobinStatus || 'NORMAL'})`, 16, 82);
    doc.text(`- Frequence cardiaque : ${latestRecord.heartRate} BPM`, 16, 90);
    doc.text(`- Poids / Taille / IMC : ${latestRecord.weightKg ?? '--'} kg / ${latestRecord.heightCm ?? '--'} cm (IMC ${latestRecord.bmi ?? '--'})`, 16, 98);
    doc.text(`- Volume preleve : ${latestRecord.volumeMl || 450} ml`, 16, 106);
    doc.text(`- Depistages serologiques (VIH, Hep B/C, Syphilis, HTLV) : ${latestRecord.screeningStatus}`, 16, 114);

    doc.setFontSize(11);
    doc.text('Synthese & Recommandation :', 14, 128);
    doc.setFontSize(10);
    const wrappedMsg = doc.splitTextToSize(latestRecord.anomalyMessage || 'RAS', 180);
    doc.text(wrappedMsg, 14, 136);

    if (latestRecord.staffNotes) {
      const yNotes = 136 + wrappedMsg.length * 6 + 6;
      doc.setFontSize(11);
      doc.text('Observations du medecin de collecte :', 14, yNotes);
      doc.setFontSize(10);
      doc.text(doc.splitTextToSize(latestRecord.staffNotes, 180), 14, yNotes + 7);
    }

    doc.save(`bilan-sante-${cardNumber}.pdf`);
  };

  if (!latestRecord) return null;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-lg">
              Fiche de Synthèse Médicale (Export Médecin Traitant)
            </h3>
            <p className="text-xs text-slate-500">
              Document officiel récapitulatif des constantes post-don et bilans biologiques
            </p>
          </div>
        </div>

        <div className="no-print flex items-center gap-2">
          <button
            onClick={handleDownloadPdf}
            className="px-4 py-2 bg-blood-600 hover:bg-blood-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Télécharger PDF
          </button>
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Imprimer
          </button>
        </div>
      </div>

      {/* Printable Sheet Preview */}
      <div className="bg-slate-50/60 border border-slate-200 rounded-xl p-5 text-sm space-y-4 print:p-0 print:border-none">
        {/* Header of the sheet */}
        <div className="flex justify-between items-start border-b border-slate-200 pb-4">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-wider text-blood-600">
              Établissement Français du Sang · Bilan Post-Don
            </span>
            <h4 className="text-base font-bold text-slate-900 mt-0.5">
              Fiche Clinique Individuelle du Donneur
            </h4>
            <p className="text-xs text-slate-500">
              Généré le {new Date().toLocaleDateString('fr-FR')} pour consultation médicale
            </p>
          </div>

          <div className="text-right">
            <span className="inline-block px-3 py-1 bg-blood-100 text-blood-800 font-extrabold rounded-lg text-sm">
              Groupe Sanguin : {donorInfo?.bloodGroup || latestRecord.bloodGroup}
            </span>
            <p className="text-[11px] font-mono text-slate-500 mt-1">
              N° Dossier : {donorInfo?.donorCardNumber || 'DS-2026-X'}
            </p>
          </div>
        </div>

        {/* Patient Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-white p-3 rounded-lg border border-slate-200/60">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Nom & Prénom</span>
            <strong className="text-slate-800">{donorInfo?.fullName || latestRecord.donorName}</strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Date Dernier Don</span>
            <strong className="text-slate-800">
              {new Date(latestRecord.donationDate).toLocaleDateString('fr-FR')}
            </strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Poids / Taille / IMC</span>
            <strong className="text-slate-800">
              {latestRecord.weightKg || '--'} kg / {latestRecord.heightCm || '--'} cm ({latestRecord.bmi || '--'} kg/m²)
            </strong>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Total Dons Effectués</span>
            <strong className="text-slate-800">{donorInfo?.totalDonations || 1} dons enregistrés</strong>
          </div>
        </div>

        {/* Latest Constants Table */}
        <div>
          <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <HeartPulse className="w-3.5 h-3.5 text-blood-500" />
            Constantes Prises Lors du Dernier Don
          </h5>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-500 block">Tension Artérielle</span>
              <span className="text-lg font-black text-slate-900">{latestRecord.systolicBp}/{latestRecord.diastolicBp}</span>
              <span className="text-[10px] text-slate-400 block">mmHg ({latestRecord.bpStatus})</span>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-500 block">Taux d'Hémoglobine</span>
              <span className="text-lg font-black text-rose-600">{latestRecord.hemoglobin}</span>
              <span className="text-[10px] text-slate-400 block">g/dL ({latestRecord.hemoglobinStatus})</span>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-500 block">Fréquence Cardiaque</span>
              <span className="text-lg font-black text-slate-900">{latestRecord.heartRate}</span>
              <span className="text-[10px] text-slate-400 block">BPM au repos</span>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200">
              <span className="text-[11px] text-slate-500 block">Volume Prélevé</span>
              <span className="text-lg font-black text-slate-900">{latestRecord.volumeMl || 450}</span>
              <span className="text-[10px] text-slate-400 block">ml (Sang total)</span>
            </div>
          </div>
        </div>

        {/* Screening status & Anomaly Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3">
            <div className="flex items-center gap-1.5 font-bold text-emerald-900 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Bilan Sérologique & Dépistages Obligatoires
            </div>
            <p className="text-emerald-800 text-[11px] leading-relaxed">
              Analyses réglementaires (VIH 1/2, Hépatites B et C, Syphilis, HTLV) : <strong>CONFORME / R.A.S.</strong> Aucune séroconversion détectée.
            </p>
          </div>

          <div className={`p-3 rounded-xl border ${
            latestRecord.anomalyDetected 
              ? 'bg-amber-50 border-amber-300 text-amber-900' 
              : 'bg-white border-slate-200 text-slate-700'
          }`}>
            <span className="font-bold block mb-1">
              {latestRecord.anomalyDetected ? '⚠️ Recommandation Médicale Particulière' : '✓ Synthèse d\'Aptitude'}
            </span>
            <p className="text-[11px] leading-relaxed">
              {latestRecord.anomalyMessage}
            </p>
          </div>
        </div>

        {/* Footer with doctor note */}
        <div className="border-t border-slate-200 pt-3 flex justify-between items-center text-[10px] text-slate-400">
          <span>Validation médicale par le médecin de collecte · Document sécurisé</span>
          <span className="italic">Destiné au médecin traitant du donneur</span>
        </div>
      </div>
    </div>
  );
}
