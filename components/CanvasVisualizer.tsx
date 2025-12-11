
import React, { useRef, useEffect, useState } from 'react';
import type { PathSegment, MachineState, Point } from '../types';

interface CanvasVisualizerProps {
    paths: PathSegment[];
    machineState: MachineState;
    activePath: PathSegment | null;
}

const STOCK_DIMENSIONS = { width: 80, depth: 80, height: 10 };

// Isometric projection setup
const isoAngle = Math.PI / 6; // 30 degrees
const cosAngle = Math.cos(isoAngle);
const sinAngle = Math.sin(isoAngle);

const project = (p: Point): { x: number; y: number } => ({
    x: (p.x - p.y) * cosAngle,
    y: (p.x + p.y) * sinAngle - p.z, // Corrected Z-axis: -z goes UP in canvas coords
});

const generateArcPoints = (path: Extract<PathSegment, { type: 'ARC' }>, segments = 36, limitAngle?: number): Point[] => {
    const points: Point[] = [];
    const { start, end, center, radius, isClockwise } = path;

    const startAngle = Math.atan2(start.y - center.y, start.x - center.x);
    let endAngle = Math.atan2(end.y - center.y, end.x - center.x);

    const isFullCircle = Math.abs(start.x - end.x) < 1e-6 && Math.abs(start.y - end.y) < 1e-6 && radius > 1e-6;

    if (isFullCircle) {
      endAngle = startAngle + (isClockwise ? -2 * Math.PI : 2 * Math.PI);
    } else {
      if (isClockwise && endAngle > startAngle) endAngle -= 2 * Math.PI;
      if (!isClockwise && endAngle < startAngle) endAngle += 2 * Math.PI;
    }

    let totalAngle = endAngle - startAngle;

    for (let i = 0; i <= segments; i++) {
        const angle = startAngle + totalAngle * (i / segments);
        points.push({
            x: center.x + radius * Math.cos(angle),
            y: center.y + radius * Math.sin(angle),
            z: start.z, 
        });
    }
    return points;
};

const generatePartialArcPoints = (path: Extract<PathSegment, { type: 'ARC' }>, currentPos: Point, segments = 18): Point[] => {
    const points: Point[] = [];
    const { start, center, radius, isClockwise } = path;
    const startAngle = Math.atan2(start.y - center.y, start.x - center.x);
    let endAngle = Math.atan2(currentPos.y - center.y, currentPos.x - center.x);
    
    if (isClockwise) {
        if (endAngle > startAngle) endAngle -= 2 * Math.PI;
        if (startAngle - endAngle > 2 * Math.PI) endAngle += 2 * Math.PI;
    } else {
        if (endAngle < startAngle) endAngle += 2 * Math.PI;
        if (endAngle - startAngle > 2 * Math.PI) endAngle -= 2 * Math.PI;
    }
    const totalAngle = endAngle - startAngle;
    for (let i = 0; i <= segments; i++) {
        const angle = startAngle + totalAngle * (i / segments);
        points.push({
            x: center.x + radius * Math.cos(angle),
            y: center.y + radius * Math.sin(angle),
            z: start.z,
        });
    }
    points.push(currentPos);
    return points;
}

