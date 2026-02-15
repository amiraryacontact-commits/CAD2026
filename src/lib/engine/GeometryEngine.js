import * as polygonClippingLib from 'polygon-clipping';

/**
 * GeometryEngine.js
 * 
 * Central Geometry Processing Unit for the Application.
 * Handles geometric calculations, wall generation, and boolean operations.
 * 
 * Core Technologies:
 * - polygon-clipping: Used for robust union operations of wall geometry.
 * - Joint Patching: Custom logic to ensure clean 90-degree corners by adding filler squares at intersections.
 */

// Precision constant for coordinate matching (1000 = 1mm if units are meters)
const PRECISION = 1000;

const GeometryEngine = {

    // --- Basic Geometry Helpers ---

    getDistance: (p1, p2) => Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2)),

    getAngle: (p1, p2) => Math.atan2(p2.y - p1.y, p2.x - p1.x),

    projectPoint: (point, angle, distance) => ({
        x: point.x + Math.cos(angle) * distance,
        y: point.y + Math.sin(angle) * distance
    }),

    /**
     * Creates a square polygon centered at a specific point.
     * Used to fill gaps (notches) at wall intersections (L-joints).
     * @param {Object} point - Center {x,y}
     * @param {number} size - Side length of the square (usually max wall thickness)
     */
    generateJointSquare: (point, size) => {
        const half = size / 2;
        return [
            { x: point.x - half, y: point.y - half },
            { x: point.x + half, y: point.y - half },
            { x: point.x + half, y: point.y + half },
            { x: point.x - half, y: point.y + half }
        ];
    },

    /**
     * Generates the 4 corner points of a wall segment.
     */
    generateWallPolygon: (start, end, thickness) => {
        const angle = GeometryEngine.getAngle(start, end);
        const halfThick = thickness / 2;
        const perp = angle + Math.PI / 2;

        const p1 = GeometryEngine.projectPoint(start, perp, halfThick);
        const p2 = GeometryEngine.projectPoint(end, perp, halfThick);
        const p3 = GeometryEngine.projectPoint(end, perp + Math.PI, halfThick);
        const p4 = GeometryEngine.projectPoint(start, perp + Math.PI, halfThick);

        return [
            { x: p1.x, y: p1.y },
            { x: p2.x, y: p2.y },
            { x: p3.x, y: p3.y },
            { x: p4.x, y: p4.y }
        ];
    },

    /**
     * Main function to generate unified wall geometry.
     * 1. Generates individual wall rectangles.
     * 2. Identifies intersection points (Joints).
     * 3. Adds filler squares at joints to ensure clean corners.
     * 4. Performs a boolean UNION operation to merge everything.
     */
    generateUnifiedWalls: (walls) => {
        if (!walls || walls.length === 0) return [];

        try {
            // Robust Import Handling for polygon-clipping
            let lib = polygonClippingLib;
            if (lib.default) lib = lib.default;

            // Check for union function availability
            let unionData = lib.union;
            if (typeof unionData !== 'function' && typeof lib === 'function') {
                unionData = lib;
            }
            if (typeof unionData !== 'function') {
                console.warn("GeometryEngine: Polygon Clipping library not found/loaded correctly.");
                throw new Error("Library missing");
            }

            // --- Step 1: Identify Joints ---
            // We map coordinates to find where walls meet.
            const pointMap = new Map();

            const registerPoint = (x, y, thickness) => {
                const key = `${Math.round(x * PRECISION)},${Math.round(y * PRECISION)}`;
                if (!pointMap.has(key)) {
                    pointMap.set(key, { count: 0, maxThickness: 0, x, y });
                }
                const entry = pointMap.get(key);
                entry.count++;
                // Track max thickness to size the joint patch correctly
                if (thickness > entry.maxThickness) entry.maxThickness = thickness;
            };

            walls.forEach(w => {
                registerPoint(w.start.x, w.start.y, w.thickness);
                registerPoint(w.end.x, w.end.y, w.thickness);
            });

            // --- Step 2: Prepare Geometry for Union ---
            const inputPolys = [];

            // A. Add Wall Segments
            walls.forEach(wall => {
                const poly = GeometryEngine.generateWallPolygon(wall.start, wall.end, wall.thickness);
                const ring = poly.map(p => [p.x, p.y]);
                // Ensure closed loop
                if (ring.length > 0) ring.push([ring[0][0], ring[0][1]]);
                inputPolys.push([ring]);
            });

            // B. Add Joint Patches (Fillers)
            pointMap.forEach((entry) => {
                // If 2 or more walls meet, it's a joint. Add a square patch.
                if (entry.count >= 2) {
                    const size = entry.maxThickness;
                    const poly = GeometryEngine.generateJointSquare({ x: entry.x, y: entry.y }, size);
                    const ring = poly.map(p => [p.x, p.y]);
                    // Ensure closed loop
                    if (ring.length > 0) ring.push([ring[0][0], ring[0][1]]);
                    inputPolys.push([ring]);
                }
            });

            // --- Step 3: Execute Union ---
            const united = unionData(...inputPolys);

            // --- Step 4: Format Output ---
            const result = [];

            united.forEach(rings => {
                if (!rings || rings.length === 0) return;

                const outerRing = rings[0];
                const holes = rings.slice(1);

                // Convert back to [{x,y}...] and remove the closing point for PixiJS
                const coords = outerRing.map(pt => ({ x: pt[0], y: pt[1] }));
                if (coords.length > 0) coords.pop();

                const holeCoords = holes.map(ring => {
                    const hole = ring.map(pt => ({ x: pt[0], y: pt[1] }));
                    if (hole.length > 0) hole.pop();
                    return hole;
                });

                result.push({ coords, holes: holeCoords });
            });

            return result;

        } catch (err) {
            console.error("GeometryEngine Error:", err);
            // Fallback: Return raw walls without union if something fails
            return walls.map(w => ({
                coords: GeometryEngine.generateWallPolygon(w.start, w.end, w.thickness),
                holes: []
            }));
        }
    }
};

export default GeometryEngine;
