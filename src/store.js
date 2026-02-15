import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

const useStore = create((set, get) => ({
    // --- UI State ---
    activeStudio: 'select', // 'select' is now the default
    setStudio: (studio) => set({ activeStudio: studio }),

    // --- Scene State ---
    elements: [],
    selectedId: null,
    materials: {},
    gridConfig: {
        x: { coords: [0, 5, 10], spacing: [5, 5] },
        z: { count: 3, spacing: 5 }
    },

    // --- Wall Tool ---
    activeTool: 'SELECT', // 'SELECT', 'WALL_INT', 'WALL_EXT'
    walls: [],
    wallThickness: 200, // Current active thickness

    setActiveTool: (tool) => {
        let thickness = 200;
        if (tool === 'WALL_EXT') thickness = 400;
        if (tool === 'WALL_INT') thickness = 200;

        set({ activeTool: tool, wallThickness: thickness });
    },

    addWall: (wall) => {
        set((state) => ({ walls: [...state.walls, wall] }));
    },

    setWalls: (walls) => set({ walls }),
    snapEnabled: true,
    snapIncrement: 0.1,
    setSnap: (enabled) => set({ snapEnabled: enabled }),
    setSnapIncrement: (val) => set({ snapIncrement: val }),

    // --- Actions ---

    // Initialize - Clean state
    loadProject: () => {
        set({ elements: [] });
        // Add a test element for debugging
        get().addElementDirect({
            id: 'test-col-1',
            type: 'column',
            name: 'Test Column',
            position: [2, 0, 2], // x=2, y=0, z=2
            rotation: [0, 0, 0],
            dimensions: { width: 0.5, height: 3, depth: 0.5 },
            materialId: 'default'
        });
    },

    // Selection
    selectElement: (id) => set({ selectedId: id }),
    deselect: () => set({ selectedId: null }),

    // CRUD
    addElementDirect: (element) => {
        const { elements } = get();
        set({ elements: [...elements, element] });
        set({ selectedId: element.id });
    },

    addElement: (type, position = [0, 0, 0]) => {
        const { elements } = get();
        const newElement = {
            id: uuidv4(),
            type,
            name: `New ${type}`,
            position,
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            dimensions: { width: 1, height: 1, depth: 1 },
            materialId: 'default',
        };

        set({ elements: [...elements, newElement] });
        set({ selectedId: newElement.id });
    },

    updateElementCascading: (id, updates) => {
        const state = get();
        const newElements = state.elements.map(el => {
            if (el.id === id) {
                return { ...el, ...updates };
            }
            return el;
        });
        set({ elements: newElements });
    },

    duplicateElement: () => {
        const state = get();
        const selectedId = state.selectedId;
        if (!selectedId) return;

        const original = state.elements.find(el => el.id === selectedId);
        if (!original) return;

        const newEl = {
            ...original,
            id: uuidv4(),
            position: [original.position[0] + 1, original.position[1], original.position[2] + 1],
            name: `${original.name} (Copy)`
        };

        set({ elements: [...state.elements, newEl], selectedId: newEl.id });
    },

    removeElement: (id) => {
        set((state) => ({
            elements: state.elements.filter((el) => el.id !== id),
            selectedId: state.selectedId === id ? null : state.selectedId,
        }));
    },

    // --- AI Actions ---
    getSceneStateForAI: () => {
        const state = get();
        return {
            elements: state.elements,
            grid: state.gridConfig
        };
    },

    applyAIChanges: () => {
        // AI logic can be here, but we start at zero state
    }
}));

export default useStore;
