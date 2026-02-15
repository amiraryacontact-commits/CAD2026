import React from 'react';
import { X, Copy, Trash, ArrowsOutSimple, Cube, Magnet } from 'phosphor-react';
import useStore from '../store';

const PropertiesPanel = () => {
    const { elements, selectedId, updateElementCascading, deselect, duplicateElement, removeElement, snapEnabled, setSnap, snapIncrement, setSnapIncrement } = useStore();

    // Find selected element
    const selectedElement = elements.find(el => el.id === selectedId);

    if (!selectedElement) return null;

    const { type, position, dimensions, materialId } = selectedElement;

    // Handler for numeric inputs (Position/Dimensions)
    const handleChange = (category, key, value) => {
        const val = parseFloat(value);
        if (isNaN(val)) return;

        if (category === 'position') {
            const newPos = [...position];
            const idx = key === 'x' ? 0 : key === 'y' ? 1 : 2;
            newPos[idx] = val;
            updateElementCascading(selectedId, { position: newPos });
        } else if (category === 'dimensions') {
            // Use Cascading Update for dimension changes to handle physics
            updateElementCascading(selectedId, { dimensions: { ...dimensions, [key]: val } });
        }
    };

    return (
        <div className="glass-panel p-4 text-white w-80 flex flex-col h-[calc(100vh-140px)]">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                    <Cube size={20} className="text-blue-400" weight="duotone" />
                    <div>
                        <h3 className="font-bold capitalize">{type} Properties</h3>
                        <p className="text-[10px] opacity-50 font-mono">{selectedId.slice(0, 8)}...</p>
                    </div>
                </div>
                <button onClick={deselect} className="hover:bg-white/10 p-1 rounded">
                    <X size={16} />
                </button>
            </div>

            {/* Content Scroll */}
            <div className="flex-1 overflow-y-auto space-y-6 custom-scrollbar pr-2">

                {/* 0. SNAP SETTINGS (New) */}
                <div className="space-y-3 bg-blue-500/10 p-3 rounded border border-blue-500/20">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                            <Magnet weight="fill" /> SNAP TO GRID
                        </div>
                        <input
                            type="checkbox"
                            checked={snapEnabled}
                            onChange={(e) => setSnap(e.target.checked)}
                            className="toggle-checkbox"
                        />
                    </div>
                    {snapEnabled && (
                        <div className="flex items-center justify-between text-xs">
                            <span className="opacity-70">Grid Size:</span>
                            <select
                                value={snapIncrement}
                                onChange={(e) => setSnapIncrement(parseFloat(e.target.value))}
                                className="bg-black/20 border border-white/10 rounded px-2 py-1 outline-none font-mono"
                            >
                                <option value={0.05}>5 cm</option>
                                <option value={0.1}>10 cm</option>
                                <option value={0.25}>25 cm</option>
                                <option value={0.5}>50 cm</option>
                                <option value={1.0}>1.0 m</option>
                            </select>
                        </div>
                    )}
                </div>

                {/* 1. Transform (Position) */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold opacity-70">
                        <ArrowsOutSimple /> TRANSFORM
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {['x', 'y', 'z'].map((axis, i) => (
                            <div key={axis} className="bg-white/5 rounded p-2">
                                <label className="text-[10px] uppercase opacity-50 block mb-1">{axis}</label>
                                <input
                                    type="number"
                                    step={snapIncrement} // Use snap increment here too
                                    value={position[i].toFixed(2)}
                                    onChange={(e) => handleChange('position', axis, e.target.value)}
                                    className="w-full bg-transparent border-none outline-none text-sm font-mono text-right"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. Dimensions */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold opacity-70">
                        <Cube /> DIMENSIONS
                    </div>
                    <div className="space-y-2">
                        {Object.entries(dimensions).map(([key, val]) => (
                            <div key={key} className="flex items-center justify-between bg-white/5 rounded px-3 py-2">
                                <label className="text-xs capitalize opacity-70">{key}</label>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        step="0.05"
                                        value={val}
                                        onChange={(e) => handleChange('dimensions', key, e.target.value)}
                                        className="w-16 bg-transparent border-b border-white/10 outline-none text-sm font-mono text-right focus:border-blue-400 transition-colors"
                                    />
                                    <span className="text-[10px] opacity-30">m</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 3. Material / Certificate (Placeholder) */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold opacity-70">
                        CERTIFICATE
                    </div>
                    <div className="bg-white/5 rounded p-3 text-xs space-y-2">
                        <div className="flex justify-between">
                            <span className="opacity-50">Material ID:</span>
                            <span className="font-mono text-blue-300">{materialId}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="opacity-50">Class:</span>
                            <span>C30/37 Concrete</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="opacity-50">Density:</span>
                            <span>2400 kg/m³</span>
                        </div>
                    </div>
                </div>

            </div>

            {/* Footer Actions */}
            <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-2">
                <button
                    onClick={duplicateElement}
                    className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 py-2 rounded text-xs transition-colors"
                >
                    <Copy size={16} /> Duplicate
                </button>
                <button
                    onClick={() => { removeElement(selectedId); deselect(); }}
                    className="flex items-center justify-center gap-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 py-2 rounded text-xs transition-colors"
                >
                    <Trash size={16} /> Delete
                </button>
            </div>
        </div>
    );
};

export default PropertiesPanel;
