import type { FigureMatrix, FigureShape } from '../../engines/types';

interface Props {
  matrix: FigureMatrix;
  size?: number;
  label?: string;
  className?: string;
}

/**
 * Renders 6 distinct, strongly asymmetric shapes centered in a 20×20 local box (center 10,10).
 * Every 90° rotation (0°, 90°, 180°, 270°) is visually unmistakable.
 */
function renderShape(shape: FigureShape, color: string) {
  switch (shape) {
    case 'arrow':
      // Points UP at 0°
      return (
        <path
          d="M10 2.2 L16.8 9.8 L12.6 9.8 L12.6 17.8 L7.4 17.8 L7.4 9.8 L3.2 9.8 Z"
          fill={color}
          stroke="#0f172a"
          strokeOpacity="0.25"
          strokeWidth="0.6"
        />
      );
    case 'l-shape':
      // Asymmetric L with foot pointing RIGHT at 0°
      return (
        <path
          d="M4.5 2.8 L9.5 2.8 L9.5 12.2 L16.8 12.2 L16.8 17.2 L4.5 17.2 Z"
          fill={color}
          stroke="#0f172a"
          strokeOpacity="0.25"
          strokeWidth="0.6"
        />
      );
    case 'triangle-pointer':
      // Offset right-angled pointer aiming UP-RIGHT at 0°
      return (
        <path
          d="M4 3.2 L17.2 8.2 L9.5 11 L7.8 17.5 Z"
          fill={color}
          stroke="#0f172a"
          strokeOpacity="0.25"
          strokeWidth="0.6"
        />
      );
    case 'half-circle':
      // Flat edge on LEFT, bold curved dome on RIGHT at 0°
      return (
        <path
          d="M5.2 2.2 A8 8 0 0 1 5.2 17.8 Z"
          fill={color}
          stroke="#0f172a"
          strokeOpacity="0.35"
          strokeWidth="0.7"
        />
      );
    case 'flag':
      // Mast on LEFT, triangular pennant flying RIGHT-TOP at 0°
      return (
        <g>
          <rect x="4.2" y="2.4" width="2.8" height="15.4" rx="0.8" fill={color} />
          <path
            d="M7 2.6 L17.4 6.6 L7 10.8 Z"
            fill={color}
            stroke="#0f172a"
            strokeOpacity="0.25"
            strokeWidth="0.5"
          />
        </g>
      );
    case 'notched-square':
      // Square with deep corner notch at TOP-RIGHT at 0°
      return (
        <path
          d="M3.2 3.2 L11.5 3.2 L11.5 8.5 L16.8 8.5 L16.8 16.8 L3.2 16.8 Z"
          fill={color}
          stroke="#0f172a"
          strokeOpacity="0.25"
          strokeWidth="0.6"
        />
      );
  }
}

export function FigureMatrixSvg({ matrix, size = 148, label, className = '' }: Props) {
  const cell = 24;
  const gridPx = cell * 5; // 120

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${gridPx} ${gridPx}`}
      role="img"
      aria-label={label ?? '5 by 5 figure matrix'}
      className={`rounded-md border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900 ${className}`}
    >
      {/* Grid cells */}
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i} stroke="#cbd5e1" strokeWidth="0.9">
          <line x1={(i + 1) * cell} y1={0} x2={(i + 1) * cell} y2={gridPx} />
          <line x1={0} y1={(i + 1) * cell} x2={gridPx} y2={(i + 1) * cell} />
        </g>
      ))}
      {/* Subtle outer border */}
      <rect x="0.5" y="0.5" width={gridPx - 1} height={gridPx - 1} fill="none" stroke="#94a3b8" strokeWidth="1" />

      {/* Symbols */}
      {matrix.symbols.map((sym) => {
        const cx = sym.col * cell + cell / 2;
        const cy = sym.row * cell + cell / 2;
        return (
          <g
            key={sym.id}
            transform={`translate(${cx - 10}, ${cy - 10}) rotate(${sym.rotation}, 10, 10)`}
          >
            {renderShape(sym.shape, sym.color)}
          </g>
        );
      })}
    </svg>
  );
}
