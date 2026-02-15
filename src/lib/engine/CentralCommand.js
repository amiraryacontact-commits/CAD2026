import useStore from '../../store';
import { ModelRegistry } from './ModelRegistry';
import { v4 as uuidv4 } from 'uuid';

/**
 * CentralCommand.js
 * 
 * Bu vahid əmr mərkəzidir. UI və ya AI tərəfindən gələn bütün əmrlər bu mərkəzdən keçir.
 * Buradan gələn əmrlər state-i yeniləyir və nəticədə həm 2D, həm də 3D studio
 * avtomatik olaraq eyni anda reaksiya verir.
 */

class CentralCommand {

    /**
     * Yeni element yaratmaq əmri
     * @param {string} type - Elementin tipi (column, wall, etc.)
     * @param {Object} position - {x, y, z}
     * @param {Object} overrides - Standart ölçülərdən fərqli parametrlər
     */
    static createElement(type, position = { x: 0, y: 0, z: 0 }, overrides = {}) {
        const store = useStore.getState();
        const definition = ModelRegistry[type];

        if (!definition) {
            console.error(`Command Error: Unknown element type '${type}'`);
            return;
        }

        const newElement = {
            id: uuidv4(),
            type: type,
            name: `${definition.label} ${store.elements.length + 1}`,
            position: [position.x, position.y, position.z],
            rotation: [0, 0, 0],
            // Default ölçüləri registry-dən götürürük, varsa override edirik
            dimensions: { ...definition.defaults, ...overrides },
            properties: { ...definition.visuals }, // Vizual xüsusiyyətlər
            timestamp: Date.now()
        };

        // State-ə birbaşa təsir edirik
        console.log(`[CentralCommand] Creating ${type} at`, position);
        store.addElementDirect(newElement);

        // Gələcəkdə burada AI logikası və ya validasiya ola bilər
    }

    /**
     * Elementi yeniləmək əmri (Move, Resize, Rotate)
     * @param {string} id 
     * @param {Object} updates 
     */
    static updateElement(id, updates) {
        const store = useStore.getState();
        console.log(`[CentralCommand] Updating ${id}`, updates);

        // Cascading update (bir element digərinə bağlıdırsa)
        store.updateElementCascading(id, updates);
    }

    /**
     * Elementi silmək əmri
     * @param {string} id 
     */
    static deleteElement(id) {
        const store = useStore.getState();
        console.log(`[CentralCommand] Deleting ${id}`);
        store.removeElement(id);
    }

    /**
     * Bütün səhnəni təmizləmək
     */
    static clearScene() {
        const store = useStore.getState();
        console.log(`[CentralCommand] Clearing Scene`);
        store.loadProject([]); // Boş array göndəririk
    }
}

export default CentralCommand;
