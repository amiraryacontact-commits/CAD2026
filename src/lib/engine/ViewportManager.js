import { create } from 'zustand';

/**
 * ViewportManager.js
 * 
 * Bu manager 2D və 3D görüntülərin kamera (baxış) parametrlərini sinxronlaşdırır.
 * Zoom, Pan, Center kimi əməliyyatlar burdan idarə olunur.
 */

export const useViewport = create((set, get) => ({
    // --- State ---
    zoom: 20,          // 2D Scale (Piksel / Metr)
    center: { x: 0, y: 0 }, // Baxışın mərkəzi (Dünya koordinatları)
    rotation: 0,       // 2D Canvas rotasiyası (adətən 0, amma ola bilər)

    // --- Actions ---

    setZoom: (newZoom) => {
        // Limitlər (Məs: min 1 px/m, max 200 px/m)
        const clampedZoom = Math.max(1, Math.min(200, newZoom));
        set({ zoom: clampedZoom });
    },

    pan: (dx, dy) => {
        const { center } = get();
        set({
            center: {
                x: center.x - dx,
                y: center.y - dy
            }
        });
    },

    setCenter: (x, y) => {
        set({ center: { x, y } });
    },

    // Placeholder function for fitting view to screen
    fitToScreen: (elementsBBox, screenSize) => {
        // Implementation logic
    }
}));

export default useViewport;
