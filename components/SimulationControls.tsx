
import React from 'react';

interface SimulationControlsProps {
    stockWidth: number;
    onStockWidthChange: (value: number) => void;
    stockHeight: number;
    onStockHeightChange: (value: number) => void;
    toolDiameter: number;
    onToolDiameterChange: (value: number) => void;
}

const ControlInput: React.FC<{ label: string; value: number; onChange: (value: number) => void }> = ({ label, value, onChange }) => (
    <div className="flex flex-col items-center bg-gray-700/50 p-2 rounded-md flex-1 text-center">
        <label className="text-xs text-gray-400 mb-1">{label}</label>
        <input
            type="number"
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
            className="w-full bg-gray-800 text-center font-bold text-lg text-cyan-400 rounded-md border border-gray-600 outline-none focus:ring-2 focus:ring-cyan-500"
        />
    </div>
);


export const SimulationControls: React.FC<SimulationControlsProps> = ({
    stockWidth, onStockWidthChange,
    stockHeight, onStockHeightChange,
    toolDiameter, onToolDiameterChange
}) => {
    return (
        <div className="shrink-0 bg-gray-800/50 border border-gray-700 rounded-lg p-3">
             <div className="grid grid-cols-3 gap-3">
                <ControlInput label="Stock Width (mm)" value={stockWidth} onChange={onStockWidthChange} />
                <ControlInput label="Stock Height (mm)" value={stockHeight} onChange={onStockHeightChange} />
                <ControlInput label="Tool Diameter (mm)" value={toolDiameter} onChange={onToolDiameterChange} />
             </div>
        </div>
    );
};
