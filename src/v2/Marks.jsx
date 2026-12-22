// Hand-drawn marks that float loose over the wall, no paper behind them
export function Mark({ kind, color = 'currentColor', text = 'STORIES · CAMPAIGNS · WORDS · ' }) {
  const line = { fill: 'none', stroke: color, strokeLinecap: 'round', strokeLinejoin: 'round' }
  switch (kind) {
    case 'asterisk':
      return (
        <svg viewBox="0 0 100 100">
          <g {...line} strokeWidth={3.2}>
            <path d="M50 8 C49 30 52 62 49 93" />
            <path d="M12 30 C34 40 64 58 90 72" />
            <path d="M88 26 C66 42 36 60 10 74" />
          </g>
        </svg>
      )
    case 'burst': {
      const pts = Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2
        const r = i % 2 ? 28 + (i % 3) * 3 : 46 - (i % 4) * 2
        return `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r * 0.84}`
      })
      return (
        <svg viewBox="0 0 100 100">
          <polygon points={pts.join(' ')} {...line} strokeWidth={3} />
        </svg>
      )
    }
    case 'scribble':
      return (
        <svg viewBox="0 0 200 90">
          <path {...line} strokeWidth={6} d="M8 66 C20 22 28 22 30 62 C34 20 44 18 46 60 C50 20 60 18 62 60 C66 24 76 22 78 58 C84 28 92 24 96 58 C102 32 112 28 114 60 C120 36 130 32 134 62 C140 44 150 42 192 52" />
        </svg>
      )
    case 'arrow':
      return (
        <svg viewBox="0 0 100 100">
          <g {...line} strokeWidth={3}>
            <path d="M12 82 C24 44 50 24 86 20" />
            <path d="M68 8 L88 20 L70 34" />
          </g>
        </svg>
      )
    case 'ring':
      return (
        <svg viewBox="0 0 120 120" className="v2-spin">
          <defs>
            <path id="v2-ring" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
          </defs>
          <text fill={color} fontSize={10.5} fontWeight={600} letterSpacing={2}>
            <textPath href="#v2-ring">{text}</textPath>
          </text>
          <circle cx={60} cy={60} r={5} fill={color} />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 60 60">
          <g {...line} strokeWidth={1.6}>
            <circle cx={30} cy={30} r={16} />
            <path d="M30 2 V58 M2 30 H58" />
          </g>
          <path d="M30 14 A16 16 0 0 1 46 30 L30 30 Z M30 46 A16 16 0 0 1 14 30 L30 30 Z" fill={color} />
        </svg>
      )
  }
}
