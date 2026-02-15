import React, { useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, TransformControls, Grid, Environment } from '@react-three/drei';
import * as THREE from 'three';
import useStore from '../store';
import SelectionOverlay from './SelectionOverlay';

// Dictionary to cache instantiated materials (simple version, or useStore's materials)
// Better: Component that creates materials based on store config
const MaterialFactory = ({ materialId }) => {
    const materialsData = useStore(state => state.materials);
    const config = materialsData[materialId];

    const material = useMemo(() => {
        if (!config) return new THREE.MeshStandardMaterial({ color: 'hotpink' });
        return new THREE.MeshStandardMaterial({
            color: config.color,
            roughness: config.roughness,
            metalness: config.metalness
        });
    }, [config]);

    return material;
};

const ElementMesh = ({ element, isSelected, onSelect, snapIncrement }) => {
    const updateElementCascading = useStore(state => state.updateElementCascading);
    const { position, dimensions, rotation, materialId, id } = element;

    // Geometry based on type/dimensions
    const geometry = useMemo(() => {
        const { width = 1, height = 1, depth = 1 } = dimensions;
        return new THREE.BoxGeometry(width, height, depth);
    }, [dimensions]);

    // Material
    const materialsData = useStore(state => state.materials);

    const material = useMemo(() => {
        const matConfig = materialsData[materialId] || { color: '#cccccc' };
        return new THREE.MeshStandardMaterial({
            color: matConfig.color,
            roughness: matConfig.roughness,
            metalness: matConfig.metalness
        });
    }, [materialsData, materialId]);

    // Edges
    const edges = useMemo(() => new THREE.EdgesGeometry(geometry), [geometry]);

    return (
        <group position={position} rotation={rotation}
            onClick={(e) => {
                e.stopPropagation();
                onSelect(id);
            }}
        >
            <mesh geometry={geometry} material={material} castShadow receiveShadow />
            <lineSegments geometry={edges}>
                <lineBasicMaterial color={0x8b0000} />
            </lineSegments>

            {isSelected && (
                <>
                    <TransformControls
                        object={undefined}
                        mode="translate"
                        translationSnap={snapIncrement}
                        rotationSnap={snapIncrement ? Math.PI / 4 : null}
                        onObjectChange={(e) => {
                            const newPos = e.target.object.position;
                            updateElementCascading(id, { position: [newPos.x, newPos.y, newPos.z] });
                        }}
                    />
                    <SelectionOverlay element={element} />
                </>
            )}
        </group>
    );
};

import GeometryEngine from '../lib/engine/GeometryEngine';

// ... existing imports

const WallMesh = () => {
    const walls = useStore(state => state.walls);

    const wallShapes = useMemo(() => {
        if (walls.length === 0) return [];

        const unified = GeometryEngine.generateUnifiedWalls(walls);
        const shapes = [];

        unified.forEach(poly => {
            const shape = new THREE.Shape();

            // Outer loop
            if (poly.coords && poly.coords.length > 0) {
                poly.coords.forEach((pt, i) => {
                    if (i === 0) shape.moveTo(pt.x, pt.y);
                    else shape.lineTo(pt.x, pt.y);
                });
                // Close shape automatically by three.js or ensure last point?
                // shape.closePath() is good practice
                shape.closePath();
            }

            // Holes
            if (poly.holes && poly.holes.length > 0) {
                poly.holes.forEach(hole => {
                    const holePath = new THREE.Path();
                    hole.forEach((pt, i) => {
                        if (i === 0) holePath.moveTo(pt.x, pt.y);
                        else holePath.lineTo(pt.x, pt.y);
                    });
                    holePath.closePath();
                    shape.holes.push(holePath);
                });
            }
            shapes.push(shape);
        });

        return shapes;
    }, [walls]);

    if (wallShapes.length === 0) return null;

    return (
        <group rotation={[-Math.PI / 2, 0, 0]}>
            {wallShapes.map((shape, index) => (
                <mesh key={index} castShadow receiveShadow>
                    <extrudeGeometry args={[shape, { depth: 3, bevelEnabled: false }]} />
                    <meshStandardMaterial color="#cccccc" roughness={0.8} />
                </mesh>
            ))}
        </group>
    );
};

// ... existing components

const SceneContent = () => {
    const { elements, selectedId, selectElement, snapEnabled, snapIncrement } = useStore();

    return (
        <>
            {/* Lights */}
            <ambientLight intensity={0.4} />
            <directionalLight position={[30, 50, 20]} intensity={0.9} castShadow />
            <directionalLight position={[-20, 30, -10]} intensity={0.3} />

            {/* Environment / Background */}
            <color attach="background" args={['#111111']} />
            <fog attach="fog" args={['#111111', 20, 120]} />

            {/* Ground */}
            <gridHelper args={[100, 100, 0x444444, 0x222222]} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.01, 0]}>
                <planeGeometry args={[100, 100]} />
                <meshStandardMaterial color="#111111" roughness={0.8} metalness={0.1} />
            </mesh>

            {/* Walls */}
            <WallMesh />

            {/* Elements */}
            {elements.map((el) => (
                <ElementMesh
                    key={el.id}
                    element={el}
                    isSelected={selectedId === el.id}
                    onSelect={selectElement}
                    snapIncrement={snapEnabled ? snapIncrement : null}
                />
            ))}

            {/* Controls */}
            <OrbitControls makeDefault />
        </>
    );
};

// Lazy Load 2D Studio
const Studio2D = React.lazy(() => import('./Studio2D'));

const StudioScene = ({ showMonitor = true }) => {
    const { deselect } = useStore();

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            <Canvas
                shadows
                camera={{ position: [18, 18, 24], fov: 45 }}
                onPointerMissed={() => {
                    deselect();
                }}
            >
                <SceneContent />
            </Canvas>

            {showMonitor && (
                <div style={{
                    position: 'absolute',
                    top: '20px',
                    right: '20px',
                    width: '300px',
                    height: '200px',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                    zIndex: 1000,
                    // Block specific events if needed, but allow panning
                }}>
                    <Suspense fallback={<div style={{ color: 'white' }}>Loading 2D...</div>}>
                        <Studio2D showMonitor={false} />
                    </Suspense>
                </div>
            )}
        </div>
    );
};

export default StudioScene;
