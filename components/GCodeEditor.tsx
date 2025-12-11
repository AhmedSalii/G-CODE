
import React, { useRef } from 'react';
import { PlayIcon, PauseIcon, StepIcon, ResetIcon } from './icons';
import { SAMPLES } from '../constants';

interface GCodeEditorProps {
    code: string;
    onCodeChange: (code: string) => void;
    currentLine: number;
    isRunning: boolean;
    onPlayPause: () => void;
    onStep: () => void;
    onReset: () => void;
    error: string | null;
    onSampleChange: (name: string) => void;
    speed: number;
    onSpeedChange: (speed: number) => void;
}

export const GCodeEditor: React.FC<GCodeEditorProps> = ({ code, onCodeChange, currentLine, isRunning, onPlayPause, onStep, onReset, error, onSampleChange, speed, onSpeedChange }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const highlightRef = useRef<HTMLDivElement>(null);

    const handleScroll = () => {
        if (textareaRef.current && highlightRef.current) {
            highlightRef.current.scrollTop = textareaRef.current.scrollTop;
            highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
        }
    };

    const renderCodeWithHighlight = () => {
        const lines = code.split('\n');
        return lines.map((line, index) => (
            <div key={index} className={`flex ${index === currentLine ? 'bg-cyan-500/20' : ''}`}>
                <span className="shrink-0 w-8 text-right mr-4 text-gray-500 select-none">{index + 1}</span>
                <span className="whitespace-pre">{line}</span> 
                {/* whitespace-pre ensures empty lines have height if they have content, but empty strings collapse. Adding a space or min-height might be needed for truly empty lines, but usually G-code has newline chars. */}
                {line.length === 0 && <span className="invisible">A</span>}
            </div>
        ));
    };
    
    return (
        <div className="flex flex-col h-full bg-gray-800/50 border border-gray-700 rounded-lg">
            <div className="p-2 flex justify-between items-center border-b border-gray-700">
                <h2 className="font-bold text-gray-300">G-Code Editor</h2>
                <select
                    onChange={(e) => onSampleChange(e.target.value)}
                    className="bg-gray-700 border border-gray-600 text-white text-xs rounded-md p-1 outline-none focus:ring-2 focus:ring-cyan-500"
                    defaultValue={Object.keys(SAMPLES)[0]}
                >
                    {Object.keys(SAMPLES).map(name => (
                        <option key={name} value={name}>{name}</option>
                    ))}
                </select>
            </div>
            <div className="relative flex-grow overflow-hidden">
                {/* Highlight/Background Layer */}
                <div 
                    ref={highlightRef}
                    className="absolute inset-0 p-2 font-mono text-sm leading-6 overflow-hidden pointer-events-none"
                    aria-hidden="true"
                >
                    {renderCodeWithHighlight()}
                </div>

                {/* Input Layer */}
                <textarea
                    ref={textareaRef}
                    value={code}
                    onChange={(e) => onCodeChange(e.target.value)}
                    onScroll={handleScroll}
                    className="absolute inset-0 w-full h-full p-2 pl-[3.5rem] bg-transparent text-gray-200 caret-cyan-400 resize-none outline-none font-mono text-sm leading-6 whitespace-pre"
                    spellCheck="false"
                />
            </div>
             {error && (
                <div className="p-2 bg-red-900/50 text-red-300 text-sm border-t border-red-700">
                    {error}
                </div>
            )}
             <div className="p-2 border-t border-gray-700 bg-gray-900/50">
                <label className="flex items-center gap-2 text-xs text-gray-400">
                    Speed:
                    <span className="w-10 text-right text-gray-200">{speed}</span>
                    <input
                        type="range"
                        min="1"
                        max="50"
                        value={speed}
                        onChange={(e) => onSpeedChange(Number(e.target.value))}
                        className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    />
                </label>
            </div>
            <div className="flex items-center justify-between p-2 border-t border-gray-700 bg-gray-900/50 rounded-b-lg">
                <p className="text-xs text-gray-400">Line: {currentLine + 1}</p>
                <div className="flex gap-2">
                    <button onClick={onPlayPause} className="p-2 rounded-md bg-gray-700 hover:bg-cyan-600 transition-colors" title={isRunning ? "Pause" : "Play"}>
                        {isRunning ? <PauseIcon /> : <PlayIcon />}
                    </button>
                    <button onClick={onStep} disabled={isRunning} className="p-2 rounded-md bg-gray-700 hover:bg-cyan-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" title="Step">
                        <StepIcon />
                    </button>
                    <button onClick={onReset} className="p-2 rounded-md bg-gray-700 hover:bg-red-600 transition-colors" title="Reset">
                        <ResetIcon />
                    </button>
                </div>
            </div>
        </div>
    );
};
