
import type { Command, MachineState, PathSegment, Point } from '../types';

export const interpretCommand = (command: Command, state: MachineState): { newState: MachineState; path: PathSegment | null } => {
    const newState = { ...state };
    let path: PathSegment | null = null;
    const { params } = command;

    let gcode = command.gcode;
    if (gcode === 'MODAL' && (params.X !== undefined || params.Y !== undefined || params.Z !== undefined)) {
        gcode = newState.mode;
    }

    const startPoint: Point = { x: newState.x, y: newState.y, z: newState.z };
    
    let targetX, targetY, targetZ;
    if (newState.positioning === 'G90') { // Absolute
        targetX = params.X ?? newState.x;
        targetY = params.Y ?? newState.y;
        targetZ = params.Z ?? newState.z;
    } else { // G91 - Incremental
        targetX = newState.x + (params.X ?? 0);
        targetY = newState.y + (params.Y ?? 0);
        targetZ = newState.z + (params.Z ?? 0);
    }
    
    switch (gcode) {
        case 'G00':
        case 'G01':
            newState.mode = gcode as 'G00' | 'G01';
            const endPoint: Point = { x: targetX, y: targetY, z: targetZ };
            path = {
                type: 'LINE',
                start: startPoint,
                end: endPoint,
                isRapid: gcode === 'G00',
            };
            newState.x = endPoint.x;
            newState.y = endPoint.y;
            newState.z = endPoint.z;
            break;

        case 'G02': // Clockwise Arc
        case 'G03': // Counter-Clockwise Arc
            newState.mode = gcode as 'G02' | 'G03';
            const arcEndPoint: Point = {
                x: targetX,
                y: targetY,
                z: startPoint.z, // Z is constant for a G17 arc
            };
            
            const i = params.I ?? 0;
            const j = params.J ?? 0;

            const center: { x: number, y: number } = {
                x: startPoint.x + i,
                y: startPoint.y + j,
            };
            
            const radius = Math.sqrt(i * i + j * j);

            path = {
                type: 'ARC',
                start: startPoint,
                end: arcEndPoint,
                center,
                radius,
                isClockwise: gcode === 'G02',
            };

            newState.x = arcEndPoint.x;
            newState.y = arcEndPoint.y;
            // newState.z remains the same
            break;

        // Non-motion commands
        case 'G17':
        case 'G18':
        case 'G19':
            newState.plane = gcode as 'G17' | 'G18' | 'G19';
            break;
        case 'G20':
        case 'G21':
            newState.units = gcode as 'G20' | 'G21';
            break;
        case 'G90':
        case 'G91':
            newState.positioning = gcode as 'G90' | 'G91';
            break;
    }

    return { newState, path };
};
