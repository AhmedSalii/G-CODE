
import React, { useState } from 'react';
import { Challenge } from '../types';

interface ChallengePanelProps {
    challenge: Challenge;
    onVerify: () => void;
    onExit: () => void;
    verificationResult: 'success' | 'failure' | null;
}

export const ChallengePanel: React.FC<ChallengePanelProps> = ({ challenge, onVerify, onExit, verificationResult }) => {
    const [showHint, setShowHint] = useState(false);

    return (
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 border border-cyan-500/50 rounded-lg p-4 mb-4 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-10">
                <svg className="w-24 h-24 text-cyan-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zm0 9l2.5-1.25L12 8.5l-2.5 1.25L12 11zm0 2.5l-5-2.5-5 2.5L12 22l10-8.5-5-2.5-5 2.5z"/></svg>
            </div>
            
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-cyan-400">{challenge.title}</h3>
                    <button onClick={onExit} className="text-gray-400 hover:text-white text-sm underline">Exit Challenge</button>
                </div>
                
                <p className="text-gray-300 mb-4 text-sm leading-relaxed max-w-xl">{challenge.description}</p>
                
                <div className="flex flex-wrap items-center gap-3">
                    <button 
                        onClick={onVerify}
                        className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded shadow-md transition-colors flex items-center gap-2"
                    >
                        <span>Verify Solution</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </button>
                    
                    <button 
                        onClick={() => setShowHint(!showHint)}
                        className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm rounded transition-colors"
                    >
                        {showHint ? 'Hide Hint' : 'Need a Hint?'}
                    </button>
                </div>

                {showHint && (
                    <div className="mt-3 p-2 bg-yellow-900/30 border border-yellow-700/50 rounded text-yellow-200 text-sm italic">
                        💡 {challenge.hint}
                    </div>
                )}

                {verificationResult === 'success' && (
                    <div className="mt-3 p-3 bg-green-900/40 border border-green-500 rounded text-green-300 font-bold flex items-center gap-2 animate-pulse">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        Success! Challenge Complete.
                    </div>
                )}

                {verificationResult === 'failure' && (
                    <div className="mt-3 p-3 bg-red-900/40 border border-red-500 rounded text-red-300 font-bold flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        Not quite. Check the goal and try again!
                    </div>
                )}
            </div>
        </div>
    );
};
