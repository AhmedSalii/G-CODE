
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { GCodeEditor } from './components/GCodeEditor';
import { CanvasVisualizer } from './components/CanvasVisualizer';
import { StateDisplay } from './components/StateDisplay';
import { GCodeReference } from './components/GCodeReference';
import { ChallengePanel } from './components/ChallengePanel';
import type { MachineState, Command, PathSegment, Challenge } from './types';
import { SAMPLE_GCODE, SAMPLES } from './constants';
import { CHALLENGES } from './challenges';
import { parseGCodeLine } from './services/gcodeParser';
import { interpretCommand } from './services/gcodeInterpreter';

const App: React.FC = () => {
    const [gcode, setGcode] = useState<string>(SAMPLE_GCODE);
    const [lines, setLines] = useState<string[]>([]);
    
    const initialMachineState: MachineState = {
        x: 0, y: 0, z: 0,
        mode: 'G00',
        positioning: 'G90',
        units: 'G21',
        plane: 'G17'
    };

    const [machineState, setMachineState] = useState<MachineState>(initialMachineState);
    const [visualizerState, setVisualizerState] = useState<MachineState>(initialMachineState);
    const [paths, setPaths] = useState<PathSegment[]>([]);
    const [currentLine, setCurrentLine] = useState<number>(0);
    const [isRunning, setIsRunning] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [simulationSpeed, setSimulationSpeed] = useState<number>(25);

    // Challenge Mode State
    const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
    const [showChallengeMenu, setShowChallengeMenu] = useState(false);
    const [verificationResult, setVerificationResult] = useState<'success' | 'failure' | null>(null);

    const animationFrameId = useRef<number>();
    const isRunningRef = useRef(isRunning);
    const machineStateRef = useRef(machineState);

    const animationState = useRef<{
        startTime: number;
        duration: number;
        startState: MachineState;
        endState: MachineState;
        path: NonNullable<ReturnType<typeof interpretCommand>['path']>;
    } | null>(null);
    
    useEffect(() => { isRunningRef.current = isRunning; }, [isRunning]);
    useEffect(() => { machineStateRef.current = machineState; }, [machineState]);

    useEffect(() => {
        setLines(gcode.split('\n').filter(line => line.trim() !== ''));
        resetSimulation();
    }, [gcode]);

    const resetSimulation = useCallback(() => {
        setIsRunning(false);
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
        }
        animationState.current = null;
        setMachineState(initialMachineState);
        setVisualizerState(initialMachineState);
        setPaths([]);
        setCurrentLine(0);
        setError(null);
    }, [initialMachineState]);
    
    const step = useCallback(() => {
        if (isRunning || currentLine >= lines.length) return;
        const line = lines[currentLine];
        const command: Command | null = parseGCodeLine(line);
        if (command) {
            try {
                const result = interpretCommand(command, machineState);
                if (result.path) {
                    setPaths(prev => [...prev, result.path!]);
                }
                setMachineState(result.newState);
                setVisualizerState(result.newState);
                setError(null);
            } catch(e) {
                if (e instanceof Error) {
                    setError(`Error on line ${currentLine + 1}: ${e.message}`);
                } else {
                    setError(`An unknown error occurred on line ${currentLine + 1}`);
                }
                return;
            }
        }
        setCurrentLine(prev => prev + 1);
    }, [currentLine, lines, machineState, isRunning]);

    const animate = useCallback((timestamp: number) => {
        if (!isRunningRef.current) return;

        if (!animationState.current) {
            if (currentLine >= lines.length) {
                setIsRunning(false);
                return;
            }
            const line = lines[currentLine];
            const command = parseGCodeLine(line);
            if (command) {
                const result = interpretCommand(command, machineStateRef.current);
                if (result.path) {
                    let distance = 0;
                    if(result.path.type === 'LINE') {
                        const { start, end } = result.path;
                        distance = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2) + Math.pow(end.z - start.z, 2));
                    } else {
                        const { radius, start, end } = result.path;
                        const isFullCircle = Math.abs(start.x - end.x) < 1e-6 && Math.abs(start.y - end.y) < 1e-6 && radius > 1e-6;
                        if(isFullCircle) {
                            distance = 2 * Math.PI * radius;
                        } else {
                            const angle = 2 * Math.asin(Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)) / (2 * radius));
                            distance = radius * Math.abs(angle);
                        }
                    }
                    animationState.current = {
                        startTime: timestamp,
                        duration: distance * simulationSpeed,
                        startState: machineStateRef.current,
                        endState: result.newState,
                        path: result.path,
                    };
                } else {
                    setMachineState(result.newState);
                    setVisualizerState(result.newState);
                    setCurrentLine(prev => prev + 1);
                }
            } else {
                setCurrentLine(prev => prev + 1);
            }
        }

        if (animationState.current) {
            const { startTime, duration, startState, endState, path } = animationState.current;
            const elapsed = timestamp - startTime;
            const progress = duration > 0 ? Math.min(elapsed / duration, 1) : 1;

            if (path.type === 'LINE') {
                const newX = startState.x + (endState.x - startState.x) * progress;
                const newY = startState.y + (endState.y - startState.y) * progress;
                const newZ = startState.z + (endState.z - startState.z) * progress;
                setVisualizerState(prev => ({ ...prev, x: newX, y: newY, z: newZ }));
            } else {
                 const startAngle = Math.atan2(path.start.y - path.center.y, path.start.x - path.center.x);
                 let endAngle = Math.atan2(path.end.y - path.center.y, path.end.x - path.center.x);
                 const isFullCircle = Math.abs(path.start.x - path.end.x) < 1e-6 && Math.abs(path.start.y - path.end.y) < 1e-6 && path.radius > 1e-6;
                 
                 if (isFullCircle) {
                    endAngle = startAngle + (path.isClockwise ? -2 * Math.PI : 2 * Math.PI);
                 } else {
                    if (path.isClockwise && endAngle > startAngle) endAngle -= 2 * Math.PI;
                    if (!path.isClockwise && endAngle < startAngle) endAngle += 2 * Math.PI;
                 }
                 const currentAngle = startAngle + (endAngle - startAngle) * progress;
                 const newX = path.center.x + path.radius * Math.cos(currentAngle);
                 const newY = path.center.y + path.radius * Math.sin(currentAngle);
                 setVisualizerState(prev => ({...prev, x: newX, y: newY, z: path.start.z}));
            }

            if (progress >= 1) {
                setPaths(prev => [...prev, path]);
                setMachineState(endState);
                setCurrentLine(prev => prev + 1);
                animationState.current = null;
            }
        }
        
        animationFrameId.current = requestAnimationFrame(animate);
    }, [currentLine, lines, simulationSpeed]);


    useEffect(() => {
        if (isRunning) {
            animationFrameId.current = requestAnimationFrame(animate);
        } else {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        }
        return () => {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, [isRunning, animate]);


    const handlePlayPause = () => {
        if (currentLine >= lines.length) {
            resetSimulation();
            setTimeout(() => setIsRunning(true), 100);
        } else {
            setIsRunning(!isRunning);
        }
    };

    const handleSampleChange = (sampleName: string) => {
        setGcode(SAMPLES[sampleName as keyof typeof SAMPLES]);
        setActiveChallenge(null); // Exit challenge mode on manual sample change
        setVerificationResult(null);
    };

    const startChallenge = (challenge: Challenge) => {
        setActiveChallenge(challenge);
        setGcode(challenge.initialCode);
        setVerificationResult(null);
        setShowChallengeMenu(false);
        resetSimulation();
    };

    const verifyChallenge = () => {
        if (!activeChallenge) return;
        // Verify based on current machine state and paths
        const success = activeChallenge.check(paths, machineState);
        setVerificationResult(success ? 'success' : 'failure');
    };

    const exitChallenge = () => {
        setActiveChallenge(null);
        setVerificationResult(null);
        setGcode(SAMPLE_GCODE);
        resetSimulation();
    }


    return (
        <div className="flex flex-col h-screen font-mono bg-gray-900 text-gray-200">
            <Header onOpenChallenges={() => setShowChallengeMenu(true)} />
            
            <main className="flex-grow flex flex-col lg:flex-row p-4 gap-4 overflow-hidden relative">
                
                {/* Challenge Selection Modal */}
                {showChallengeMenu && (
                    <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                        <div className="bg-gray-800 border border-gray-600 rounded-lg p-6 max-w-2xl w-full shadow-2xl">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-2xl font-bold text-white">Select a Challenge</h2>
                                <button onClick={() => setShowChallengeMenu(false)} className="text-gray-400 hover:text-white">✕</button>
                            </div>
                            <div className="grid gap-4 max-h-[60vh] overflow-y-auto">
                                {CHALLENGES.map(challenge => (
                                    <button 
                                        key={challenge.id}
                                        onClick={() => startChallenge(challenge)}
                                        className="text-left p-4 bg-gray-700 hover:bg-gray-600 rounded-lg border border-gray-600 hover:border-cyan-500 transition-all"
                                    >
                                        <h3 className="font-bold text-cyan-400 text-lg">{challenge.title}</h3>
                                        <p className="text-sm text-gray-300">{challenge.description}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex flex-col lg:w-1/3 xl:w-1/4 h-full gap-4">
                    <GCodeEditor
                        code={gcode}
                        onCodeChange={setGcode}
                        currentLine={currentLine}
                        isRunning={isRunning}
                        onPlayPause={handlePlayPause}
                        onStep={step}
                        onReset={resetSimulation}
                        error={error}
                        onSampleChange={handleSampleChange}
                        speed={simulationSpeed}
                        onSpeedChange={setSimulationSpeed}
                    />
                </div>
                <div className="flex flex-col lg:w-2/3 xl:w-3/4 h-full gap-4">
                    
                    {activeChallenge && (
                        <ChallengePanel 
                            challenge={activeChallenge} 
                            onVerify={verifyChallenge} 
                            onExit={exitChallenge}
                            verificationResult={verificationResult}
                        />
                    )}

                    <div className="flex-grow relative border border-gray-700 rounded-lg bg-gray-800/50 p-2">
                         <CanvasVisualizer
                            paths={paths}
                            machineState={visualizerState}
                            activePath={animationState.current?.path || null}
                         />
                    </div>
                    {!activeChallenge && <StateDisplay state={visualizerState} />}
                </div>
            </main>
            <footer className="shrink-0 p-4 pt-0">
                <GCodeReference />
            </footer>
        </div>
    );
};

export default App;
