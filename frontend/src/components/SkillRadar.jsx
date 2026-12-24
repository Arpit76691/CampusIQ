import React from 'react';

const SkillRadar = ({ skills }) => {
  const size = 270;
  const center = size / 2;
  const radius = 92;
  const levels = [0.25, 0.5, 0.75, 1];
  const count = skills.length;

  const angleAt = (index) => (Math.PI * 2 * index) / count - Math.PI / 2;

  const pointAt = (index, ratio) => {
    const angle = angleAt(index);
    return {
      x: center + Math.cos(angle) * radius * ratio,
      y: center + Math.sin(angle) * radius * ratio,
    };
  };

  const dataPolygon = skills
    .map((s, idx) => {
      const pt = pointAt(idx, Math.max(0.1, (s.pct || 0) / 100));
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${size} ${size}`}
      style={{ maxWidth: 270, overflow: 'visible' }}
      role="img"
      aria-label="Skill Competency Radar Chart"
    >
      {levels.map((lvl) => {
        const ringPoints = skills
          .map((_, idx) => {
            const pt = pointAt(idx, lvl);
            return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={lvl}
            points={ringPoints}
            fill="none"
            stroke="var(--border)"
            strokeWidth="1"
          />
        );
      })}

      {skills.map((skill, idx) => {
        const end = pointAt(idx, 1);
        const labelPt = pointAt(idx, 1.24);
        return (
          <g key={skill.id}>
            <line
              x1={center}
              y1={center}
              x2={end.x}
              y2={end.y}
              stroke="var(--border)"
              strokeWidth="1"
            />
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="var(--text-secondary)"
              fontSize="11"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              {skill.shortLabel || skill.label}
            </text>
          </g>
        );
      })}

      <polygon
        points={dataPolygon}
        fill="var(--accent-primary-muted)"
        stroke="var(--accent-primary)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      {skills.map((skill, idx) => {
        const pt = pointAt(idx, Math.max(0.1, (skill.pct || 0) / 100));
        return (
          <circle
            key={skill.id}
            cx={pt.x}
            cy={pt.y}
            r="3.5"
            fill="var(--accent-primary)"
            stroke="var(--bg-surface)"
            strokeWidth="1.5"
          />
        );
      })}
    </svg>
  );
};

export default SkillRadar;
