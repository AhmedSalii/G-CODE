
import React from 'react';
import { GCODE_REFERENCE } from '../constants';

export const GCodeReference: React.FC = () => {
    return (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-3">
            <h3 className="text-lg font-bold mb-2 text-gray-300">G-Code Reference</h3>
            <div className="flex flex-wrap gap-2">
                {Object.entries(GCODE_REFERENCE).map(([code, info]) => (
                    <div key={code} className="group relative">
                        <span className="cursor-pointer px-2 py-1 bg-gray-700 rounded-md text-cyan-400 text-sm">
                            {code}
                        </span>
                        <div className="absolute bottom-full mb-2 w-64 p-2 bg-gray-900 border border-cyan-500 rounded-lg text-sm text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                            <h4 className="font-bold">{info.summary}</h4>
                            <p className="text-xs text-gray-400">{info.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
