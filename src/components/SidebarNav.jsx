import React from 'react';
import { Stack, MagicWand, House, Buildings, Tree, Cursor, Square, FrameCorners } from 'phosphor-react';
import useStore from '../store';

const SidebarNav = () => {
    const { activeStudio, setStudio, activeTool, setActiveTool } = useStore();

    const navItems = [
        { id: 'select', icon: <Cursor size={20} weight="fill" />, label: 'Select', action: () => { setStudio('select'); setActiveTool('SELECT'); }, active: activeStudio === 'select' },
        // Tools
        { id: 'wall_int', icon: <FrameCorners size={20} weight="regular" />, label: 'Inner Wall', action: () => setActiveTool('WALL_INT'), active: activeTool === 'WALL_INT' },
        { id: 'wall_ext', icon: <Square size={20} weight="regular" />, label: 'Outer Wall', action: () => setActiveTool('WALL_EXT'), active: activeTool === 'WALL_EXT' },

        // Future placeholders
        { id: 'interior', icon: <House size={20} weight="regular" />, label: 'Interior', disabled: true },
        { id: 'facade', icon: <Buildings size={20} weight="regular" />, label: 'Facade', disabled: true },
        { id: 'landscape', icon: <Tree size={20} weight="regular" />, label: 'Landscape', disabled: true },
    ];

    return (
        <div style={{
            position: 'fixed',
            left: '20px',
            top: '270px', // Moved down by 250px
            height: 'auto',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            padding: '8px 6px',
            // Glassmorphic style matching .header-content / .studio-toolbar
            backgroundColor: 'rgba(20, 20, 20, 0.4)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            borderRadius: '50px',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.05), 0 8px 32px rgba(0, 0, 0, 0.37)'
        }}>
            {navItems.map((item) => (
                <button
                    key={item.id}
                    onClick={() => !item.disabled && item.action()}
                    disabled={item.disabled}
                    title={item.label}
                    style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: 'none',
                        background: item.active ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                        color: item.active ? '#ffffff' : 'rgba(255, 255, 255, 0.6)',
                        cursor: item.disabled ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s ease',
                        opacity: item.disabled ? 0.3 : 1,
                        position: 'relative' // For tooltip
                    }}
                    onMouseEnter={(e) => {
                        if (!item.disabled && !item.active) {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                            e.currentTarget.style.color = '#ffffff';
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (!item.active) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)';
                        }
                    }}
                >
                    {item.icon}
                </button>
            ))}
        </div>
    );
};

export default SidebarNav;
