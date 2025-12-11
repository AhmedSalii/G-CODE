
export const SAMPLES = {
    'Square with Rounded Corners': `( Centered 60x60 square with 20mm rounded corners )
G21 G90 G17
G00 X10 Y-30 Z5      ( Rapid to start point )
G01 Z-1 F100         ( Plunge down )
G02 X30 Y-10 I0 J20 F200 ( Bottom-right corner )
G01 X30 Y10          ( Right edge )
G02 X10 Y30 I-20 J0  ( Top-right corner )
G01 X-10 Y30         ( Top edge )
G02 X-30 Y10 I0 J-20 ( Top-left corner )
G01 X-30 Y-10        ( Left edge )
G02 X-10 Y-30 I20 J0 ( Bottom-left corner )
G01 X10 Y-30         ( Bottom edge, close loop )
G00 Z5               ( Retract )
G00 X0 Y0            ( Return to origin )
`,
    'Circle Cut': `( G-Code sample for cutting a circle )
G21 G90 G17
G00 X0 Y0 Z5
G00 X30 Y0
G01 Z-2 F100
G02 I-30 J0 F200 ( Full circle cut )
G01 Z5
G00 X0 Y0
`,
    'Incremental Steps': `( G-Code sample using incremental positioning )
G21 G90 G17
G00 X10 Y10 Z5
G01 Z-1 F100
G91 ( Switch to Incremental )
G01 X10 Y10
G01 X10 Y0
G01 X0 Y-10
G01 X-20 Y0
G01 X0 Y10
G01 X10 Y0
G01 X0 Y-10
G90 ( Switch back to Absolute )
G01 Z5
G00 X0 Y0
`
};

export const SAMPLE_GCODE = SAMPLES['Square with Rounded Corners'];


export const GCODE_REFERENCE: { [key: string]: { summary: string; description: string } } = {
    'G00': { summary: 'Rapid Move', description: 'Moves at max speed to specific coordinate. No cutting.' },
    'G01': { summary: 'Linear Interpolation', description: 'Linear cut at defined Feed Rate (F).' },
    'G02': { summary: 'CW Arc', description: 'Clockwise Circular Interpolation.' },
    'G03': { summary: 'CCW Arc', description: 'Counter-Clockwise Circular Interpolation.' },
    'G04': { summary: 'Dwell', description: 'Pause the machine for a specified time (P in ms or X in sec).' },
    'G10': { summary: 'Set Offsets', description: 'Programmatically set work or tool offsets.' },
    'G17': { summary: 'XY Plane', description: 'Select XY plane for arcs.' },
    'G18': { summary: 'XZ Plane', description: 'Select XZ plane for arcs.' },
    'G19': { summary: 'YZ Plane', description: 'Select YZ plane for arcs.' },
    'G20': { summary: 'Units: Inches', description: 'Set units to inches.' },
    'G21': { summary: 'Units: mm', description: 'Set units to millimeters.' },
    'G28': { summary: 'Return Home', description: 'Move to machine reference point (Home).' },
    'G40': { summary: 'Cancel Comp', description: 'Cancel Cutter Compensation.' },
    'G41': { summary: 'Cutter Comp Left', description: 'Compensation Left of contour.' },
    'G42': { summary: 'Cutter Comp Right', description: 'Compensation Right of contour.' },
    'G43': { summary: 'Tool Length Comp', description: 'Apply Tool Length Offset (H).' },
    'G49': { summary: 'Cancel TLO', description: 'Cancel Tool Length Offset.' },
    'G53': { summary: 'Machine Coords', description: 'Move in absolute machine coordinates.' },
    'G54': { summary: 'Work Offset 1', description: 'Select Work Coordinate System 1.' },
    'G55': { summary: 'Work Offset 2', description: 'Select Work Coordinate System 2.' },
    'G56': { summary: 'Work Offset 3', description: 'Select Work Coordinate System 3.' },
    'G80': { summary: 'Cancel Cycle', description: 'Cancel active canned cycle.' },
    'G81': { summary: 'Drill Cycle', description: 'Simple drilling cycle.' },
    'G83': { summary: 'Peck Drill', description: 'Deep hole peck drilling cycle.' },
    'G90': { summary: 'Absolute', description: 'Coordinates are relative to origin.' },
    'G91': { summary: 'Incremental', description: 'Coordinates are relative to current position.' },
    'G92': { summary: 'Set Position', description: 'Manually set current position coordinates.' },
    'M00': { summary: 'Program Stop', description: 'Pauses program, requires start to resume.' },
    'M01': { summary: 'Optional Stop', description: 'Pauses only if Optional Stop switch is on.' },
    'M02': { summary: 'End Program', description: 'Ends the program.' },
    'M03': { summary: 'Spindle CW', description: 'Start spindle clockwise (S speed).' },
    'M04': { summary: 'Spindle CCW', description: 'Start spindle counter-clockwise.' },
    'M05': { summary: 'Spindle Stop', description: 'Stop the spindle.' },
    'M06': { summary: 'Tool Change', description: 'Change to tool specified by T.' },
    'M08': { summary: 'Coolant On', description: 'Turn on flood coolant.' },
    'M09': { summary: 'Coolant Off', description: 'Turn off coolant.' },
    'M30': { summary: 'End & Rewind', description: 'End program and rewind to start.' },
};
