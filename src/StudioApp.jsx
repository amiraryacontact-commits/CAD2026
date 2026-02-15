import { useState } from 'react';
import Studio3D from './components/Studio3D';
import Studio2D from './components/Studio2D';
import SidebarNav from './components/SidebarNav';
import PropertiesPanel from './components/PropertiesPanel';
import './App.css';
import {
  ArrowCounterClockwise,
  ArrowClockwise,
  FolderOpen,
  FloppyDisk,
  ArrowLineDown,
  ArrowLineUp,
  Camera,
  ShareNetwork,
  Play,
  House,
  UserCircle
} from 'phosphor-react';

function StudioApp() {
  const [activeStudio, setActiveStudio] = useState('3d');

  const goHome = () => {
    window.location.href = '/';
  };

  return (
    <div className="app">
      {/* 1. Main Navigation (Left) */}
      <SidebarNav />

      {/* 2. Top Header / Toolbar */}
      <div className="header disable-selection" style={{ paddingLeft: '80px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="header-content studio-header" style={{ flex: 1 }}>
          <div className="studio-logo brand-link" onClick={goHome}>
            <img src="/logo.svg" alt="Dizayn.pro" className="logo" />
            <span><strong>Dizayn.pro</strong> Studio</span>
          </div>

          <div className="studio-toolbar">
            <button className="toolbar-btn" title="Undo">
              <ArrowCounterClockwise size={18} weight="regular" />
            </button>
            <button className="toolbar-btn" title="Redo">
              <ArrowClockwise size={18} weight="regular" />
            </button>
            <span className="toolbar-divider" />
            <button className="toolbar-btn" title="Open">
              <FolderOpen size={18} weight="regular" />
            </button>
            <button className="toolbar-btn" title="Save">
              <FloppyDisk size={18} weight="regular" />
            </button>
            <button className="toolbar-btn" title="Import">
              <ArrowLineDown size={18} weight="regular" />
            </button>
            <button className="toolbar-btn" title="Export">
              <ArrowLineUp size={18} weight="regular" />
            </button>
            <span className="toolbar-divider" />
            <button className="toolbar-btn" title="Screenshot">
              <Camera size={18} weight="regular" />
            </button>
            <button className="toolbar-btn" title="Share">
              <ShareNetwork size={18} weight="regular" />
            </button>
            <button className="toolbar-btn toolbar-render" title="Render">
              <Play size={18} weight="regular" />
            </button>
          </div>

          <div className="studio-actions">
            <div className="studio-mode-switch" style={{ marginRight: '20px', display: 'flex', gap: '8px' }}>
              <button
                className={`toolbar-btn ${activeStudio === '3d' ? 'active' : ''}`}
                onClick={() => setActiveStudio('3d')}
                style={{
                  background: activeStudio === '3d' ? '#444' : 'transparent',
                  color: activeStudio === '3d' ? '#fff' : '#aaa',
                  border: '1px solid #555',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                3D
              </button>
              <button
                className={`toolbar-btn ${activeStudio === '2d' ? 'active' : ''}`}
                onClick={() => setActiveStudio('2d')}
                style={{
                  background: activeStudio === '2d' ? '#444' : 'transparent',
                  color: activeStudio === '2d' ? '#fff' : '#aaa',
                  border: '1px solid #555',
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                2D
              </button>
            </div>

            <button className="toolbar-btn" title="Profile">
              <UserCircle size={20} weight="regular" />
            </button>
            <button className="toolbar-btn" title="Home" onClick={goHome}>
              <House size={20} weight="regular" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Active Studio Panel (Level Control, Creative, AI) */}
      <div style={{
        position: 'absolute',
        top: '110px',
        left: '80px', // Shifted right to make room for SidebarNav
        zIndex: 100,
        maxHeight: 'calc(100vh - 130px)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Properties Panel (Show if 'select' mode OR purely based on selection) */}
        <PropertiesPanel />
      </div>

      {/* 4. The Studio Scene (2D or 3D) */}
      <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0, zIndex: 0 }}>
        {activeStudio === '3d' && <Studio3D />}
        {activeStudio === '2d' && <Studio2D />}
      </div>
    </div>
  );
}

export default StudioApp;
