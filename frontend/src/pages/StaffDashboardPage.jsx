import React, { useState, useEffect } from 'react';
import {
  Shield,
  QrCode,
  Activity,
  Users,
  TrendingUp,
  Heart,
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  Calendar,
  Plus,
  Minus,
  ClipboardList
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import QrCodeScannerModal from '../components/QrCodeScannerModal';

export default function StaffDashboardPage({ onOpenAuth }) {
  const { user, isStaff } = useAuth();
  const [stats, setStats] = useState(null);
  const [donors, setDonors] = useState([]);
  const [drives, setDrives] = useState([]);
  const [centers, setCenters] = useState([]);
  const [selectedDriveId, setSelectedDriveId] = useState('');
  const [driveAppointments, setDriveAppointments] = useState([]);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form state for entering post-donation medical metrics
  const [donorId, setDonorId] = useState('');
  const [donationDate, setDonationDate] = useState(new Date().toISOString().slice(0, 10));
  const [systolicBp, setSystolicBp] = useState(120);
  const [diastolicBp, setDiastolicBp] = useState(80);
  const [hemoglobin, setHemoglobin] = useState(14.5);
  const [heartRate, setHeartRate] = useState(72);
  const [weightKg, setWeightKg] = useState(74.0);
  const [heightCm, setHeightCm] = useState(178.0);
  const [volumeMl, setVolumeMl] = useState(450);
  const [screeningStatus, setScreeningStatus] = useState('CONFORME_RAS');
  const [staffNotes, setStaffNotes] = useState('Prélèvement fluide, donneur en excellente condition.');

  const [recordSavedResult, setRecordSavedResult] = useState(null);
  const [recordSaving, setRecordSaving] = useState(false);
  const [recordError, setRecordError] = useState(null);

  // Create blood drive form state
  const [showCreateDrive, setShowCreateDrive] = useState(false);
  const [newDriveTitle, setNewDriveTitle] = useState('');
  const [newDriveCenterId, setNewDriveCenterId] = useState('');
  const [newDriveDate, setNewDriveDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [newDriveStart, setNewDriveStart] = useState('09:00');
  const [newDriveEnd, setNewDriveEnd] = useState('17:00');
  const [newDriveCapacity, setNewDriveCapacity] = useState(60);
  const [newDriveDesc, setNewDriveDesc] = useState('');
  const [driveCreateMsg, setDriveCreateMsg] = useState(null);

  useEffect(() => {
    if (isStaff) {
      loadStaffData();
    } else {
      setLoading(false);
    }
  }, [isStaff]);

  useEffect(() => {
    if (isStaff && selectedDriveId) {
      api.getDriveAppointments(selectedDriveId)
        .then((data) => setDriveAppointments(data || []))
        .catch(() => setDriveAppointments([]));
    }
  }, [isStaff, selectedDriveId]);

  const loadStaffData = async () => {
    setLoading(true);
    try {
      const [statsData, donorsData, drivesData, centersData] = await Promise.all([
        api.getDashboardStats(),
        api.getAllDonors(),
        api.getUpcomingDrives(),
        api.getAllCenters()
      ]);
      setStats(statsData);
      setDonors(donorsData || []);
      if (donorsData?.length > 0 && !donorId) {
        setDonorId(String(donorsData[0].id));
      }
      setDrives(drivesData || []);
      if (drivesData?.length > 0 && !selectedDriveId) {
        setSelectedDriveId(String(drivesData[0].id));
      }
      setCenters(centersData || []);
      if (centersData?.length > 0 && !newDriveCenterId) {
        setNewDriveCenterId(String(centersData[0].id));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!isStaff) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
          <Shield className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">
          Espace Réservé au Personnel Médical & Administrateurs
        </h2>
        <p className="text-sm text-slate-600">
          La saisie des constantes post-don, la validation QR et la gestion des stocks nécessitent un compte <strong>STAFF</strong> ou <strong>ADMIN</strong>.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => onOpenAuth('login')}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition shadow-md"
          >
            Se connecter avec un compte médical
          </button>
        </div>
      </div>
    );
  }

  const handleCreateRecord = async (e) => {
    e.preventDefault();
    if (!donorId) {
      setRecordError('Veuillez sélectionner un donneur.');
      return;
    }
    setRecordSaving(true);
    setRecordError(null);
    setRecordSavedResult(null);

    try {
      const res = await api.createHealthRecord({
        donorId: Number(donorId),
        donationDate,
        systolicBp: Number(systolicBp),
        diastolicBp: Number(diastolicBp),
        hemoglobin: Number(hemoglobin),
        heartRate: Number(heartRate),
        weightKg: Number(weightKg),
        heightCm: Number(heightCm),
        volumeMl: Number(volumeMl),
        screeningStatus,
        staffNotes
      });

      setRecordSavedResult(res);
      loadStaffData();
    } catch (err) {
      setRecordError(err.message || "Erreur lors de l'enregistrement médical.");
    } finally {
      setRecordSaving(false);
    }
  };

  const handleAdjustStock = async (stock, delta) => {
    const nextUnits = Math.max(0, stock.unitsAvailable + delta);
    try {
      await api.updateStock(stock.id, nextUnits, null);
      loadStaffData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateDrive = async (e) => {
    e.preventDefault();
    setDriveCreateMsg(null);
    try {
      await api.createDrive(
        {
          title: newDriveTitle,
          description: newDriveDesc,
          date: newDriveDate,
          startTime: `${newDriveStart}:00`,
          endTime: `${newDriveEnd}:00`,
          maxCapacity: Number(newDriveCapacity)
        },
        Number(newDriveCenterId)
      );
      setDriveCreateMsg('Collecte créée avec succès.');
      setNewDriveTitle('');
      setNewDriveDesc('');
      setShowCreateDrive(false);
      loadStaffData();
    } catch (err) {
      setDriveCreateMsg(err.message || 'Erreur lors de la création.');
    }
  };

  const handleQuickCheckIn = async (appointmentId) => {
    try {
      await api.checkIn({ appointmentId });
      const data = await api.getDriveAppointments(selectedDriveId);
      setDriveAppointments(data || []);
    } catch (err) {
      alert(err.message);
    }
  };

  const monthlyChartData = Object.entries(stats?.donationsByMonth || {}).map(([month, count]) => ({
    month,
    dons: count
  }));

  const coveredCities = [...new Set(centers.map((c) => c.city))].join(', ') || '--';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase font-extrabold tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Espace Médical & Administration
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Session : <strong>{user.firstName} {user.lastName}</strong> ({user.role.replace('ROLE_', '')})
            </span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 mt-2">
            Supervision des Collectes & Constantes Médicales
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Validez la présence des donneurs par QR code, enregistrez les constantes post-don et pilotez les stocks en direct.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowCreateDrive(!showCreateDrive)}
            className="px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-xs transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle Collecte</span>
          </button>
          <button
            onClick={() => setScannerOpen(true)}
            className="px-5 py-3 bg-blood-600 hover:bg-blood-700 text-white rounded-2xl font-bold text-xs transition shadow-lg shadow-blood-600/30 flex items-center gap-2"
          >
            <QrCode className="w-5 h-5" />
            <span>Valideur de Présence (Scan QR)</span>
          </button>
        </div>
      </div>

      {/* Create Drive Form */}
      {showCreateDrive && (
        <form onSubmit={handleCreateDrive} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base">Planifier une Nouvelle Collecte</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Titre</label>
              <input
                type="text"
                required
                value={newDriveTitle}
                onChange={(e) => setNewDriveTitle(e.target.value)}
                placeholder="Ex: Collecte Hôtel de Ville"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Centre / Lieu</label>
              <select
                value={newDriveCenterId}
                onChange={(e) => setNewDriveCenterId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              >
                {centers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.city})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Capacité max (places)</label>
              <input
                type="number"
                min="5"
                required
                value={newDriveCapacity}
                onChange={(e) => setNewDriveCapacity(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={newDriveDate}
                onChange={(e) => setNewDriveDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Heure début</label>
              <input
                type="time"
                required
                value={newDriveStart}
                onChange={(e) => setNewDriveStart(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Heure fin</label>
              <input
                type="time"
                required
                value={newDriveEnd}
                onChange={(e) => setNewDriveEnd(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <div className="text-xs">
            <label className="block font-bold text-slate-700 mb-1">Description</label>
            <input
              type="text"
              value={newDriveDesc}
              onChange={(e) => setNewDriveDesc(e.target.value)}
              placeholder="Informations pratiques pour les donneurs..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>
          {driveCreateMsg && <p className="text-xs font-semibold text-emerald-700">{driveCreateMsg}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreateDrive(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold">
              Annuler
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-blood-600 text-white text-xs font-bold">
              Publier la collecte
            </button>
          </div>
        </form>
      )}

      {/* 1. STATISTIQUES & REPORTING CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">Taux Remplissage Collectes</span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-slate-900">
              {loading ? '...' : `${stats?.urgentCallsConversionRate ?? 0}%`}
            </span>
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-2">
            {stats?.activeUrgentCallsCount ?? 0} groupe(s) en alerte stock
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">Engagement & Fidélisation</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-slate-900">
              {loading ? '...' : `${stats?.donorEngagementRate ?? 0}%`}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            {stats?.totalDonors ?? 0} donneur(s) inscrits (2+ dons)
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">Total Dons Effectués</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Heart className="w-4 h-4 fill-emerald-600" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-slate-900">
              {stats?.totalDonationsCompleted ?? 0}
            </span>
            <span className="text-xs text-slate-400">bilans validés</span>
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-2">
            ~{(stats?.totalDonationsCompleted ?? 0) * 3} vies sauvées estimées
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">Collectes Actives</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-slate-900">
              {stats?.totalDrives ?? 0}
            </span>
            <span className="text-xs text-slate-400">collectes</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2 truncate">
            Villes : {coveredCities}
          </p>
        </div>
      </div>

      {/* 2. MAIN SECTION: SAISIE DES CONSTANTES POST-DON & STOCKS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form: Post-Donation Constants Entry */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-[10px] uppercase font-bold tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded">
              Saisie Médicale Immédiate
            </span>
            <h3 className="font-black text-slate-900 text-lg mt-1 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blood-600" />
              Saisie des Constantes Post-Don
            </h3>
            <p className="text-xs text-slate-500">
              Met à jour l'historique du donneur, calcule l'IMC, vérifie les anomalies, incrémente le stock si conforme et réenclenche le délai de 56 jours.
            </p>
          </div>

          {recordSavedResult && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Constantes enregistrées avec succès !</span>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Donneur : <strong>{recordSavedResult.donorName}</strong> · Tension {recordSavedResult.systolicBp}/{recordSavedResult.diastolicBp} · Hb {recordSavedResult.hemoglobin} g/dL · IMC {recordSavedResult.bmi} ({recordSavedResult.anomalyMessage})
              </p>
            </div>
          )}

          {recordError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>{recordError}</span>
            </div>
          )}

          <form onSubmit={handleCreateRecord} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Donneur sélectionné ({donors.length} enregistrés)
                </label>
                <select
                  value={donorId}
                  onChange={(e) => setDonorId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blood-500"
                >
                  {donors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName} ({d.bloodGroup} · {d.donorCardNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Date du Don
                </label>
                <input
                  type="date"
                  value={donationDate}
                  onChange={(e) => setDonationDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blood-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Systolique (mmHg)</label>
                <input
                  type="number"
                  value={systolicBp}
                  onChange={(e) => setSystolicBp(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Diastolique (mmHg)</label>
                <input
                  type="number"
                  value={diastolicBp}
                  onChange={(e) => setDiastolicBp(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Hémoglobine (g/dL)</label>
                <input
                  type="number"
                  step="0.1"
                  value={hemoglobin}
                  onChange={(e) => setHemoglobin(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-rose-600"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Pouls (BPM)</label>
                <input
                  type="number"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Poids (kg)</label>
                <input
                  type="number"
                  step="0.5"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Taille (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Volume (ml)</label>
                <input
                  type="number"
                  value={volumeMl}
                  onChange={(e) => setVolumeMl(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Bilan sérologique</label>
                <select
                  value={screeningStatus}
                  onChange={(e) => setScreeningStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                >
                  <option value="CONFORME_RAS">Conforme / R.A.S.</option>
                  <option value="EN_ATTENTE">En attente labo</option>
                  <option value="NON_CONFORME">Non conforme</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Observations Cliniques & Remarques
              </label>
              <textarea
                rows={2}
                value={staffNotes}
                onChange={(e) => setStaffNotes(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={recordSaving}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              {recordSaving ? 'Enregistrement...' : 'Enregistrer le Don & Mettre à Jour le Dossier Médical'}
            </button>
          </form>
        </div>

        {/* Right Column: Blood Stocks Management + Monthly Chart */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-sm">
                Pilotage des Réserves Hospitalières
              </h3>
              <span className="text-[11px] text-slate-400 font-mono">PostgreSQL Live</span>
            </div>

            <div className="space-y-2">
              {(stats?.bloodStocks || []).map((s) => {
                const isCritical = s.status === 'CRITICAL';
                const isLow = s.status === 'LOW';

                return (
                  <div
                    key={s.id}
                    className="p-2.5 rounded-xl border flex items-center justify-between text-xs transition bg-slate-50/60"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 font-black text-slate-800 flex items-center justify-center shadow-sm">
                        {s.bloodGroup.replace('_POS', '+').replace('_NEG', '-')}
                      </span>
                      <div>
                        <span className="font-bold text-slate-800 block">
                          {s.unitsAvailable} poches
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Seuil : {s.safetyThreshold}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(s, -1)}
                        className="p-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100"
                        title="Retirer 1 poche"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(s, 1)}
                        className="p-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100"
                        title="Ajouter 1 poche"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        isCritical
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : isLow
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      }`}>
                        {s.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Donations BarChart */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-3">
            <h3 className="font-extrabold text-slate-900 text-sm">
              Dons Validés (6 derniers mois)
            </h3>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" fontSize={11} stroke="#94a3b8" tickLine={false} />
                  <YAxis allowDecimals={false} fontSize={11} stroke="#94a3b8" tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="dons" name="Dons validés" fill="#e11d48" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 3. FILE D'ATTENTE DES RENDEZ-VOUS PAR COLLECTE */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-blood-600" />
            <h3 className="font-extrabold text-slate-900 text-base">
              Inscrits & Check-in par Collecte
            </h3>
          </div>
          <select
            value={selectedDriveId}
            onChange={(e) => setSelectedDriveId(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
          >
            {drives.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title} ({new Date(d.date).toLocaleDateString('fr-FR')})
              </option>
            ))}
          </select>
        </div>

        {driveAppointments.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            Aucun rendez-vous enregistré pour cette collecte.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {driveAppointments.map((app) => (
              <div key={app.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">
                    {app.donorName} ({app.donorBloodGroup})
                  </p>
                  <p className="text-slate-500 font-mono text-[11px]">
                    {app.qrCode} · {app.slotTime?.slice(0, 5)}
                  </p>
                </div>
                {app.status === 'CONFIRMED' ? (
                  <button
                    onClick={() => handleQuickCheckIn(app.id)}
                    className="px-2.5 py-1.5 bg-blood-600 hover:bg-blood-700 text-white font-bold rounded-lg text-[11px]"
                  >
                    Valider arrivée
                  </button>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    {app.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Code Scanner Modal */}
      <QrCodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onCheckInSuccess={(res) => {
          if (res.donorId) setDonorId(String(res.donorId));
          if (selectedDriveId) {
            api.getDriveAppointments(selectedDriveId)
              .then((data) => setDriveAppointments(data || []))
              .catch(() => {});
          }
        }}
      />
    </div>
  );
}
