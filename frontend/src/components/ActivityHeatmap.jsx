import React, { useRef, useState } from 'react';

const LIGHT_LEVELS = ['var(--bg-surface-subtle)', '#BBF7D0', '#4ADE80', '#16A34A', '#15803D'];
const DARK_LEVELS = ['#1C1C20', '#14532D', '#15803D', '#16A34A', '#22C55E'];

const toDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const ActivityHeatmap = ({ submissions = [], isDark = false, referenceMs = 0 }) => {
  const wrapRef = useRef(null);
  const [tooltip, setTooltip] = useState(null);
  const weeks = 12;
  const days = 7;
  const totalDays = weeks * days;
  const palette = isDark ? DARK_LEVELS : LIGHT_LEVELS;

  const countsByDay = new Map();
  submissions.forEach((sub) => {
    if (!sub?.submittedAt) return;
    const parsed = new Date(sub.submittedAt);
    if (Number.isNaN(parsed.getTime())) return;
    const key = toDateKey(parsed);
    countsByDay.set(key, (countsByDay.get(key) || 0) + 1);
  });

  const today = new Date(referenceMs || 1798070400000);
  today.setHours(0, 0, 0, 0);

  const cells = [];
  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < days; d++) {
      const offsetDays = totalDays - 1 - (w * days + d);
      const cellDate = new Date(today);
      cellDate.setDate(today.getDate() - offsetDays);
      const key = toDateKey(cellDate);
      const count = countsByDay.get(key) || 0;
      const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
      col.push({ key, count, level });
    }
    cells.push(col);
  }

  const handleCellEnter = (e, cell) => {
    if (!wrapRef.current) return;
    const wrapRect = wrapRef.current.getBoundingClientRect();
    const cellRect = e.currentTarget.getBoundingClientRect();
    const rawX = cellRect.left - wrapRect.left + cellRect.width / 2;
    const safeHalfWidth = 76;
    const x =
      wrapRect.width > safeHalfWidth * 2
        ? Math.min(Math.max(rawX, safeHalfWidth), wrapRect.width - safeHalfWidth)
        : wrapRect.width / 2;
    setTooltip({
      key: cell.key,
      count: cell.count,
      x,
      y: cellRect.top - wrapRect.top - 8,
    });
  };

  return (
    <div ref={wrapRef} className="heatmap-wrap" onMouseLeave={() => setTooltip(null)}>
      {tooltip && (
        <div
          className="chart-floating-tooltip"
          style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
          role="status"
        >
          <strong>{tooltip.count} run{tooltip.count === 1 ? '' : 's'}</strong> · {tooltip.key}
        </div>
      )}
      <div className="heatmap-grid" role="img" aria-label="12-week real submission activity heatmap">
        {cells.map((col, wIdx) => (
          <div key={wIdx} className="heatmap-col">
            {col.map((cell) => (
              <span
                key={cell.key}
                className="heatmap-cell"
                style={{ backgroundColor: palette[cell.level] }}
                tabIndex={0}
                onMouseEnter={(e) => handleCellEnter(e, cell)}
                onFocus={(e) => handleCellEnter(e, cell)}
                onBlur={() => setTooltip(null)}
                aria-label={`${cell.key}: ${cell.count} submission${cell.count === 1 ? '' : 's'}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="heatmap-legend">
        <span>Last 12 weeks ({submissions.length} live run{submissions.length === 1 ? '' : 's'})</span>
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
