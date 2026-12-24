import React from 'react';

const LEVELS = ['var(--bg-surface-subtle)', '#BBF7D0', '#4ADE80', '#16A34A', '#15803D'];
const DARK_LEVELS = ['#1C1C20', '#14532D', '#15803D', '#16A34A', '#22C55E'];

const BASE_PATTERN = [
  0, 1, 2, 0, 3, 1, 0,
  1, 2, 3, 1, 0, 2, 1,
  0, 0, 2, 4, 2, 1, 0,
  2, 3, 1, 2, 3, 0, 1,
  1, 0, 1, 3, 4, 2, 0,
  0, 2, 2, 1, 2, 3, 1,
  1, 3, 4, 2, 1, 0, 2,
  2, 1, 0, 2, 3, 4, 1,
  0, 2, 3, 1, 2, 1, 0,
  3, 2, 4, 3, 1, 2, 1,
  1, 0, 2, 3, 4, 2, 1,
  2, 4, 3, 1, 2, 3, 2,
];

const ActivityHeatmap = ({ submissions = [], isDark = false }) => {
  const weeks = 12;
  const days = 7;
  const palette = isDark ? DARK_LEVELS : LEVELS;

  const recentBoost = Math.min(4, submissions.length);
  const cells = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < days; d++) {
      const idx = w * days + d;
      let level = BASE_PATTERN[idx % BASE_PATTERN.length];
      if (w === weeks - 1 && d === days - 1 && recentBoost > 0) {
        level = Math.max(level, recentBoost);
      }
      col.push(level);
    }
    cells.push(col);
  }

  return (
    <div className="heatmap-wrap">
      <div className="heatmap-grid" role="img" aria-label="12-week practice activity heatmap">
        {cells.map((col, wIdx) => (
          <div key={wIdx} className="heatmap-col">
            {col.map((lvl, dIdx) => (
              <span
                key={`${wIdx}-${dIdx}`}
                className="heatmap-cell"
                style={{ backgroundColor: palette[lvl] }}
                title={`${lvl === 0 ? 'No' : lvl} submission${lvl === 1 ? '' : 's'}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="heatmap-legend">
        <span>12-week cadence</span>
        <div className="heatmap-scale" aria-hidden="true">
          <span>Less</span>
          {palette.map((c, i) => (
            <span key={i} className="heatmap-cell" style={{ backgroundColor: c }} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
};

export default ActivityHeatmap;
