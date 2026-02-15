import useStore from '../../store';
import GeometryEngine from './GeometryEngine';

/**
 * SnapEngine.js
 * 
 * Bu modulun vəzifəsi kursorun hərəkətini izləmək və onu
 * ən yaxın "maqnit" nöqtəsinə (Grid, Digər Obyektin küncü, Mərkəzi və s.)
 * yapışdırmaqdır.
 * 
 * Əsasən 2D Studio-da (Manual Edit) istifadə olunur.
 */

const SNAP_TOLERANCE_SCREEN_PX = 10; // Piksellərdə maqnit məsafəsi

const SnapEngine = {
    /**
     * Verilmiş kursor mövqeyini (dünya koordinatlarında) 
     * ən yaxın elementə və ya grid-ə yapışdırır.
     * 
     * @param {Object} cursorWorldPos - {x, y}
     * @param {number} currentZoom - Ekran/Dünya miqyası (piksel dözümlülüyü üçün)
     * @returns {Object} { x, y, snapped: boolean, type: 'grid'|'vertex'|'edge'|null }
     */
    getSnappedPosition: (cursorWorldPos, currentZoom = 1) => {
        const store = useStore.getState();
        const { snapEnabled, snapIncrement } = store; // Grid parametrləri

        // Nəticəni saxlayacaq obyekt
        let bestSnap = {
            x: cursorWorldPos.x,
            y: cursorWorldPos.y, // 2D-də Y (Z)
            snapped: false,
            type: null,
            distance: Infinity
        };

        if (!snapEnabled) return bestSnap;

        // 1. Grid Snap (Ən zəif snap, həmişə var)
        if (snapIncrement > 0) {
            const gridX = Math.round(cursorWorldPos.x / snapIncrement) * snapIncrement;
            const gridY = Math.round(cursorWorldPos.y / snapIncrement) * snapIncrement;

            const dist = GeometryEngine.getDistance(cursorWorldPos, { x: gridX, y: gridY });

            // Grid həmişə keçərlidir, amma digərləri daha üstün ola bilər
            bestSnap = {
                x: gridX,
                y: gridY,
                snapped: true,
                type: 'grid',
                distance: dist
            };
        }

        // 2. Vertex Snap (Obyektlərin küncləri) - Daha güclü maqnit
        // Bütün elementləri yoxlayırıq (optimallaşdırma üçün spatial index lazımdır, hələlik sadə loop)
        const toleranceWorld = SNAP_TOLERANCE_SCREEN_PX / currentZoom;

        store.elements.forEach(el => {
            // Elementin künclərini tapmaq (GeometryEngine kömək edə bilər)
            // Sadəlik üçün bbox küncləri:
            const halfW = (el.dimensions.width || 0) / 2;
            const halfD = (el.dimensions.depth || 0) / 2; // 2D-də depth Y oxudur
            const x = el.position[0];
            const y = el.position[2]; // 3D Z -> 2D Y

            const vertices = [
                { x: x - halfW, y: y - halfD },
                { x: x + halfW, y: y - halfD },
                { x: x + halfW, y: y + halfD },
                { x: x - halfW, y: y + halfD }
                // Rotation nəzərə alınmalıdır! GeometryEngine-də rotatePoint funksiyası lazımdır.
            ];

            vertices.forEach(v => {
                const dist = GeometryEngine.getDistance(cursorWorldPos, v);
                if (dist < toleranceWorld && dist < bestSnap.distance) {
                    bestSnap = {
                        x: v.x,
                        y: v.y,
                        snapped: true,
                        type: 'vertex', // Künc
                        distance: dist
                    };
                }
            });
        });

        // 3. Midpoint Snap ...
        // 4. Edge Snap ...

        return bestSnap;
    }
};

export default SnapEngine;
