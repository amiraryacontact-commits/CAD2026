import { Plus, Minus, ArrowsOutSimple } from 'phosphor-react';
import useViewport from '../lib/engine/ViewportManager';

const ViewportControls = () => {
    const { zoom, setZoom, center, setCenter } = useViewport();

    // Zoom addımları (Məs: 10%, 25%, 50%, 75%, 100%, 150%, 200%...)
    const handleZoomIn = () => {
        setZoom(zoom * 1.2);
    };

    const handleZoomOut = () => {
        setZoom(zoom / 1.2);
    };

    const handleCenterView = () => {
        setCenter(0, 0); // Mərkəzləşdir (0,0 koordinatına)
        setZoom(20);     // Standart zoom
    };

    return (
        <div className="viewport-controls" style={{
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            background: 'rgba(30,30,30,0.9)',
            padding: '8px',
            borderRadius: '8px',
            border: '1px solid #444',
            zIndex: 1000,
            alignItems: 'center',
            boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
        }}>
            <button
                className="control-btn"
                onClick={handleZoomIn}
                title="Zoom In"
                style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                }}
            >
                <Plus size={20} />
            </button>

            <span style={{
                fontSize: '12px',
                color: '#aaa',
                padding: '4px 0',
                borderTop: '1px solid #444',
                borderBottom: '1px solid #444',
                width: '100%',
                textAlign: 'center',
                fontFamily: 'monospace'
            }}>
                {Math.round(zoom * 5)}%
                {/* Təxmini faiz: 20px = 100% qəbul edək */}
            </span>

            <button
                className="control-btn"
                onClick={handleZoomOut}
                title="Zoom Out"
                style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                }}
            >
                <Minus size={20} />
            </button>

            <button
                className="control-btn"
                onClick={handleCenterView}
                title="Center View"
                style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '4px',
                    marginTop: '4px'
                }}
            >
                <ArrowsOutSimple size={20} />
            </button>
        </div>
    );
};

export default ViewportControls;
