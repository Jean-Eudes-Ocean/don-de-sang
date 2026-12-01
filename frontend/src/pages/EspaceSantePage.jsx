import React, { useState, useEffect } from 'react';
import {
  Activity,
  Droplet,
  ShieldCheck,
  AlertTriangle,
  Download,
  Weight,
  CheckCircle2,
  HeartPulse,
  UserCheck,
  Lock
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CountdownTimer from '../components/CountdownTimer';
import HealthMetricsChart from '../components/HealthMetricsChart';
import DigitalDonorCard from '../components/DigitalDonorCard';
import MedicalSummaryPdf from '../components/MedicalSummaryPdf';

export default function EspaceSantePage({ onOpenAuth }) {
  const { user, isDonor } = useAuth();
  const [donorInfo, setDonorInfo] = useState(null);
  const [records, setRecords] = useState([]);
  const [latestRecord, setLatestRecord] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState(3);
  const [loading, setLoading] = useState(true);

  const donorId = user?.donorProfileId;

  useEffect(() => {
    if (donorId) {
      loadHealthData(donorId, selectedPeriod);
    } else {
      setLoading(false);
    }
  }, [donorId, selectedPeriod]);

  const loadHealthData = async (id, periodYears) => {
    setLoading(true);
    try {
      const [infoData, recordsData, latestData] = await Promise.all([
        api.getDonorDashboard(id).catch(() => null),
        api.getDonorHealthRecords(id, periodYears).catch(() => []),
        api.getLatestHealthRecord(id).catch(() => null)
      ]);

      setDonorInfo(infoData);
      setRecords(recordsData || []);
      setLatestRecord(latestData);
    } catch (err) {
      console.error('Erreur chargement données santé:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-14 h-14 bg-blood-50 text-blood-600 rounded-2xl flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">
          Connexion requise pour accéder à votre Bilan de Santé
        </h2>
        <p className="text-sm text-slate-600">
          Votre carnet de santé sanguin contient des données médicales personnelles protégées. Connectez-vous ou créez votre compte donneur pour y accéder.
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => onOpenAuth('login')}
            className="px-5 py-2.5 bg-blood-600 hover:bg-blood-700 text-white font-bold rounded-xl text-xs transition shadow-md"
          >
            Se connecter
          </button>
          <button
            onClick={() => onOpenAuth('register')}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs transition"
          >
            Créer un compte
          </button>
        </div>
      </div>
    );
  }

  if (user && !isDonor && !donorId) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
          <UserCheck className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">
          Connecté avec un compte {user.role.replace('ROLE_', '')}
        </h2>
        <p className="text-sm text-slate-600">
          Vous êtes actuellement connecté en tant que <strong>{user.firstName} {user.lastName}</strong>, qui ne possède pas de carnet de donneur personnel.
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => onOpenAuth('login')}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs transition"
          >
            Se connecter avec un compte donneur
          </button>
        </div>
      </div>
    );
  }

  const bpBadge = (() => {
    if (!latestRecord) return { label: 'EN ATTENTE', cls: 'bg-slate-100 text-slate-600' };
    if (latestRecord.bpStatus === 'HIGH') return { label: 'ÉLEVÉE', cls: 'bg-rose-100 text-rose-800' };
    if (latestRecord.bpStatus === 'PREHYPERTENSION') return { label: 'LIMITE', cls: 'bg-amber-100 text-amber-800' };
    return { label: latestRecord.bpStatus || 'OPTIMAL', cls: 'bg-emerald-100 text-emerald-800' };
  })();

  const hbBadge = (() => {
    if (!latestRecord) return { label: 'EN ATTENTE', cls: 'bg-slate-100 text-slate-600' };
    if (latestRecord.hemoglobinStatus === 'LOW') return { label: 'BAS (Repos)', cls: 'bg-amber-100 text-amber-800' };
    if (latestRecord.hemoglobinStatus === 'HIGH') return { label: 'ÉLEVÉ', cls: 'bg-amber-100 text-amber-800' };
    return { label: 'CONFORME', cls: 'bg-emerald-100 text-emerald-800' };
  })();

  const hrBadge = (() => {
    if (!latestRecord) return { label: 'EN ATTENTE', cls: 'bg-slate-100 text-slate-600' };
    if (latestRecord.heartRateStatus === 'LOW') return { label: 'BAS (<50)', cls: 'bg-amber-100 text-amber-800' };
    if (latestRecord.heartRateStatus === 'HIGH') return { label: 'ÉLEVÉ (>100)', cls: 'bg-rose-100 text-rose-800' };
    return { label: 'RÉGULIER', cls: 'bg-emerald-100 text-emerald-800' };
  })();

  const weightBadge = (() => {
    if (!latestRecord) return { label: 'EN ATTENTE', cls: 'bg-slate-100 text-slate-600' };
    if (latestRecord.weightStatus === 'UNDERWEIGHT') return { label: 'SOUS SEUIL (<50kg)', cls: 'bg-rose-100 text-rose-800' };
    return { label: 'APTE', cls: 'bg-emerald-100 text-emerald-800' };
  })();

  const isScreeningOk = !latestRecord || latestRecord.screeningStatus === 'CONFORME_RAS';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Espace Bilan de Santé & Prévention
          </span>
          <h1 className="text-3xl font-black text-slate-900 mt-2 flex flex-wrap items-center gap-2">
            Carnet de Santé Sanguin
            <span className="text-base font-bold text-blood-600 bg-blood-50 px-3 py-1 rounded-full border border-blood-200">
              Groupe {donorInfo?.bloodGroup || user?.bloodGroup || 'Non déterminé'}
            </span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Donneur : <strong>{donorInfo?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`}</strong> · N° {donorInfo?.donorCardNumber || user?.donorCardNumber || '--'}
          </p>
        </div>

        <div className="no-print flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Imprimer la page
          </button>
        </div>
      </div>

      {/* 1. INDICATEUR D'APTITUDE AU DON : COMPTE A REBOURS */}
      <CountdownTimer
        isEligible={donorInfo?.isEligible ?? true}
        daysUntilNextDonation={donorInfo?.daysUntilNextDonation || 0}
        nextEligibleDate={donorInfo?.nextEligibleDate}
        lastDonationDate={donorInfo?.lastDonationDate}
      />

      {/* 2. ALERTE ANOMALIE SI UNE CONSTANTE SORT DES NORMES */}
      {latestRecord?.anomalyDetected && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-xl shadow-sm flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-amber-900 text-sm">
              Alerte de Constance Médicale - Recommandation Personnalisée
            </h4>
            <p className="text-xs text-amber-800 leading-relaxed">
              {latestRecord.anomalyMessage}
            </p>
            <p className="text-[11px] text-amber-700 italic">
              Un repos ou une consultation avec votre médecin traitant est conseillé avant votre prochaine collecte.
            </p>
          </div>
        </div>
      )}

      {/* 3. 4 KEY MEDICAL METRICS CARDS (Post-Don) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1: Blood Pressure */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Tension Artérielle</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <HeartPulse className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900">
              {latestRecord ? `${latestRecord.systolicBp}/${latestRecord.diastolicBp}` : '--/--'}
            </span>
            <span className="text-xs text-slate-400 font-semibold">mmHg</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Plage normale: &lt; 130/85</span>
            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${bpBadge.cls}`}>
              {bpBadge.label}
            </span>
          </div>
        </div>

        {/* Metric 2: Hemoglobin (g/dL) */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Taux d'Hémoglobine</span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <Droplet className="w-4 h-4 fill-rose-600" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-rose-600">
              {latestRecord ? latestRecord.hemoglobin : '--'}
            </span>
            <span className="text-xs text-slate-400 font-semibold">g/dL</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Dépistage anémie: &ge; 12.0</span>
            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${hbBadge.cls}`}>
              {hbBadge.label}
            </span>
          </div>
        </div>

        {/* Metric 3: Heart Rate */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Fréquence Cardiaque</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900">
              {latestRecord ? latestRecord.heartRate : '--'}
            </span>
            <span className="text-xs text-slate-400 font-semibold">BPM</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Repos (50 - 100)</span>
            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${hrBadge.cls}`}>
              {hrBadge.label}
            </span>
          </div>
        </div>

        {/* Metric 4: Poids & IMC */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500">Poids & Indice IMC</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Weight className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900">
              {latestRecord?.weightKg ?? '--'} <span className="text-xs font-normal text-slate-400">kg</span>
            </span>
            <span className="text-xs font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded ml-1">
              IMC {latestRecord?.bmi ?? '--'}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">Poids min légal : 50 kg</span>
            <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${weightBadge.cls}`}>
              {weightBadge.label}
            </span>
          </div>
        </div>
      </div>

      {/* 4. BILAN SÉROLOGIQUE DE BASE */}
      <div className={`rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border ${
        !latestRecord
          ? 'bg-slate-50 border-slate-200'
          : isScreeningOk
          ? 'bg-emerald-500/10 border-emerald-300'
          : 'bg-amber-50 border-amber-300'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl text-white shadow-md ${
            !latestRecord ? 'bg-slate-500' : isScreeningOk ? 'bg-emerald-600 shadow-emerald-500/20' : 'bg-amber-600'
          }`}>
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-900 text-sm">
              Bilan Biologique de Base & Dépistages Obligatoires
            </h4>
            <p className="text-xs text-slate-600 mt-0.5">
              Analyses sérologiques réglementaires : Hépatite B, Hépatite C, VIH 1/2, Syphilis, HTLV.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1.5 rounded-xl text-white font-extrabold text-xs shadow-sm flex items-center gap-1.5 ${
            !latestRecord ? 'bg-slate-500' : isScreeningOk ? 'bg-emerald-600' : 'bg-amber-600'
          }`}>
            <CheckCircle2 className="w-4 h-4" />
            {!latestRecord
              ? 'Aucun bilan enregistré'
              : latestRecord.screeningStatus === 'CONFORME_RAS'
              ? 'Statut : Conforme / R.A.S.'
              : `Statut : ${latestRecord.screeningStatus}`}
          </span>
        </div>
      </div>

      {/* 5. HISTORIQUE INTERACTIF */}
      <HealthMetricsChart
        records={records}
        selectedPeriod={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
      />

      {/* 6. CARTE DE DONNEUR NUMÉRIQUE & EXPORT FICHE MÉDECIN */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <span className="text-[10px] uppercase font-bold tracking-wider text-blood-600 bg-blood-50 px-2.5 py-0.5 rounded">
              Carnet de Santé de Sang
            </span>
            <h3 className="font-bold text-slate-900 text-base mt-1">
              Carte de Donneur Numérique
            </h3>
            <p className="text-xs text-slate-500">
              Groupe sanguin confirmé avec QR code individuel sécurisé.
            </p>
          </div>

          <DigitalDonorCard donorInfo={donorInfo} />
        </div>

        <div className="lg:col-span-7">
          {loading ? (
            <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center text-xs text-slate-400">
              Chargement de la fiche médicale...
            </div>
          ) : latestRecord ? (
            <MedicalSummaryPdf
              donorInfo={donorInfo}
              latestRecord={latestRecord}
              allRecords={records}
            />
          ) : (
            <div className="bg-white rounded-2xl p-8 border border-dashed border-slate-200 text-center text-xs text-slate-500">
              Votre fiche de synthèse médicale sera générée automatiquement après votre premier don validé par un médecin.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
