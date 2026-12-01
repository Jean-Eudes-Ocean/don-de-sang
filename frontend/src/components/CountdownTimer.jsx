import React from 'react';
import { Calendar, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export default function CountdownTimer({ isEligible, daysUntilNextDonation, nextEligibleDate, lastDonationDate }) {
  const TOTAL_LEGAL_DELAY = 56; // 8 semaines légales (56 jours) pour le don de sang total
  const progressPercent = isEligible 
    ? 100 
    : Math.min(100, Math.max(0, Math.round(((TOTAL_LEGAL_DELAY - daysUntilNextDonation) / TOTAL_LEGAL_DELAY) * 100)));

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blood-100/40 to-transparent rounded-bl-full pointer-events-none" />
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className={`p-2.5 rounded-xl ${isEligible ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
            {isEligible ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base">Indicateur d'Aptitude au Don</h3>
            <p className="text-xs text-slate-500">Délai légal obligatoire de 8 semaines (56 jours)</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
          isEligible 
            ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-300' 
            : 'bg-amber-500/10 text-amber-800 border border-amber-300'
        }`}>
          {isEligible ? 'Aptitude Confirmée' : 'Délai en cours'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        {/* Main Countdown Display */}
        <div className="md:col-span-2">
          {isEligible ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-emerald-900 text-sm">Vous êtes éligible pour donner dès aujourd'hui !</h4>
                <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                  Votre délai de récupération biologique est terminé. Les réserves de sang ont besoin de donneurs actifs comme vous.
                </p>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-baseline gap-3 mb-2">
                <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
                  {daysUntilNextDonation}
                </span>
                <span className="text-base font-semibold text-slate-600">
                  jours restants avant le prochain don autorisé
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mb-4">
                <Calendar className="w-3.5 h-3.5 text-blood-500" />
                Date de réouverture : <strong className="text-slate-800">{nextEligibleDate ? new Date(nextEligibleDate).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'À venir'}</strong>
              </p>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200">
                <div 
                  className="bg-gradient-to-r from-blood-500 to-emerald-500 h-full rounded-full transition-all duration-700"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>Dernier don : {lastDonationDate ? new Date(lastDonationDate).toLocaleDateString('fr-FR') : 'Non renseigné'}</span>
                <span>{progressPercent}% du repos légal accompli</span>
              </div>
            </div>
          )}
        </div>

        {/* Small informational pill */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <AlertCircle className="w-3.5 h-3.5 text-blood-500" />
            Pourquoi ce délai ?
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            Ce temps de repos permet à votre moelle osseuse de régénérer l'intégralité de vos globules rouges et vos réserves en fer, garantissant votre sécurité optimale.
          </p>
        </div>
      </div>
    </div>
  );
}
