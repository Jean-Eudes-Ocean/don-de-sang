import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  Activity, 
  Award, 
  Users, 
  ArrowRight, 
  AlertTriangle, 
  Clock, 
  Droplet,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function HomePage({ setActivePage, onOpenAuth }) {
  const { user, isStaff } = useAuth();
  const [stocks, setStocks] = useState([]);
  const [loadingStocks, setLoadingStocks] = useState(true);

  useEffect(() => {
    api.getBloodStocks()
      .then(data => setStocks(data || []))
      .catch(err => console.error("Erreur chargement stocks:", err))
      .finally(() => setLoadingStocks(false));
  }, []);

  const urgentStocks = stocks.filter(s => s.urgentCallActive);

  return (
    <div className="space-y-16 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blood-500/10 via-white to-slate-50 pt-12 pb-20 border-b border-slate-200/60">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blood-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -left-20 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Title & CTAs */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blood-100 border border-blood-200 text-blood-800 text-xs font-bold tracking-wide">
                <Heart className="w-3.5 h-3.5 fill-blood-600 text-blood-600 animate-pulse" />
                <span>1 don de sang = 3 vies sauvées en 1 heure</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
                Donnez votre sang, <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blood-600 via-rose-600 to-amber-600">
                  suivez votre santé.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                Trouvez facilement une collecte mobile ou fixe près de chez vous, réservez votre créneau avec un QR Code, et accédez à votre <strong>Espace Bilan de Santé</strong> avec suivi de vos constantes (tension, hémoglobine) et votre carte de donneur numérique.
              </p>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <button
                  onClick={() => setActivePage('collectes')}
                  className="w-full sm:w-auto px-6 py-3.5 bg-blood-600 hover:bg-blood-700 text-white rounded-2xl font-bold text-sm transition-all duration-300 shadow-lg shadow-blood-600/30 flex items-center justify-center gap-2 group"
                >
                  <MapPin className="w-4 h-4 group-hover:animate-bounce" />
                  Trouver une Collecte & Réserver
                  <ArrowRight className="w-4 h-4 ml-1 transition group-hover:translate-x-1" />
                </button>

                <button
                  onClick={() => {
                    if (user) {
                      setActivePage(isStaff ? 'staff' : 'sante');
                    } else {
                      onOpenAuth('login', 'sante');
                    }
                  }}
                  className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-2xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  <Activity className="w-4 h-4 text-emerald-600" />
                  Consulter mon Bilan de Santé
                </button>
              </div>

              {/* Social proof pills */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Délai légal de 56j garanti</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Analyses sérologiques certifiées</span>
                </div>
                <div className="flex items-center gap-2">
                  <Droplet className="w-4 h-4 text-blood-500" />
                  <span>Carte de donneur dématérialisée</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Stock Status Card */}
            <div className="lg:col-span-5">
              <div className="bg-white/90 backdrop-blur-xl rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-200/80 relative">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-blood-100 flex items-center justify-center text-blood-600">
                      <Droplet className="w-5 h-5 fill-blood-600" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">Réserves Nationales de Sang</h3>
                      <p className="text-xs text-slate-500">Mise à jour en temps réel (PostgreSQL)</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping"></span>
                    Direct
                  </span>
                </div>

                {/* Blood Group Grid */}
                <div className="grid grid-cols-4 gap-2.5 mb-5">
                  {loadingStocks ? (
                    <div className="col-span-4 text-center py-6 text-xs text-slate-400">
                      Chargement des stocks...
                    </div>
                  ) : (
                    stocks.map((stock) => {
                      const isCritical = stock.status === 'CRITICAL';
                      const isLow = stock.status === 'LOW';

                      return (
                        <div
                          key={stock.id}
                          className={`rounded-2xl p-2.5 text-center border transition-all ${
                            isCritical
                              ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-500/20'
                              : isLow
                              ? 'bg-amber-50 border-amber-300'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <span className={`text-base font-black block ${
                            isCritical ? 'text-rose-700' : isLow ? 'text-amber-800' : 'text-slate-800'
                          }`}>
                            {stock.bloodGroup.replace('_POS', '+').replace('_NEG', '-')}
                          </span>
                          <span className="text-[10px] text-slate-500 block">
                            {stock.unitsAvailable} poches
                          </span>
                          <span className={`inline-block mt-1 text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                            isCritical
                              ? 'bg-rose-600 text-white animate-pulse'
                              : isLow
                              ? 'bg-amber-200 text-amber-900'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {isCritical ? 'Urgent' : isLow ? 'Bas' : 'Optimal'}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Urgency Callout */}
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blood-600 to-rose-700 text-white text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-300 flex-shrink-0" />
                    <span className="font-medium text-[11px]">
                      {urgentStocks.length > 0 ? (
                        <>
                          Besoin urgent de donneurs :{' '}
                          <strong>
                            {urgentStocks
                              .map((s) => s.bloodGroup.replace('_POS', '+').replace('_NEG', '-'))
                              .join(', ')}
                          </strong>
                        </>
                      ) : (
                        'Toutes les réserves nationales sont actuellement stables. Merci à nos donneurs !'
                      )}
                    </span>
                  </div>
                  <button
                    onClick={() => setActivePage('collectes')}
                    className="px-2.5 py-1 bg-white text-blood-700 rounded-lg text-[11px] font-bold hover:bg-slate-100 transition whitespace-nowrap ml-2 shadow-sm"
                  >
                    Je donne
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4 STEPS TO DONATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs uppercase font-extrabold tracking-wider text-blood-600 bg-blood-50 px-3 py-1 rounded-full">
            Parcours Simplifié
          </span>
          <h2 className="text-3xl font-black text-slate-900 mt-2">
            Comment se déroule votre don de sang ?
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            4 étapes rapides, encadrées par une équipe médicale bienveillante
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Step 1 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:border-blood-300 hover:shadow-md transition">
            <span className="w-9 h-9 rounded-xl bg-blood-100 text-blood-700 font-black flex items-center justify-center text-sm mb-4">
              1
            </span>
            <h3 className="font-extrabold text-slate-900 text-base mb-1.5">
              Réservation du créneau
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Choisissez votre lieu (fixe ou camion mobile) et votre horaire. Vous recevez un QR code personnel instantané.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:border-blood-300 hover:shadow-md transition">
            <span className="w-9 h-9 rounded-xl bg-blood-100 text-blood-700 font-black flex items-center justify-center text-sm mb-4">
              2
            </span>
            <h3 className="font-extrabold text-slate-900 text-base mb-1.5">
              Validation par QR Code
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              À votre arrivée au centre, votre QR code est scanné pour valider votre présence en 3 secondes sans attente.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:border-blood-300 hover:shadow-md transition">
            <span className="w-9 h-9 rounded-xl bg-blood-100 text-blood-700 font-black flex items-center justify-center text-sm mb-4">
              3
            </span>
            <h3 className="font-extrabold text-slate-900 text-base mb-1.5">
              Le Don & Prise de Constantes
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Prélèvement indolore de 10 minutes. Le médecin relève votre tension, votre taux d'hémoglobine et votre pouls.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:border-blood-300 hover:shadow-md transition">
            <span className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 font-black flex items-center justify-center text-sm mb-4">
              4
            </span>
            <h3 className="font-extrabold text-slate-900 text-base mb-1.5">
              Bilan & Compte à Rebours
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Retrouvez l'évolution de vos constantes dans votre espace santé, téléchargez votre carte de donneur et suivez votre prochain don.
            </p>
          </div>
        </div>
      </section>

      {/* HIGHLIGHT: ESPACE BILAN DE SANTÉ TEASER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blood-600/20 rounded-full blur-3xl pointer-events-none" />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">
            <div className="space-y-5">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blood-500/20 text-blood-400 border border-blood-500/30">
                Innovation Médicale & Prévention
              </span>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Votre Carnet de Santé Sanguin Connecté
              </h2>

              <p className="text-sm text-slate-300 leading-relaxed">
                À chaque don, vous recevez une analyse clinique complète. Visualisez vos constantes sur 1 et 3 ans, surveillez la stabilité de votre tension et recevez des alertes médicales préventives personnalisées en cas d'hémoglobine basse.
              </p>

              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <strong>Indicateur d'aptitude au don :</strong> Compte à rebours dynamique de 8 semaines
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <strong>Dépistages réglementaires :</strong> Hépatites, VIH, Syphilis au statut Conforme / R.A.S.
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <strong>Export PDF officiel :</strong> Fiche de synthèse téléchargeable pour votre médecin traitant
                </li>
              </ul>

              <div className="pt-2">
                <button
                  onClick={() => {
                    if (user) {
                      setActivePage(isStaff ? 'staff' : 'sante');
                    } else {
                      onOpenAuth('login', 'sante');
                    }
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-blood-600 to-rose-600 hover:from-blood-500 hover:to-rose-500 text-white font-bold rounded-2xl text-xs transition shadow-lg shadow-blood-600/30 flex items-center gap-2"
                >
                  <Activity className="w-4 h-4" />
                  Accéder à mon Espace Bilan de Santé
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Preview Badge Graphic */}
            <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 rounded-2xl p-6 text-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-700 pb-3">
                <span className="font-bold text-slate-300">Aperçu Constantes Post-Don</span>
                <span className="text-emerald-400 font-mono font-bold">✓ Conforme</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Tension Artérielle</span>
                  <span className="text-lg font-bold text-white">120 / 78</span>
                  <span className="text-[10px] text-emerald-400 block">mmHg (Optimal)</span>
                </div>
                <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Taux d'Hémoglobine</span>
                  <span className="text-lg font-bold text-rose-400">14.8</span>
                  <span className="text-[10px] text-slate-400 block">g/dL (Normal)</span>
                </div>
              </div>
              <div className="p-3 bg-blood-950/40 border border-blood-800/50 rounded-xl text-[11px] text-blood-200">
                💬 <strong>Conseil Prévention :</strong> Excellente constante hématologique. Vos réserves de fer sont idéales.
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
