import React, { useState, useEffect } from 'react';
import { Heart, Activity, Calendar, Shield, User, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function Navbar({ activePage, setActivePage, onOpenAuth }) {
  const { user, logout, isStaff } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [urgentGroups, setUrgentGroups] = useState([]);

  useEffect(() => {
    api.getBloodStocks()
      .then((stocks) => {
        const urgent = (stocks || [])
          .filter((s) => s.urgentCallActive)
          .map((s) => s.bloodGroup.replace('_POS', '+').replace('_NEG', '-'));
        setUrgentGroups(urgent);
      })
      .catch(() => {});
  }, []);

  const navigate = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const handleOpenAuth = (mode) => {
    setMobileMenuOpen(false);
    onOpenAuth(mode);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 transition-all">
      {/* Dynamic Emergency Stock Urgency Alert Banner */}
      {urgentGroups.length > 0 && (
        <div className="bg-gradient-to-r from-blood-700 via-blood-600 to-rose-700 text-white text-xs py-1.5 px-4 font-semibold shadow-inner">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <span className="truncate">
                🚨 <strong>Appel d'Urgence National</strong> : Réserves tendues sur les groupes{' '}
                <strong>{urgentGroups.join(', ')}</strong>. Prenez rendez-vous dès aujourd'hui !
              </span>
            </div>
            <button
              onClick={() => navigate('collectes')}
              className="text-[11px] underline hover:text-white/90 whitespace-nowrap ml-3 font-bold"
            >
              Trouver une collecte &rarr;
            </button>
          </div>
        </div>
      )}

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blood-500 to-blood-700 flex items-center justify-center text-white shadow-md shadow-blood-500/30 group-hover:scale-105 transition">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900 group-hover:text-blood-600 transition">
                Don de Sang
              </span>
              <span className="block text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
                Plateforme Solidaire
              </span>
            </div>
          </div>

          {/* Desktop Navigation links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => navigate('home')}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                activePage === 'home'
                  ? 'bg-blood-50 text-blood-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Accueil
            </button>

            <button
              onClick={() => navigate('collectes')}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
                activePage === 'collectes'
                  ? 'bg-blood-50 text-blood-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Calendar className="w-4 h-4 text-blood-500" />
              Collectes & RDV
            </button>

            {(!user || !isStaff) && (
              <button
                onClick={() => (user ? navigate('sante') : handleOpenAuth('login'))}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
                  activePage === 'sante'
                    ? 'bg-blood-50 text-blood-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Activity className="w-4 h-4 text-emerald-600" />
                Espace Bilan de Santé
              </button>
            )}

            {isStaff && (
              <button
                onClick={() => navigate('staff')}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
                  activePage === 'staff'
                    ? 'bg-blood-50 text-blood-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Shield className="w-4 h-4 text-blue-600" />
                Espace Médical & Scan
                <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded-full">
                  Staff
                </span>
              </button>
            )}
          </nav>

          {/* Right actions: Profile/Auth + Mobile burger */}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => navigate(isStaff ? 'staff' : 'sante')}
                  className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-800 transition"
                >
                  <User className="w-3.5 h-3.5 text-blood-500" />
                  <span className="hidden sm:inline">{user.firstName} {user.lastName}</span>
                </button>
                <button
                  onClick={() => { logout(); navigate('home'); }}
                  title="Déconnexion"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenAuth('login')}
                  className="px-3.5 py-2 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-bold transition"
                >
                  Connexion
                </button>
                <button
                  onClick={() => handleOpenAuth('register')}
                  className="px-3.5 py-2 bg-blood-600 hover:bg-blood-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-blood-600/20"
                >
                  S'inscrire
                </button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu de navigation"
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-3 border-t border-slate-100 flex flex-col gap-1">
            <button
              onClick={() => navigate('home')}
              className={`px-3 py-2.5 rounded-xl text-left text-sm font-semibold ${
                activePage === 'home' ? 'bg-blood-50 text-blood-700' : 'text-slate-700'
              }`}
            >
              Accueil
            </button>
            <button
              onClick={() => navigate('collectes')}
              className={`px-3 py-2.5 rounded-xl text-left text-sm font-semibold flex items-center gap-2 ${
                activePage === 'collectes' ? 'bg-blood-50 text-blood-700' : 'text-slate-700'
              }`}
            >
              <Calendar className="w-4 h-4 text-blood-500" />
              Collectes & RDV
            </button>
            {(!user || !isStaff) && (
              <button
                onClick={() => (user ? navigate('sante') : handleOpenAuth('login'))}
                className={`px-3 py-2.5 rounded-xl text-left text-sm font-semibold flex items-center gap-2 ${
                  activePage === 'sante' ? 'bg-blood-50 text-blood-700' : 'text-slate-700'
                }`}
              >
                <Activity className="w-4 h-4 text-emerald-600" />
                Espace Bilan de Santé
              </button>
            )}
            {isStaff && (
              <button
                onClick={() => navigate('staff')}
                className={`px-3 py-2.5 rounded-xl text-left text-sm font-semibold flex items-center gap-2 ${
                  activePage === 'staff' ? 'bg-blood-50 text-blood-700' : 'text-slate-700'
                }`}
              >
                <Shield className="w-4 h-4 text-blue-600" />
                Espace Médical & Scan
              </button>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
