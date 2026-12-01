import React from 'react';
import { Heart, ShieldCheck, Phone, MapPin, ExternalLink } from 'lucide-react';

export default function Footer({ setActivePage }) {
  return (
    <footer className="no-print bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blood-600 flex items-center justify-center text-white">
                <Heart className="w-4 h-4 fill-white" />
              </div>
              <span className="font-extrabold text-white text-base">Don de Sang Solidaire</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Plateforme connectée de gestion des collectes de sang, de suivi médical post-don et d'engagement citoyen.
            </p>
            <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-[11px]">
              <ShieldCheck className="w-4 h-4" /> Données de santé protégées (HDS / RGPD)
            </div>
          </div>

          {/* Col 2 */}
          <div className="space-y-2">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">Navigation</h4>
            <ul className="space-y-1.5">
              <li><button onClick={() => setActivePage('home')} className="hover:text-white transition">Accueil</button></li>
              <li><button onClick={() => setActivePage('collectes')} className="hover:text-white transition">Trouver une collecte</button></li>
              <li><button onClick={() => setActivePage('sante')} className="hover:text-white transition">Espace Bilan de Santé</button></li>
              <li><button onClick={() => setActivePage('staff')} className="hover:text-white transition">Portail Médical & Valideur QR</button></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">Normes & Sécurité</h4>
            <ul className="space-y-1.5">
              <li>Délai légal de 56 jours respecté</li>
              <li>Dépistages sérologiques systématiques</li>
              <li>Suivi tensionnel et hémoglobine certifié</li>
              <li>Carte donneur dématérialisée</li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-2">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">Urgence & Contact</h4>
            <p className="text-slate-400">Numéro vert don de sang :</p>
            <p className="text-white font-mono font-bold text-sm">0 800 109 123 (Gratuit)</p>
            <p className="text-[11px] text-slate-500 mt-2">
              Chaque don de sang permet de sauver jusqu'à 3 vies.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <span>&copy; 2026 Plateforme Nationale de Don de Sang. Développé avec React, Spring Boot 3 & PostgreSQL.</span>
          <div className="flex gap-4">
            <span className="text-emerald-500 font-mono">Backend API: En Ligne (Port 8080)</span>
            <span className="text-blue-400 font-mono">PostgreSQL: Connecté (Port 5432)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
