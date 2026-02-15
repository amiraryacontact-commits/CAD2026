import React from 'react';
import { Html } from '@react-three/drei';
import { ArrowsOutSimple, Copy, Trash, EyeSlash, ArrowsLeftRight } from 'phosphor-react';
import useStore from '../store';

const SelectionOverlay = ({ element }) => {
    const { deselect, duplicateElement, removeElement } = useStore();

    if (!element) return null;

    // Offset the menu slightly above the object
    const position = [
        element.position[0],
        element.position[1] + (element.dimensions.height || 1) / 2 + 0.5,
        element.position[2]
    ];

    return (
        <Html position={position} center distanceFactor={10} zIndexRange={[100, 0]}>
            <div className="flex gap-1 bg-black/80 backdrop-blur-md p-1.5 rounded-full border border-white/20 shadow-xl pointer-events-auto transform -translate-y-full transition-all text-white">

                {/* Move (Just a visual indicator that TransformControls is active) */}
                <button
                    className="p-2 hover:bg-white/20 rounded-full transition-colors group relative"
                    title="Move (Drag arrows)"
                >
                    <ArrowsOutSimple size={18} weight="bold" />
                </button>

                <div className="w-px bg-white/20 mx-1 self-center h-4" />

                {/* Duplicate */}
                <button
                    onClick={(e) => { e.stopPropagation(); duplicateElement(); }}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    title="Duplicate"
                >
                    <Copy size={18} />
                </button>

                {/* Mirror (Placeholder logic for now) */}
                <button
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    title="Mirror X (Coming soon)"
                >
                    <ArrowsLeftRight size={18} />
                </button>

                {/* Hide (Placeholder) */}
                <button
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    title="Hide"
                >
                    <EyeSlash size={18} />
                </button>

                <div className="w-px bg-white/20 mx-1 self-center h-4" />

                {/* Delete */}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        removeElement(element.id);
                        deselect();
                    }}
                    className="p-2 hover:bg-red-500/80 text-red-400 hover:text-white rounded-full transition-colors"
                    title="Delete"
                >
                    <Trash size={18} />
                </button>
            </div>
        </Html>
    );
};

export default SelectionOverlay;
