import { useRef, useEffect } from 'react';
import { Application, Container, Graphics, TilingSprite } from 'pixi.js';
import useStore from '../store';
import useViewport from '../lib/engine/ViewportManager';
import SnapEngine from '../lib/engine/SnapEngine';
import GeometryEngine from '../lib/engine/GeometryEngine';
import ViewportControls from './ViewportControls';
import { v4 as uuidv4 } from 'uuid'; // Ensure uuid is imported or available

import Studio3D from './Studio3D';

const Studio2D = ({ showMonitor = true }) => {
    const mountRef = useRef(null);
    const appRef = useRef(null);
    const tilingSpriteRef = useRef(null);

    // Wall Drawing Refs
    const drawingRef = useRef({
        isDrawing: false,
        startPoint: null,
        currentPoint: null
    });

    // Hooks
    const { elements, selectedId, selectElement, walls } = useStore();
    const { zoom, center } = useViewport();

    useEffect(() => {
        // Create Application Instance
        const app = new Application();
        const containerDiv = mountRef.current;

        // --- Event Handlers & Helpers ---
        // Defined here to have access to app and local vars

        const drawSnapCursor = (snapResult) => {
            if (!appRef.current) return;
            const g = appRef.current.snapGraphics;
            if (!g) return;

            g.clear();
            if (snapResult.snapped) {
                g.circle(snapResult.x, snapResult.y, 5 / useViewport.getState().zoom);
                g.fill(0xff0000);
            }
        };

        const updateViewport = (state) => {
            const currentApp = appRef.current;
            if (!currentApp || !currentApp.renderer) return;

            const { zoom, center } = state;

            // Safe access to screen dimensions
            const screenCenterX = currentApp.screen.width / 2;
            const screenCenterY = currentApp.screen.height / 2;

            if (currentApp.world) {
                currentApp.world.position.set(screenCenterX, screenCenterY);
                currentApp.world.scale.set(zoom);
                currentApp.world.pivot.set(center.x, center.y);
            }

            if (tilingSpriteRef.current) {
                const sprite = tilingSpriteRef.current;
                const scale = zoom / 100;
                sprite.tileScale.set(scale);

                const originScreenX = screenCenterX - (center.x * zoom);
                const originScreenY = screenCenterY - (center.y * zoom);

                sprite.tilePosition.set(originScreenX, originScreenY);
            }
        };

        const getWorldPoint = (e) => {
            if (appRef.current && appRef.current.world && appRef.current.canvas) {
                const rect = appRef.current.canvas.getBoundingClientRect();
                const stageX = e.clientX - rect.left;
                const stageY = e.clientY - rect.top;

                if (stageX >= 0 && stageY >= 0 && stageX <= rect.width && stageY <= rect.height) {
                    const world = appRef.current.world;
                    const globalPoint = { x: stageX, y: stageY };
                    return world.toLocal(globalPoint);
                }
            }
            return null;
        }

        // --- Native Event Listeners ---
        let isDragging = false;
        let lastPos = { x: 0, y: 0 };

        const handleWheel = (e) => {
            // CRITICAL: Prevent browser scroll. 
            // This only works if attached with { passive: false }
            if (e.cancelable) {
                e.preventDefault();
            }
            e.stopPropagation();

            const currentZoom = useViewport.getState().zoom;
            const factor = e.deltaY > 0 ? 0.9 : 1.1;
            let newZoom = currentZoom * factor;
            newZoom = Math.max(0.1, Math.min(newZoom, 50)); // Clamp zoom

            useViewport.getState().setZoom(newZoom);
        };

        const handlePointerDown = (e) => {
            // Check active tool
            const currentTool = useStore.getState().activeTool; // Get latest val directly

            if (currentTool && currentTool.startsWith('WALL')) {
                // Wall Drawing Logic
                if (e.button === 0) { // Left click
                    const worldPos = getWorldPoint(e);
                    if (worldPos) {
                        const currentZoom = useViewport.getState().zoom;
                        const snap = SnapEngine.getSnappedPosition(worldPos, currentZoom);

                        drawingRef.current.isDrawing = true;
                        drawingRef.current.startPoint = { x: snap.x, y: snap.y };
                        drawingRef.current.currentPoint = { x: snap.x, y: snap.y };
                    }
                }
                return; // Consume event
            }


            // Middle click (1) or Left click (0) initiates Pan (Default)
            if (e.button === 1 || e.button === 0) {
                isDragging = true;
                lastPos = { x: e.clientX, y: e.clientY };
            }
        };

        const handlePointerMove = (e) => {
            // 1. Drawing Wall Preview
            if (drawingRef.current.isDrawing) {
                const worldPos = getWorldPoint(e);
                if (worldPos) {
                    const currentZoom = useViewport.getState().zoom;
                    const snap = SnapEngine.getSnappedPosition(worldPos, currentZoom);
                    drawingRef.current.currentPoint = { x: snap.x, y: snap.y };

                    // Draw Preview
                    if (appRef.current && appRef.current.previewLayer) {
                        const g = appRef.current.previewLayer;
                        g.clear();

                        const thicknessM = useStore.getState().wallThickness / 1000;

                        const poly = GeometryEngine.generateWallPolygon(
                            drawingRef.current.startPoint,
                            { x: snap.x, y: snap.y },
                            thicknessM
                        );

                        g.poly(poly);
                        g.fill({ color: 0x2a2a2e, alpha: 0.5 }); // Wall color with opacity
                        g.stroke({ width: 2 / currentZoom, color: 0x666666, alpha: 0.5 }); // Wall stroke with opacity
                    }
                }
                return;
            }

            // 2. Pan Logic
            if (isDragging) {
                const dx = e.clientX - lastPos.x;
                const dy = e.clientY - lastPos.y;

                const currentZoom = useViewport.getState().zoom;

                // Pan logic: Move center opposite to drag
                useViewport.getState().pan(dx / currentZoom, dy / currentZoom);

                lastPos = { x: e.clientX, y: e.clientY };
            }

            // 3. Snap Logic (Cursor)
            const worldPos = getWorldPoint(e);
            if (worldPos) {
                const currentZoom = useViewport.getState().zoom;
                const snapResult = SnapEngine.getSnappedPosition(worldPos, currentZoom);
                drawSnapCursor(snapResult);
            }
        };

        const handlePointerUp = () => {
            if (drawingRef.current.isDrawing) {
                console.log("Mouse Up - Finalizing Wall"); // DEBUG
                drawingRef.current.isDrawing = false; // Stop drawing

                // Finalize Wall
                const start = drawingRef.current.startPoint;
                const end = drawingRef.current.currentPoint;

                // Only add if length > 0
                if (GeometryEngine.getDistance(start, end) > 0.01) {
                    const thicknessM = useStore.getState().wallThickness / 1000;
                    const newWall = {
                        id: uuidv4(),
                        start,
                        end,
                        thickness: thicknessM,
                        height: 3, // Default height
                        openings: []
                    };
                    useStore.getState().addWall(newWall);
                }

                // Clear Preview
                if (appRef.current && appRef.current.previewLayer) {
                    appRef.current.previewLayer.clear();
                }

                return;
            }

            isDragging = false;
        };

        // --- Initialization ---
        const initApp = async () => {
            // Prevent multiple inits if app exists (Strict Mode safety)
            if (appRef.current) return;

            await app.init({
                resizeTo: containerDiv,
                backgroundColor: 0x1e1e1e,
                antialias: true,
                resolution: window.devicePixelRatio || 1,
                autoDensity: true
            });

            if (containerDiv) {
                // Clear previous canvas if any
                while (containerDiv.firstChild) {
                    containerDiv.removeChild(containerDiv.firstChild);
                }
                containerDiv.appendChild(app.canvas);
            }
            appRef.current = app;

            console.log("Pixi App Initialized");

            // 1. Grid Texture
            const gridSize = 100;
            const g = new Graphics();
            g.rect(0, 0, gridSize, gridSize);
            g.stroke({ width: 1, color: 0x333333 });
            const texture = app.renderer.generateTexture(g);

            // 2. Tiling Sprite
            const tilingSprite = new TilingSprite({
                texture: texture,
                width: app.screen.width,
                height: app.screen.height,
            });
            app.stage.addChild(tilingSprite);
            tilingSpriteRef.current = tilingSprite;

            // 3. World Container
            const world = new Container();
            app.stage.addChild(world);
            appRef.current.world = world;

            // 4. Layers (Order matters!)

            // A. Walls Layer (Bottom)
            const wallsLayer = new Graphics();
            world.addChild(wallsLayer);
            appRef.current.wallsLayer = wallsLayer;

            // B. Element Container (Columns, etc)
            const elementContainer = new Container();
            world.addChild(elementContainer);
            appRef.current.elementContainer = elementContainer;

            // C. Preview Layer (Top)
            const previewLayer = new Graphics();
            world.addChild(previewLayer);
            appRef.current.previewLayer = previewLayer;

            // D. Snap Graphics (Overlay)
            const snapGraphics = new Graphics();
            world.addChild(snapGraphics);
            appRef.current.snapGraphics = snapGraphics;

            // Initial Render
            updateViewport(useViewport.getState());

            // Attach Listeners
            if (containerDiv) {
                console.log("Attaching Events to Container");
                containerDiv.addEventListener('wheel', handleWheel, { passive: false });
                containerDiv.addEventListener('pointerdown', handlePointerDown);
                window.addEventListener('pointermove', handlePointerMove);
                window.addEventListener('pointerup', handlePointerUp);
            }
        };

        if (!appRef.current) {
            initApp();
        }

        // --- Cleanup ---
        return () => {
            console.log("Cleaning up Studio2D");
            if (containerDiv) {
                containerDiv.removeEventListener('wheel', handleWheel);
                containerDiv.removeEventListener('pointerdown', handlePointerDown);
                if (appRef.current && appRef.current.canvas && containerDiv.contains(appRef.current.canvas)) {
                    containerDiv.removeChild(appRef.current.canvas);
                }
            }
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);

            const currentApp = appRef.current;
            if (currentApp) {
                currentApp.destroy(true, { children: true });
                appRef.current = null;
            }
        };
    }, []); // Run once on mount

    // --- Effect: Sync Viewport State ---
    useEffect(() => {
        const app = appRef.current;
        if (!app || !app.renderer) return;

        // Perform Update
        const screenCenterX = app.screen.width / 2;
        const screenCenterY = app.screen.height / 2;

        if (app.world) {
            app.world.position.set(screenCenterX, screenCenterY);
            app.world.scale.set(zoom);
            app.world.pivot.set(center.x, center.y);
        }

        if (tilingSpriteRef.current) {
            const sprite = tilingSpriteRef.current;
            const scale = zoom / 100;
            sprite.tileScale.set(scale);
            const originScreenX = screenCenterX - (center.x * zoom);
            const originScreenY = screenCenterY - (center.y * zoom);
            sprite.tilePosition.set(originScreenX, originScreenY);
        }
    }, [zoom, center]);

    // --- Effect: Draw Elements (Columns, etc) ---
    useEffect(() => {
        if (!appRef.current || !appRef.current.elementContainer) return;

        // Handle Resize manually for TilingSprite correctness
        const handleResize = () => {
            if (appRef.current && tilingSpriteRef.current) {
                tilingSpriteRef.current.width = appRef.current.screen.width;
                tilingSpriteRef.current.height = appRef.current.screen.height;
            }
        };
        window.addEventListener('resize', handleResize);

        const container = appRef.current.elementContainer;
        container.removeChildren();

        elements.forEach(el => {
            const g = new Graphics();
            const width = el.dimensions?.width || 0.5;
            const depth = el.dimensions?.depth || 0.5;
            const isSelected = el.id === selectedId;
            const color = isSelected ? 0xff0000 : 0xcccccc;

            g.rect(-width / 2, -depth / 2, width, depth);
            g.fill({ color, alpha: 0.5 });
            g.stroke({ width: 2 / zoom, color: 0xffffff });

            g.position.set(el.position[0], el.position[2]);
            g.rotation = -el.rotation[1];

            g.eventMode = 'static';
            g.cursor = 'pointer';
            g.on('pointerdown', (e) => {
                e.stopPropagation();
                selectElement(el.id);
            });
            container.addChild(g);
        });

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [elements, selectedId, selectElement, zoom]);

    // --- Effect: Draw Walls ---
    useEffect(() => {
        if (!appRef.current || !appRef.current.wallsLayer) return;

        const wallsLayer = appRef.current.wallsLayer;
        wallsLayer.clear();

        if (walls.length > 0) {
            // GeometryEngine ilə bütün divarları birləşdiririk
            let unified = [];

            try {
                // Ensure helper function is resilient
                unified = GeometryEngine.generateUnifiedWalls(walls);
            } catch (err) {
                console.error("Wall Generation Error:", err);
            }

            unified.forEach(wallPath => {
                // Style: Dark Fill, Grey Stroke
                wallsLayer.stroke({ width: 2 / zoom, color: 0x666666 }); // Scale stroke with zoom? Or keep constant screen width?
                // Pixi Graphics stroke width is in local coordinates. 
                // If we want constant screen width, we divide by zoom. 
                // But generally architect plans scale lines. Let's keep it constant in world units (e.g. 0.05m) or screen units?
                // User said: "wallsLayer.setStrokeStyle({ width: 2, color: 0x666666 })"
                // Assuming "2" acts as 2 pixels if not scaled, but here it is in World container.
                // If world is scaled by ZOOM (e.g. 50), then width=2 is HUGE (100 meters).
                // It should likely be small in world units. E.g. 0.05.
                // However, user code snippet says "width: 2". 
                // PixiJS `width` is in local units. 
                // I will use 0.05 for world scale consistency, or dynamic based on zoom if I want screen-constant.
                // Let's use 2 / zoom for screen-constant 2px width.

                wallsLayer.poly(wallPath.coords);
                // Handle holes if any
                if (wallPath.holes && wallPath.holes.length > 0) {
                    wallPath.holes.forEach(hole => {
                        wallsLayer.poly(hole); // Pixi handles holes if part of same path sequence or cut
                        // In Pixi v8 (latest), poly behaves differently. 
                        // But usually drawing a hole requires .cut() or proper winding.
                        // GeometryEngine.generateUnifiedWalls returns clean polygons, possibly with holes.
                        // If distinct polygons, we iterate.
                    });
                }

                wallsLayer.fill({ color: 0x2a2a2e });
                wallsLayer.stroke({ width: 2 / zoom, color: 0x666666 });
            });
        }

    }, [walls, zoom]); // Re-render when walls or zoom changes (for stroke width)

    return (
        <div ref={mountRef} style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative', touchAction: 'none' }}>
            <ViewportControls />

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
                    pointerEvents: 'auto'
                }}>
                    <Studio3D showMonitor={false} />
                </div>
            )}
        </div>
    );
};

export default Studio2D;
