
import type { Command, CommandParams } from '../types';

export const parseGCodeLine = (line: string): Command | null => {
    // Remove comments (in parentheses) and whitespace
    const cleanedLine = line.replace(/\(.*?\)/g, '').trim().toUpperCase();
    if (!cleanedLine) {
        return null;
    }

    const tokens = cleanedLine.match(/[A-Z]([-+]?[0-9]*\.?[0-9]+)/g) || [];
    if (tokens.length === 0) {
        return null;
    }

    let gcode: string | null = null;
    const params: CommandParams = {};

    tokens.forEach(token => {
        const letter = token.charAt(0);
        const value = parseFloat(token.substring(1));

        if (letter === 'G') {
            gcode = `G${String(value).padStart(2, '0')}`;
        } else {
            params[letter] = value;
        }
    });

    if (!gcode) {
        // Line might only contain parameters, which implies using the last active G-code mode.
        // The interpreter will handle this logic. For now, we need a placeholder.
        // We'll let the interpreter decide what to do with a parameter-only command.
        return { gcode: 'MODAL', params };
    }

    return { gcode, params };
};
