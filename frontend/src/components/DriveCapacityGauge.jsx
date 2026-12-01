import React from 'react';
import { Users } from 'lucide-react';

export default function DriveCapacityGauge({ currentBookings, maxCapacity, status }) {
  const current = currentBookings || 0;
  const max = maxCapacity || 1;
  const percentage = Math.min(100, Math.round((current / max) * 100));

  let colorClass = 'from-emerald-500 to-teal-500 text-emerald-700 bg-emerald-50 border-emerald-200';
  let barColor = 'bg-emerald-500';

  if (percentage >= 90 || status === 'FULL') {
    colorClass = 'from-rose-500 to-red-600 text-rose-700 bg-rose-50 border-rose-200';
    barColor = 'bg-rose-500';
  } else if (percentage >= 70) {
    colorClass = 'from-amber-500 to-orange-500 text-amber-700 bg-amber-50 border-amber-200';
    barColor = 'bg-amber-500';
  }

  const isFull = status === 'FULL' || current >= max;

  return (
    <div className="space-y-1.5 w-full">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500 flex items-center gap-1 font-medium">
          <Users className="w-3.5 h-3.5 text-slate-400" />
          Jauge de remplissage
        </span>
        <span className="font-bold text-slate-800">
          {current} / {max} places ({percentage}%)
        </span>
      </div>

      {/* Progress Bar Gauge */}
      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/80">
        <div
          className={`h-full rounded-full transition-all duration-700 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex justify-between items-center text-[10px]">
        <span className="text-slate-400">
          {max - current > 0 ? `${max - current} créneaux disponibles` : 'Aucun créneau libre'}
        </span>
        <span className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-[9px] border ${
          isFull ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-emerald-100 text-emerald-800 border-emerald-300'
        }`}>
          {isFull ? 'Complet' : 'Places Ouvertes'}
        </span>
      </div>
    </div>
  );
}
