import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import CollectesPage from './pages/CollectesPage';
import EspaceSantePage from './pages/EspaceSantePage';
import StaffDashboardPage from './pages/StaffDashboardPage';
import AuthPage from './pages/AuthPage';

export default function App() {
  const [activePage, setActivePage] = useState('home'); // 'home', 'collectes', 'sante', 'staff', 'auth'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [postAuthPage, setPostAuthPage] = useState(null);

  const openAuthPage = (mode = 'login', redirectTo = null) => {
    setAuthMode(mode);
    setPostAuthPage(redirectTo);
    setActivePage('auth');
  };

  const handleAuthSuccess = (loggedUser) => {
    if (postAuthPage) {
      setActivePage(postAuthPage);
      setPostAuthPage(null);
      return;
    }
    const isStaffUser = loggedUser?.role === 'ROLE_STAFF' || loggedUser?.role === 'ROLE_ADMIN';
    setActivePage(isStaffUser ? 'staff' : 'sante');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blood-500 selection:text-white">
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        onOpenAuth={openAuthPage}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomePage
            setActivePage={setActivePage}
            onOpenAuth={openAuthPage}
          />
        )}

        {activePage === 'collectes' && (
          <CollectesPage
            onOpenAuth={(mode = 'login') => openAuthPage(mode, 'collectes')}
          />
        )}

        {activePage === 'sante' && (
          <EspaceSantePage
            onOpenAuth={(mode = 'login') => openAuthPage(mode, 'sante')}
          />
        )}

        {activePage === 'staff' && (
          <StaffDashboardPage
            onOpenAuth={(mode = 'login') => openAuthPage(mode, 'staff')}
          />
        )}

        {activePage === 'auth' && (
          <AuthPage
            key={authMode}
            initialMode={authMode}
            onAuthSuccess={handleAuthSuccess}
            onBack={() => setActivePage('home')}
          />
        )}
      </main>

      <Footer setActivePage={setActivePage} />
    </div>
  );
}
