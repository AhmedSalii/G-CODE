
import React from 'react';
import type { MachineState } from '../types';

interface StateDisplayProps {
    state: MachineState;
}

const StateItem: React.FC<{ label: string; value: string | number; color?: string }> = ({ label, value, color = 'text-cyan-400' }) => (
    <div className="flex flex-col items-center bg-gray-700/50 p-2 rounded-md flex-1 text-center">
        <span className="text-xs text-gray-400">{label}</span>
        <span className={`font-bold text-lg ${color}`}>{value}</span>
    </div>
);

export const StateDisplay: React.FC<StateDisplayProps> = ({ state }) => {
    return (
        <div className="shrink-0 bg-gray-800/50 border border-gray-700 rounded-lg p-3">
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
                <StateItem label="X" value={state.x.toFixed(3)} />
                <StateItem label="Y" value={state.y.toFixed(3)} />
                <StateItem label="Z" value={state.z.toFixed(3)} color={state.z > 0 ? 'text-red-400' : 'text-cyan-400'}/>
                <StateItem label="Mode" value={state.mode} />
                <StateItem label="Positioning" value={state.positioning} />
                <StateItem label="Units" value={state.units} />
                <StateItem label="Plane" value={state.plane} />
            </div>
        </div>
    );
};