export const CanvasVisualizer: React.FC<CanvasVisualizerProps> = ({ paths, machineState, activePath }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    
    // Viewport State
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const isDragging = useRef(false);
    const lastMousePos = useRef({ x: 0, y: 0 });

    const handleWheel = (e: React.WheelEvent) => {
        const zoomSensitivity = 0.001;
        const newZoom = Math.min(Math.max(0.1, zoom - e.deltaY * zoomSensitivity), 10);
        setZoom(newZoom);
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        isDragging.current = true;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging.current) return;
        const dx = e.clientX - lastMousePos.current.x;
        const dy = e.clientY - lastMousePos.current.y;
        setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
        lastMousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
        isDragging.current = false;
    };

    const draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
        ctx.clearRect(0, 0, width, height);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const BASE_SCALE = 4;
        const scale = BASE_SCALE * zoom;
        const centerX = width / 2 + pan.x;
        const centerY = height / 2 + (STOCK_DIMENSIONS.height * scale) / 2 + pan.y;

        const transform = (p: { x: number; y: number }) => ({
            x: centerX + p.x * scale,
            y: centerY + p.y * scale,
        });

        const drawSegment = (p1: Point, p2: Point, color: string, dashed: boolean, widthPx: number = 2) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = widthPx;
            ctx.setLineDash(dashed ? [4, 4] : []);
            ctx.beginPath();
            const start = transform(project(p1));
            const end = transform(project(p2));
            ctx.moveTo(start.x, start.y);
            ctx.lineTo(end.x, end.y);
            ctx.stroke();
        };

        const drawText = (text: string, p: Point, color: string) => {
            const pt = transform(project(p));
            ctx.fillStyle = color;
            ctx.font = 'bold 12px monospace';
            ctx.fillText(text, pt.x + 5, pt.y - 5);
        };

        // --- Draw Grid ---
        const gridSize = 100;
        const step = 20;
        ctx.strokeStyle = 'rgba(75, 85, 99, 0.2)'; 
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        
        for (let i = -gridSize; i <= gridSize; i += step) {
            const p1 = transform(project({ x: -gridSize, y: i, z: 0 }));
            const p2 = transform(project({ x: gridSize, y: i, z: 0 }));
            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();

            const p3 = transform(project({ x: i, y: -gridSize, z: 0 }));
            const p4 = transform(project({ x: i, y: gridSize, z: 0 }));
            ctx.beginPath(); ctx.moveTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.stroke();
        }

        // --- Draw Stock Box (Bottom only for reference) ---
        const stockW = STOCK_DIMENSIONS.width;
        const stockD = STOCK_DIMENSIONS.depth;
        const stockCorners = [
            { x: -stockW/2, y: -stockD/2, z: 0 },
            { x:  stockW/2, y: -stockD/2, z: 0 },
            { x:  stockW/2, y:  stockD/2, z: 0 },
            { x: -stockW/2, y:  stockD/2, z: 0 },
        ];
        ctx.strokeStyle = 'rgba(156, 163, 175, 0.3)';
        ctx.beginPath();
        stockCorners.forEach((p, i) => {
             const pt = transform(project(p));
             if (i===0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.stroke();

        // --- Draw Axes ---
        // X Axis (Red)
        drawSegment({x:0,y:0,z:0}, {x:50,y:0,z:0}, '#f87171', false, 2);
        drawText("X", {x:50,y:0,z:0}, '#f87171');
        // Y Axis (Green)
        drawSegment({x:0,y:0,z:0}, {x:0,y:50,z:0}, '#4ade80', false, 2);
        drawText("Y", {x:0,y:50,z:0}, '#4ade80');
        // Z Axis (Blue)
        drawSegment({x:0,y:0,z:0}, {x:0,y:0,z:50}, '#60a5fa', false, 2);
        drawText("Z", {x:0,y:0,z:50}, '#60a5fa');

        // --- Draw Paths ---
        paths.forEach(path => {
            if (path.type === 'LINE') {
                const color = path.isRapid ? 'rgba(255, 87, 87, 0.4)' : '#06b6d4';
                drawSegment(path.start, path.end, color, path.isRapid, path.isRapid ? 1 : 2);
            } else if (path.type === 'ARC') {
                ctx.strokeStyle = '#06b6d4';
                ctx.setLineDash([]);
                ctx.lineWidth = 2;
                const arcPoints = generateArcPoints(path);
                ctx.beginPath();
                arcPoints.forEach((p, i) => {
                    const projected = transform(project(p));
                    if (i === 0) ctx.moveTo(projected.x, projected.y);
                    else ctx.lineTo(projected.x, projected.y);
                });
                ctx.stroke();
            }
        });

        // --- Draw Active Path ---
        if (activePath) {
             if (activePath.type === 'LINE') {
                const color = activePath.isRapid ? 'rgba(255, 87, 87, 0.4)' : '#06b6d4';
                drawSegment(activePath.start, machineState, color, activePath.isRapid, activePath.isRapid ? 1 : 2);
             } else if (activePath.type === 'ARC') {
                ctx.strokeStyle = '#06b6d4';
                ctx.setLineDash([]);
                ctx.lineWidth = 2;
                const arcPoints = generatePartialArcPoints(activePath, machineState);
                ctx.beginPath();
                arcPoints.forEach((p, i) => {
                    const projected = transform(project(p));
                    if (i === 0) ctx.moveTo(projected.x, projected.y);
                    else ctx.lineTo(projected.x, projected.y);
                });
                ctx.stroke();
             }
        }

        // --- Draw Tool Head ---
        const toolPos = machineState;
        const isCutting = toolPos.z < 0; 
        const toolTip = transform(project(toolPos));
        const toolTop = transform(project({ ...toolPos, z: toolPos.z + 15 }));
        
        ctx.strokeStyle = isCutting ? '#0891b2' : '#fca5a5';
        ctx.lineWidth = 4 * zoom; // Scale tool width with zoom
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(toolTip.x, toolTip.y);
        ctx.lineTo(toolTop.x, toolTop.y);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(toolTip.x, toolTip.y, 2 * zoom, 0, 2 * Math.PI);
        ctx.fill();
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const context = canvas.getContext('2d');
        if (!context) return;
        
        const resizeObserver = new ResizeObserver(entries => {
            const entry = entries[0];
            const { width, height } = entry.contentRect;
            canvas.width = width;
            canvas.height = height;
            draw(context, width, height);
        });
        resizeObserver.observe(container);
        return () => resizeObserver.disconnect();
    }, [draw]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        if (!context) return;
        draw(context, canvas.width, canvas.height);
    }, [paths, machineState, activePath, zoom, pan]);


    return (
        <div 
            ref={containerRef} 
            className="absolute inset-0 w-full h-full bg-gray-900 rounded-lg overflow-hidden cursor-move"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            <canvas ref={canvasRef} />
            
            {/* Zoom Controls */}
            <div className="absolute top-4 right-4 flex flex-col gap-2">
                <button onClick={() => setZoom(z => Math.min(z + 0.5, 10))} className="p-2 bg-gray-800 text-cyan-400 rounded hover:bg-gray-700 font-bold border border-gray-700 shadow">+</button>
                <button onClick={() => setZoom(z => Math.max(z - 0.5, 0.1))} className="p-2 bg-gray-800 text-cyan-400 rounded hover:bg-gray-700 font-bold border border-gray-700 shadow">-</button>
                <button onClick={() => { setZoom(1); setPan({x:0, y:0}); }} className="p-2 bg-gray-800 text-gray-400 rounded hover:bg-gray-700 text-xs border border-gray-700 shadow">RST</button>
            </div>

            {/* Axis Legend */}
            <div className="absolute bottom-2 left-2 flex flex-col gap-1 text-[10px] bg-black/50 p-1 rounded font-mono pointer-events-none select-none">
                 <div className="text-gray-400 mb-1 border-b border-gray-600 pb-1">Controls: Drag to Pan, Scroll to Zoom</div>
                 <div className="flex items-center gap-2"><span className="text-red-400 font-bold">X</span> <div className="w-4 h-0.5 bg-red-400"></div></div>
                 <div className="flex items-center gap-2"><span className="text-green-400 font-bold">Y</span> <div className="w-4 h-0.5 bg-green-400"></div></div>
                 <div className="flex items-center gap-2"><span className="text-blue-400 font-bold">Z</span> <div className="w-4 h-0.5 bg-blue-400"></div></div>
            </div>
        </div>
    );
};
