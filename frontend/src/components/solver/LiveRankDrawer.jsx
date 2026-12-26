import React, { useContext, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Trophy, X } from 'lucide-react';
import { useWS } from '../../context/wsStore';
import { AuthContext } from '../../context/authStore';

const LiveRankDrawer = ({ isOpen, onClose, contestId = 1 }) => {
  const { subscribeToLeaderboard, connected } = useWS();
  const { token, user } = useContext(AuthContext);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const swipeStartRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const loadSnapshot = async () => {
      setLoading(true);
      try {
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/leaderboard/${contestId}`,
          { headers }
        );
        if (active && Array.isArray(res.data)) {
          setEntries(res.data);
        }
      } catch {
        // leave current live entries intact
      } finally {
        if (active) setLoading(false);
      }
    };
    loadSnapshot();
    return () => {
      active = false;
    };
  }, [isOpen, contestId, token]);

  useEffect(() => {
    const unsubscribe = subscribeToLeaderboard(contestId, (data) => {
      if (data && Array.isArray(data.entries)) {
        setEntries(data.entries);
      } else if (Array.isArray(data)) {
        setEntries(data);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [contestId, subscribeToLeaderboard]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
  };

  const handlePointerMove = (e) => {
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = Math.abs(e.clientY - swipeStartRef.current.y);
    if (!isSwiping && dx > 12 && dx > dy * 1.3) {
      setIsSwiping(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (dx > 0 && (isSwiping || dx > 12)) {
      setDragOffsetX(Math.min(380, dx));
    }
  };

  const handlePointerEnd = () => {
    if (!swipeStartRef.current) return;
    swipeStartRef.current = null;
    if (dragOffsetX > 90) {
      setDragOffsetX(0);
      setIsSwiping(false);
      onClose();
    } else {
      setDragOffsetX(0);
      setIsSwiping(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="live-drawer-backdrop"
      style={dragOffsetX > 0 ? { opacity: Math.max(0.2, 1 - dragOffsetX / 360) } : undefined}
      onClick={onClose}
    >
      <div
        className={`live-drawer-panel ${isSwiping ? 'is-swiping' : ''}`}
        style={
          dragOffsetX > 0
            ? { transform: `translateX(${dragOffsetX}px)` }
            : undefined
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Live Contest Standings"
      >
        <div className="drawer-header">
          <div>
            <h3>
              <Trophy size={15} aria-hidden="true" /> Live Contest Standings
            </h3>
            <span className="live-pill">
              <span className="pulse-dot" aria-hidden="true" />
              {connected ? 'WebSocket Connected' : 'Reconnecting Stream…'}
            </span>
          </div>
          <button type="button" className="btn-close-drawer" onClick={onClose} aria-label="Close standings drawer">
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="drawer-body">
          {loading && entries.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading live standings…</p>
          ) : entries.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              No scored submissions recorded yet for Contest #{contestId}. Submit a solution to appear on the live board.
            </p>
          ) : (
            <table className="drawer-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Participant</th>
                  <th style={{ textAlign: 'right' }}>Score</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const isMe = user?.id && Number(entry.userId) === Number(user.id);
                  return (
                    <tr key={entry.userId || entry.username} className={isMe ? 'highlight-row' : ''}>
                      <td className="rank-cell">#{entry.rank}</td>
                      <td className="user-cell">
                        <span className="user-name">{entry.username}</span>
                        {isMe && <span className="you-pill">You</span>}
                      </td>
                      <td className="score-cell">{Math.round(entry.score || 0)} pts</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveRankDrawer;
