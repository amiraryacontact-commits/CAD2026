import { create } from 'zustand';
import { ELEMENT_TYPES } from './ModelRegistry';
import CentralCommand from './CentralCommand';

/**
 * Manager.js
 * 
 * Bu, tətbiqin "beyni" və ya "idarəedicisidir".
 * UI (düymələr, panellər) və ya gələcəkdə AI birbaşa bu Manager ilə danışır.
 * Manager isə qərar verir və CentralCommand vasitəsilə icra edir.
 */

export const useManager = create((set, get) => ({
    // --- State ---
    activeTool: 'select', // Varsayılan olaraq seçim aləti
    isDrawing: false,     // Hal-hazırda çəkmə prosesi gedirmi?
    snapEnabled: true,    // Grid-ə yapışma aktivdirmi?

    // --- Actions ---

    // Aləti dəyişmək (Məs: Divar, Sütun, Seçim)
    setTool: (toolType) => {
        console.log(`[Manager] Tool changed to: ${toolType}`);
        set({ activeTool: toolType, isDrawing: false });
        // Alət dəyişəndə seçimi ləğv edə bilərik
        if (toolType !== 'select') {
            CentralCommand.updateElement('selection', { selectedId: null }); // Təxmini nümunə
        }
    },

    // 2D və ya 3D səhnədə klikləmə hadisəsi
    handleSceneClick: (position) => {
        const { activeTool, snapEnabled } = get();

        // 1. Koordinatları təmizləyirik (Snapping)
        let targetPos = position;
        if (snapEnabled) {
            // Sadə snap məntiqi (0.5 metr aralıqla)
            targetPos = {
                x: Math.round(position.x * 2) / 2,
                y: position.y, // Y adətən hündürlükdür, ona dəymirik (və ya 0 qəbul edirik)
                z: Math.round(position.z * 2) / 2
            };
        }

        // 2. Alətə uyğun hərəkət edirik
        if (activeTool === 'select') {
            // Seçim məntiqi (Adətən bu raycasting ilə olunur, burda sadə saxlayırıq)
            console.log('[Manager] Selection mode click at', targetPos);
        }
        else if (Object.values(ELEMENT_TYPES).includes(activeTool)) {
            // Əgər bir inşaat elementi seçilibsə, onu yaradırıq
            console.log(`[Manager] Ordering creation of ${activeTool} at`, targetPos);

            // Mərkəzi Komandaya əmr veririk!
            CentralCommand.createElement(activeTool, targetPos);

            // Bəzi alətlər bir istifadədən sonra 'select' rejiminə qayıdır, 
            // bəziləri davamlıdır (Məs: Divar çəkməyə davam). 
            // Hələlik davamlı saxlayırıq.
        }
    },

    toggleSnap: () => set((state) => ({ snapEnabled: !state.snapEnabled })),
}));

export default useManager;
