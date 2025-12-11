
import React from 'react';

interface HeaderProps {
    onOpenChallenges: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenChallenges }) => {
    return (
        <header className="flex items-center justify-between p-4 bg-gray-800/50 border-b border-gray-700 shadow-md">
            <div className="flex items-center">
                <img src="https://picsum.photos/seed/cnc/50/50" alt="CNC Machine" className="w-12 h-12 mr-4 rounded-md object-cover" />
                <div>
                    <h1 className="text-xl font-bold text-cyan-400">G-Code Master</h1>
                    <p className="text-sm text-gray-400">Interactive CNC Simulator</p>
                </div>
            </div>
            <button 
                onClick={onOpenChallenges}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-lg shadow-lg transform transition hover:scale-105"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                </svg>
                Challenges
            </button>
        </header>
    );
};
