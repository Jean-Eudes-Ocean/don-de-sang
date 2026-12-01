import React, { useState, useEffect, useMemo } from 'react';
import {
  MapPin,
  Calendar,
  Clock,
  Search,
  CheckCircle2,
  AlertCircle,
  QrCode,
  ArrowRight,
  Truck,
  Building2,
  X,
  Trash2,
  Lock
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import DriveCapacityGauge from '../components/DriveCapacityGauge';

function buildTimeSlots(startTime, endTime) {
  if (!startTime || !endTime) {
    return ['09:30:00', '10:00:00', '10:30:00', '11:15:00', '14:00:00', '15:30:00'];
  }
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  let cur = sh * 60 + sm;
  const end = eh * 60 + em;
  const slots = [];
  while (cur <= end - 30 && slots.length < 12) {
    const h = String(Math.floor(cur / 60)).padStart(2, '0');
    const m = String(cur % 60).padStart(2, '0');
    slots.push(`${h}:${m}:00`);
    cur += 45;
  }
  return slots.length > 0 ? slots : [`${startTime.slice(0, 5)}:00`];
}

export default function CollectesPage({ onOpenAuth }) {
  const { user, isDonor } = useAuth();
  const [drives, setDrives] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [bookingDrive, setBookingDrive] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('10:00:00');
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadDrives();
  }, [selectedCity]);

  useEffect(() => {
    if (user?.donorProfileId) {
      loadDonorAppointments(user.donorProfileId);
    } else {
      setAppointments([]);
    }
  }, [user?.donorProfileId]);

  const loadDrives = () => {
    setLoading(true);
    api.getUpcomingDrives(selectedCity)
      .then((data) => setDrives(data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const loadDonorAppointments = (donorId) => {
    api.getDonorAppointments(donorId)
      .then((data) => setAppointments(data || []))
      .catch(() => setAppointments([]));
  };

  const filteredDrives = drives.filter((d) => {
    if (filterType === 'FIXED') return d.center.type === 'FIXED';
    if (filterType === 'MOBILE') return d.center.type === 'MOBILE';
    return true;
  });

  const availableSlots = useMemo(() => {
    if (!bookingDrive) return [];
    return buildTimeSlots(bookingDrive.startTime, bookingDrive.endTime);
  }, [bookingDrive]);

  const handleOpenBooking = (drive) => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    const slots = buildTimeSlots(drive.startTime, drive.endTime);
    setBookingDrive(drive);
    setSelectedSlot(slots[0] || '10:00:00');
    setBookingSuccess(null);
    setBookingError(null);
  };

  const handleConfirmBooking = async () => {
    if (!bookingDrive) return;
    setSubmitting(true);
    setBookingError(null);

    try {
      if (!user?.donorProfileId) {
        throw new Error('Veuillez vous connecter avec un compte donneur pour réserver un créneau.');
      }

      const res = await api.bookAppointment(user.donorProfileId, bookingDrive.id, selectedSlot);
      setBookingSuccess(res);
      loadDrives();
      loadDonorAppointments(user.donorProfileId);
    } catch (err) {
      setBookingError(err.message || 'Erreur lors de la réservation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    try {
      await api.cancelAppointment(appointmentId);
      loadDrives();
      if (user?.donorProfileId) {
        loadDonorAppointments(user.donorProfileId);
      }
    } catch (err) {
      alert(err.message || "Impossible d'annuler le rendez-vous.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-wider text-blood-600 bg-blood-50 px-3 py-1 rounded-full">
            Organisation des Collectes
          </span>
          <h1 className="text-3xl font-black text-slate-900 mt-2">
            Collectes Mobiles & Centres Fixes
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Consultez les plages horaires, l'état des jauges en temps réel et réservez votre créneau avec QR Code.
          </p>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filtrer par ville (ex: Paris, Lyon)..."
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blood-500 font-medium"
            />
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              onClick={() => setFilterType('ALL')}
              className={`px-3 py-1.5 rounded-lg transition ${
                filterType === 'ALL' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-600'
              }`}
            >
              Toutes
            </button>
            <button
              onClick={() => setFilterType('FIXED')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${
                filterType === 'FIXED' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-600'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              Fixes
            </button>
            <button
              onClick={() => setFilterType('MOBILE')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1 ${
                filterType === 'MOBILE' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-600'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              Mobiles
            </button>
          </div>
        </div>
      </div>

      {/* Mes Rendez-vous (Donneur connecté) */}
      {isDonor && appointments.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <QrCode className="w-4 h-4 text-blood-600" />
              Mes Rendez-vous ({appointments.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {appointments.map((app) => (
              <div key={app.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono font-bold text-blood-700">{app.qrCode}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      app.status === 'CONFIRMED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : app.status === 'CANCELLED'
                        ? 'bg-slate-200 text-slate-600'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {app.status}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900">{app.driveTitle}</p>
                  <p className="text-slate-500">
                    {app.centerName} · {new Date(app.driveDate).toLocaleDateString('fr-FR')} à {app.slotTime?.slice(0, 5)}
                  </p>
                </div>

                {app.status === 'CONFIRMED' && (
                  <button
                    onClick={() => handleCancelAppointment(app.id)}
                    className="self-start mt-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-[11px] flex items-center gap-1 transition"
                  >
                    <Trash2 className="w-3 h-3" />
                    Annuler ce rendez-vous
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Drives Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 text-sm">
          Recherche des collectes en cours...
        </div>
      ) : filteredDrives.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-slate-200">
          <MapPin className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="font-bold text-slate-700">Aucune collecte trouvée pour cette recherche</h3>
          <p className="text-xs text-slate-400 mt-1">Essayez de retirer les filtres ou de changer de ville.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDrives.map((drive) => {
            const isMobile = drive.center.type === 'MOBILE';
            const isFull = drive.status === 'FULL' || drive.currentBookings >= drive.maxCapacity;

            return (
              <div
                key={drive.id}
                className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-blood-300 transition-all flex flex-col justify-between space-y-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                      isMobile
                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                        : 'bg-blue-100 text-blue-800 border border-blue-200'
                    }`}>
                      {isMobile ? <Truck className="w-3 h-3" /> : <Building2 className="w-3 h-3" />}
                      {isMobile ? 'Collecte Mobile' : 'Centre Permanent'}
                    </span>

                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-blood-500" />
                      {new Date(drive.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base leading-snug">
                    {drive.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-700 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-blood-500 flex-shrink-0" />
                    {drive.center.name} ({drive.center.city})
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 pl-4 truncate">
                    {drive.center.address}
                  </p>

                  <div className="flex items-center gap-2 text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Plage horaire : <strong>{drive.startTime.slice(0, 5)} - {drive.endTime.slice(0, 5)}</strong></span>
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <DriveCapacityGauge
                    currentBookings={drive.currentBookings}
                    maxCapacity={drive.maxCapacity}
                    status={drive.status}
                  />

                  <button
                    onClick={() => handleOpenBooking(drive)}
                    disabled={isFull}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm ${
                      isFull
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-blood-600 hover:bg-blood-700 text-white shadow-blood-600/20'
                    }`}
                  >
                    {isFull ? (
                      'Collecte Complète'
                    ) : (
                      <>
                        <span>Réserver un Créneau</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* BOOKING MODAL */}
      {bookingDrive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative">
            <button
              onClick={() => setBookingDrive(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {bookingSuccess ? (
              <div className="text-center space-y-4 py-2">
                <div className="w-14 h-14 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900">Rendez-vous Confirmé !</h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Présentez ce QR Code à l'accueil pour valider votre arrivée en 3 secondes.
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 inline-block">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(bookingSuccess.qrCode)}&color=0f172a`}
                    alt="QR Code Rendez-vous"
                    className="w-32 h-32 mx-auto rounded-lg"
                  />
                  <p className="text-xs font-mono font-bold text-blood-600 mt-2">
                    {bookingSuccess.qrCode}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-700 text-left space-y-1">
                  <div><strong>Collecte :</strong> {bookingSuccess.driveTitle}</div>
                  <div><strong>Lieu :</strong> {bookingSuccess.centerName} ({bookingSuccess.centerCity})</div>
                  <div><strong>Date & Heure :</strong> {new Date(bookingSuccess.driveDate).toLocaleDateString('fr-FR')} à {bookingSuccess.slotTime.slice(0, 5)}</div>
                  <div><strong>Donneur :</strong> {bookingSuccess.donorName} ({bookingSuccess.donorBloodGroup})</div>
                </div>

                <button
                  onClick={() => setBookingDrive(null)}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition"
                >
                  Terminer
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-blood-600 bg-blood-50 px-2 py-0.5 rounded">
                    Réservation Express
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">
                    {bookingDrive.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {bookingDrive.center.name} · {new Date(bookingDrive.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </p>
                </div>

                {!user && (
                  <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                      Connectez-vous pour confirmer votre réservation.
                    </span>
                    <button
                      type="button"
                      onClick={() => { setBookingDrive(null); onOpenAuth('login'); }}
                      className="underline font-bold whitespace-nowrap"
                    >
                      Connexion
                    </button>
                  </div>
                )}

                {bookingError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Sélectionnez votre créneau horaire :
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-2 rounded-xl text-xs font-semibold transition border ${
                          selectedSlot === slot
                            ? 'bg-blood-600 text-white border-blood-600 shadow-md shadow-blood-600/20'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {slot.slice(0, 5)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-500 leading-relaxed">
                  💡 <strong>Consignes avant don :</strong> Pensez à bien vous hydrater (au moins 500ml d'eau ou jus), ne venez pas à jeun, et munissez-vous d'une pièce d'identité.
                </div>

                <button
                  onClick={handleConfirmBooking}
                  disabled={submitting}
                  className="w-full py-3 bg-blood-600 hover:bg-blood-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition shadow-lg shadow-blood-600/30 flex items-center justify-center gap-2"
                >
                  <QrCode className="w-4 h-4" />
                  {submitting ? 'Validation en cours...' : `Confirmer pour ${selectedSlot.slice(0, 5)} & Obtenir mon QR Code`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
