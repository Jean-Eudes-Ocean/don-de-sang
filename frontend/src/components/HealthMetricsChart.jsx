import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceArea,
  ReferenceLine
} from 'recharts';
import { Activity, Droplet, Info, Calendar } from 'lucide-react';

export default function HealthMetricsChart({ records, selectedPeriod, onPeriodChange }) {
  const [activeMetric, setActiveMetric] = useState('all'); // 'all', 'bp', 'hemoglobin'

  const formattedData = (records || []).map(r => ({
    date: new Date(r.donationDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: '2-digit' }),
    systolic: r.systolicBp,
    diastolic: r.diastolicBp,
    hemoglobin: r.hemoglobin,
    heartRate: r.heartRate,
    bmi: r.bmi,
    screeningStatus: r.screeningStatus,
    anomalyDetected: r.anomalyDetected
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3.5 rounded-xl shadow-xl border border-slate-700 text-xs space-y-1.5">
          <p className="font-bold text-slate-300 border-b border-slate-800 pb-1 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-blood-400" />
            Don du {label}
          </p>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Tension :</span>
            <span className="font-mono font-bold text-emerald-400">{data.systolic}/{data.diastolic} mmHg</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Hémoglobine :</span>
            <span className="font-mono font-bold text-rose-400">{data.hemoglobin} g/dL</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">Pouls :</span>
            <span className="font-mono text-cyan-300">{data.heartRate} BPM</span>
          </div>
          {data.bmi && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">IMC :</span>
              <span className="font-mono text-amber-300">{data.bmi}</span>
            </div>
          )}
          <div className="pt-1 text-[10px] text-emerald-300 font-semibold border-t border-slate-800">
            Dépistages : {data.screeningStatus === 'CONFORME_RAS' ? '✓ Conforme / R.A.S.' : data.screeningStatus}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80">
      {/* Header with period toggle and metric filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blood-50 text-blood-600 rounded-lg">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              Historique Interactif des Constantes Médicales
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Évolution de la tension artérielle (mmHg) et du taux d'hémoglobine (g/dL) au fil de vos dons
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Timeframe Buttons: 1 an / 3 ans / Tout */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              onClick={() => onPeriodChange(1)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedPeriod === 1
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sur 1 an
            </button>
            <button
              onClick={() => onPeriodChange(3)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedPeriod === 3
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sur 3 ans
            </button>
            <button
              onClick={() => onPeriodChange(null)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedPeriod === null
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tout
            </button>
          </div>

          {/* Metric Selector */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              onClick={() => setActiveMetric('all')}
              className={`px-2.5 py-1.5 rounded-lg ${
                activeMetric === 'all' ? 'bg-blood-500 text-white' : 'text-slate-600'
              }`}
            >
              Tout
            </button>
            <button
              onClick={() => setActiveMetric('bp')}
              className={`px-2.5 py-1.5 rounded-lg ${
                activeMetric === 'bp' ? 'bg-emerald-600 text-white' : 'text-slate-600'
              }`}
            >
              Tension
            </button>
            <button
              onClick={() => setActiveMetric('hemoglobin')}
              className={`px-2.5 py-1.5 rounded-lg ${
                activeMetric === 'hemoglobin' ? 'bg-rose-600 text-white' : 'text-slate-600'
              }`}
            >
              Hémoglobine
            </button>
          </div>
        </div>
      </div>

      {/* Chart container */}
      {formattedData.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          <Droplet className="w-8 h-8 text-slate-300 mb-2" />
          <p className="text-sm font-medium">Aucune constante enregistrée pour cette période.</p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={formattedData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
              
              {/* Left Y-axis for Blood Pressure (mmHg) */}
              <YAxis 
                yAxisId="bp" 
                domain={[50, 160]} 
                stroke="#64748b" 
                fontSize={11} 
                tickLine={false}
                unit=" mmHg"
                hide={activeMetric === 'hemoglobin'}
              />
              
              {/* Right Y-axis for Hemoglobin (g/dL) */}
              <YAxis 
                yAxisId="hb" 
                orientation="right" 
                domain={[10, 18]} 
                stroke="#f43f5e" 
                fontSize={11} 
                tickLine={false}
                unit=" g/dL"
                hide={activeMetric === 'bp'}
              />

              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36} iconType="circle" />

              {/* Reference line for normal systolic ceiling */}
              {activeMetric !== 'hemoglobin' && (
                <ReferenceLine 
                  yAxisId="bp" 
                  y={130} 
                  stroke="#10b981" 
                  strokeDasharray="4 4" 
                  label={{ value: 'Seuil max optimal (130 mmHg)', fill: '#10b981', fontSize: 10, position: 'insideTopRight' }} 
                />
              )}

              {/* Reference line for minimum hemoglobin */}
              {activeMetric !== 'bp' && (
                <ReferenceLine 
                  yAxisId="hb" 
                  y={12.5} 
                  stroke="#f43f5e" 
                  strokeDasharray="4 4" 
                  label={{ value: 'Seuil d\'aptitude Hb (12.5 g/dL)', fill: '#f43f5e', fontSize: 10, position: 'insideBottomRight' }} 
                />
              )}

              {/* Lines */}
              {(activeMetric === 'all' || activeMetric === 'bp') && (
                <>
                  <Line
                    yAxisId="bp"
                    type="monotone"
                    dataKey="systolic"
                    name="Tension Systolique (mmHg)"
                    stroke="#0284c7"
                    strokeWidth={2.5}
                    dot={{ fill: '#0284c7', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    yAxisId="bp"
                    type="monotone"
                    dataKey="diastolic"
                    name="Tension Diastolique (mmHg)"
                    stroke="#0d9488"
                    strokeWidth={2}
                    dot={{ fill: '#0d9488', r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </>
              )}

              {(activeMetric === 'all' || activeMetric === 'hemoglobin') && (
                <Line
                  yAxisId="hb"
                  type="monotone"
                  dataKey="hemoglobin"
                  name="Taux d'Hémoglobine (g/dL)"
                  stroke="#e11d48"
                  strokeWidth={3}
                  dot={{ fill: '#e11d48', r: 5, strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 7 }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Medical Legend / Normal range footnote */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-2">
        <span className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-slate-400" />
          Plages de normalité médicale : Tension optimale &lt; 130/85 mmHg | Hémoglobine cible &ge; 12.0 g/dL (Femmes), &ge; 13.0 g/dL (Hommes).
        </span>
        <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
          Toutes les constantes sont certifiées conformes par le médecin de collecte.
        </span>
      </div>
    </div>
  );
}
