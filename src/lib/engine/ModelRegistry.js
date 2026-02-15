/**
 * ModelRegistry.js
 * 
 * Bu fayl layihədəki bütün inşaat elementlərinin (divar, sütun, rigel, və s.)
 * texniki xüsusiyyətlərini, standart ölçülərini və vizual parametrlərini saxlayır.
 * Həm 2D, həm də 3D studio bu depodan istifadə edərək elementləri tanıyır.
 */

export const ELEMENT_TYPES = {
    COLUMN: 'column',
    WALL: 'wall',
    SLAB: 'slab',
    BEAM: 'beam', // Rigel
    DOOR: 'door',
    WINDOW: 'window'
};

export const ModelRegistry = {
    [ELEMENT_TYPES.COLUMN]: {
        label: 'Sütun',
        type: ELEMENT_TYPES.COLUMN,
        defaults: {
            width: 0.4,  // metr
            depth: 0.4,  // metr (uzunluq/dərinlik)
            height: 3.0, // metr
            elevation: 0 // yerdən hündürlük
        },
        constraints: {
            minWidth: 0.2,
            minHeight: 1.0
        },
        visuals: {
            color2d: 0x4A90E2, // Göy tona yaxın
            color3d: '#4A90E2',
            icon: 'Square' // Phosphor icon name
        }
    },

    [ELEMENT_TYPES.WALL]: {
        label: 'Divar',
        type: ELEMENT_TYPES.WALL,
        defaults: {
            width: 0.2,  // qalınlıq
            height: 3.0,
            length: 1.0  // standart uzunluq
        },
        visuals: {
            color2d: 0x50E3C2,
            color3d: '#50E3C2',
            icon: 'Wall'
        }
    },

    [ELEMENT_TYPES.BEAM]: {
        label: 'Rigel',
        type: ELEMENT_TYPES.BEAM,
        defaults: {
            width: 0.3,
            depth: 0.5, // hündürlük (kesik)
            length: 1.0
        },
        visuals: {
            color2d: 0xF5A623,
            color3d: '#F5A623',
            icon: 'Rectangle'
        }
    },

    [ELEMENT_TYPES.SLAB]: {
        label: 'Monolit',
        type: ELEMENT_TYPES.SLAB,
        defaults: {
            width: 5.0,
            depth: 5.0,
            thickness: 0.2
        },
        visuals: {
            color2d: 0xBD10E0,
            color3d: '#BD10E0',
            icon: 'Square'
        }
    }
};

export const getModelDef = (type) => ModelRegistry[type] || null;
