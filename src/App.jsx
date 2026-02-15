import { useState } from 'react';
import ThreeScene from './components/ThreeScene';
import ProfileModal from './components/ProfileModal';
import AuthModal from './components/AuthModal';

import { AuthProvider, useAuth } from './lib/context/AuthContext';
import './App.css';

const getDefaultConfig = () => ({
  fogColor: '#F02050',
  buildingCount: 100,
  wireframeOpacity: 0.03,
  particleCount: 300,
  particleColor: '#FFFF00',
  carCount: 60,
  carColor: '#FFFF00',
  carSpeed: 1,
  cameraSpeed: 0.001,
  ambientLight: 4,
  spotLight: 20,
});

function AppContent() {
  console.log('AppContent is rendering...');
  const [config] = useState(getDefaultConfig());
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const { user, signIn, signUp, signOut } = useAuth();

  const handleAuth = async (mode, email, password) => {
    if (mode === 'login') {
      await signIn(email, password);
    } else {
      await signUp(email, password);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };



  return (
    <div className="app">
      <div className="header disable-selection">
        <div className="header-content">
          <div className="header-left">
            <h1 className="brand-link">
              <img src="/logo.svg" alt="Dizayn.pro" className="logo" />
              <strong>Dizayn.pro</strong>
            </h1>
          </div>

          <div className="header-right">
            <button
              className="studio-link"
              onClick={() => { window.location.href = '/gallery'; }}
            >
              GALLERY
            </button>

            <button
              className="studio-link"
              onClick={() => { window.location.href = '/studio'; }}
            >
              STUDIO
            </button>



            {!user && (
              <button
                className="auth-btn"
                title="Sign In"
                onClick={() => setIsAuthOpen(true)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M13.8 12H3" />
                </svg>
              </button>
            )}

            {user && (
              <button
                className="auth-btn"
                title="Sign Out"
                onClick={handleSignOut}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>
              </button>
            )}

            <button
              className="auth-btn profile-btn"
              title="Profile"
              onClick={() => setIsProfileOpen(true)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <ThreeScene config={config} />

      {isProfileOpen && (
        <ProfileModal
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          user={user}
        />
      )}

      {isAuthOpen && (
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onAuth={handleAuth}
        />
      )}


    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
