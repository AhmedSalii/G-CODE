
import { Challenge } from './types';

export const CHALLENGES: Challenge[] = [
    {
        id: 'c1',
        title: 'Level 1: Rapid Positioning',
        description: 'The machine needs to be prepared. Move the tool rapidly (G00) to the safety position X=30, Y=30, Z=10.',
        hint: 'Use the G00 command followed by the X, Y, and Z coordinates. Example: G00 X10 Y10 Z10',
        initialCode: 'G21 G90 (Metric, Absolute)\n',
        check: (paths, state) => state.x === 30 && state.y === 30 && state.z === 10
    },
    {
        id: 'c2',
        title: 'Level 2: The First Cut',
        description: 'Time to cut material. Start at X0 Y0. Move safely to Z5. Then, plunge the tool to Z-2 using a feed rate (G01), and cut a straight line to X40 Y0.',
        hint: 'Remember to set a Feed Rate (F) for G01 moves! Example: G01 Z-2 F100',
        initialCode: 'G21 G90\nG00 X0 Y0 Z5\n',
        check: (paths, state) => {
            const hasCut = paths.some(p => 
                p.type === 'LINE' && 
                !p.isRapid && 
                p.end.x === 40 && p.end.y === 0 && p.end.z === -2
            );
            return hasCut;
        }
    },
    {
        id: 'c3',
        title: 'Level 3: Cutting a Square',
        description: 'Cut a 20x20mm square starting from X10 Y10. The depth of cut should be Z-1. Return to Z5 when finished.',
        hint: 'Plan your coordinates: (10,10) -> (30,10) -> (30,30) -> (10,30) -> (10,10).',
        initialCode: 'G21 G90\nG00 X10 Y10 Z5\n',
        check: (paths, state) => {
            // Check for the 4 corners at Z-1
            const corners = [
                {x:30, y:10}, {x:30, y:30}, {x:10, y:30}, {x:10, y:10}
            ];
            const hitCorners = corners.every(c => 
                paths.some(p => p.type === 'LINE' && !p.isRapid && Math.abs(p.end.x - c.x) < 0.1 && Math.abs(p.end.y - c.y) < 0.1 && p.end.z === -1)
            );
            return hitCorners && state.z === 5;
        }
    },
    {
        id: 'c4',
        title: 'Level 4: The Drilling Cycle',
        description: 'Simulate a drilling operation. Move to X20 Y20, "drill" down to Z-5, retract to Z5. Then move to X40 Y20, drill to Z-5, and retract.',
        hint: 'You can simulate drilling with G01 down and G00 up. Do this for both locations.',
        initialCode: 'G21 G90\nG00 Z5\n',
        check: (paths, state) => {
            const drill1 = paths.some(p => p.type === 'LINE' && p.end.x === 20 && p.end.y === 20 && p.end.z === -5 && !p.isRapid);
            const drill2 = paths.some(p => p.type === 'LINE' && p.end.x === 40 && p.end.y === 20 && p.end.z === -5 && !p.isRapid);
            return drill1 && drill2;
        }
    },
    {
        id: 'c5',
        title: 'Level 5: Half Circle',
        description: 'Cut a semi-circle (arc) with a radius of 20mm. Start at X0 Y20, and cut a clockwise arc (G02) to X40 Y20 with a center offset of I20 J0.',
        hint: 'Start point is (0,20). End point is (40,20). Center is relative to start: I=20 (X+20), J=0.',
        initialCode: 'G21 G90\nG00 X0 Y20 Z5\nG01 Z-1 F100\n',
        check: (paths, state) => {
            return paths.some(p => p.type === 'ARC' && p.isClockwise && Math.abs(p.radius - 20) < 0.1);
        }
    },
    {
        id: 'c6',
        title: 'Level 6: The Ramp',
        description: 'Instead of plunging straight down, cut a ramp. Move from X0 Y0 Z0 to X40 Y0 Z-5 in a single G01 line.',
        hint: 'G01 allows movement in X, Y, and Z simultaneously. Just specify all coordinates in one line.',
        initialCode: 'G21 G90\nG00 X0 Y0 Z0\n',
        check: (paths, state) => {
            return paths.some(p => 
                p.type === 'LINE' && !p.isRapid &&
                Math.abs(p.start.x - 0) < 0.1 && Math.abs(p.start.z - 0) < 0.1 &&
                Math.abs(p.end.x - 40) < 0.1 && Math.abs(p.end.z + 5) < 0.1
            );
        }
    },
    {
        id: 'c7',
        title: 'Level 7: The Triangle',
        description: 'Cut an equilateral triangle with side length 30mm. Start at X0 Y0 Z-1. The top vertex should be at X15 Y25.98. Return to X0 Y0.',
        hint: 'Points: (0,0) -> (30,0) -> (15, 25.98) -> (0,0). Cut at depth Z-1.',
        initialCode: 'G21 G90\nG00 X0 Y0 Z5\nG01 Z-1 F100\n',
        check: (paths, state) => {
             const p1 = paths.some(p => p.type === 'LINE' && Math.abs(p.end.x - 30) < 0.1 && Math.abs(p.end.y - 0) < 0.1);
             const p2 = paths.some(p => p.type === 'LINE' && Math.abs(p.end.x - 15) < 0.1 && Math.abs(p.end.y - 25.98) < 0.1);
             const p3 = paths.some(p => p.type === 'LINE' && Math.abs(p.end.x - 0) < 0.1 && Math.abs(p.end.y - 0) < 0.1);
             return p1 && p2 && p3;
        }
    },
    {
        id: 'c8',
        title: 'Level 8: Incremental Mode',
        description: 'Use incremental positioning (G91) to cut a 10x10 square. Start at X10 Y10 Z-1.',
        hint: 'After G00 X10 Y10, switch to G91. Then moving "X10" means "Move 10mm to the right from where I am now".',
        initialCode: 'G21 G90\nG00 X10 Y10 Z5\nG01 Z-1 F100\n',
        check: (paths, state) => {
             // We can't easily check for G91 usage in the path history (which stores abs coords), 
             // but we can check if the square was formed correctly 10x10 starting at 10,10.
             // (10,10) -> (20,10) -> (20,20) -> (10,20) -> (10,10)
             const squarePath = paths.filter(p => p.type === 'LINE' && !p.isRapid && p.end.z === -1);
             if (squarePath.length < 4) return false;
             // Check bounding box of cuts
             const xs = squarePath.map(p => p.end.x);
             const ys = squarePath.map(p => p.end.y);
             return Math.max(...xs) === 20 && Math.min(...xs) === 10 && Math.max(...ys) === 20 && Math.min(...ys) === 10;
        }
    },
    {
        id: 'c9',
        title: 'Level 9: The Helix',
        description: 'Perform a helical cut. Make a full circle (Radius 10) starting at X10 Y0, while simultaneously moving down to Z-5.',
        hint: 'Use G02 or G03 with X, Y, I, J AND Z coordinates. The Z moves linearly while the XY moves circularly.',
        initialCode: 'G21 G90\nG00 X10 Y0 Z0\n',
        check: (paths, state) => {
            return paths.some(p => 
                p.type === 'ARC' && 
                Math.abs(p.end.z + 5) < 0.1 && 
                Math.abs(p.start.z - 0) < 0.1 &&
                Math.abs(p.radius - 10) < 0.1
            );
        }
    },
    {
        id: 'c10',
        title: 'Level 10: Master Challenge',
        description: 'Cut a "Slot" shape. Two circles of radius 10 at X0 Y0 and X40 Y0, connected by tangential lines. Cut the outline at Z-2.',
        hint: 'Arc at (0,0) -> Line to top of circle at (40,0) -> Arc around -> Line back.',
        initialCode: 'G21 G90\nG00 X0 Y10 Z5\nG01 Z-2 F100\n',
        check: (paths, state) => {
             // Simplified check: Did they hit the extents?
             const cutPaths = paths.filter(p => {
                 // Check if it's a cutting move (ARC or non-rapid LINE)
                 if (p.type === 'LINE' && p.isRapid) return false;
                 return p.end.z === -2;
             });
             const maxX = Math.max(...cutPaths.map(p => p.end.x));
             const minX = Math.min(...cutPaths.map(p => p.end.x));
             // X0-10 to X40+10? X range -10 to 50.
             return maxX >= 49 && minX <= -9;
        }
    }
];
