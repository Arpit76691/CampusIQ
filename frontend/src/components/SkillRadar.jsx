import React, { useState } from 'react';

const SkillRadar = ({ skills }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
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

  const hoveredSkill = hoveredIdx != null ? skills[hoveredIdx] : null;

  return (
    <div className="radar-wrap">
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
          const isHot = hoveredIdx === idx;
          return (
            <g key={skill.id}>
              <line
                x1={center}
                y1={center}
                x2={end.x}
                y2={end.y}
                stroke={isHot ? 'var(--accent-primary)' : 'var(--border)'}
                strokeWidth={isHot ? '1.5' : '1'}
                style={{ transition: 'stroke 0.15s ease' }}
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isHot ? 'var(--text-primary)' : 'var(--text-secondary)'}
                fontSize="11"
                fontWeight={isHot ? '700' : '600'}
                fontFamily="JetBrains Mono, monospace"
                style={{ transition: 'fill 0.15s ease', cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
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
          const isHot = hoveredIdx === idx;
          return (
            <g key={skill.id}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHot ? 5.5 : 3.5}
                fill="var(--accent-primary)"
                stroke="var(--bg-surface)"
                strokeWidth="1.5"
                style={{ transition: 'r 0.16s cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r="13"
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            </g>
          );
        })}
      </svg>

      <div className="radar-readout-pill" aria-live="polite">
        {hoveredSkill ? (
          <span>
            <strong>{hoveredSkill.shortLabel || hoveredSkill.label}</strong> · {hoveredSkill.solved}/{hoveredSkill.total} solved ({hoveredSkill.pct}%)
          </span>
        ) : (
          <span className="cell-muted">Hover an axis to inspect track proficiency</span>
        )}
      </div>
    </div>
  );
};

export default SkillRadar;
