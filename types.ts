
export interface Point {
    x: number;
    y: number;
    z: number;
}

export interface MachineState {
    x: number;
    y: number;
    z: number;
    mode: 'G00' | 'G01' | 'G02' | 'G03';
    positioning: 'G90' | 'G91';
    units: 'G20' | 'G21'; // G20: inches, G21: mm
    plane: 'G17' | 'G18' | 'G19'; // XY, XZ, YZ
}

export interface CommandParams {
    [key: string]: number;
}

export interface Command {
    gcode: string;
    params: CommandParams;
}

export type PathSegment = {
    type: 'LINE';
    start: Point;
    end: Point;
    isRapid: boolean;
} | {
    type: 'ARC';
    start: Point;
    end: Point;
    center: { x: number; y: number };
    radius: number;
    isClockwise: boolean;
};

export interface Challenge {
    id: string;
    title: string;
    description: string;
    hint: string;
    initialCode: string;
    check: (paths: PathSegment[], state: MachineState) => boolean;
}
