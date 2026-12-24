import React, { useEffect, useState } from 'react';
import { useWS } from '../context/wsStore';

// Leaderboard entry shape from backend:
// { rank: number, username: string, score: number, userId: number }

const Leaderboard = ({ contestId = 1 }) => {
  const { subscribeToLeaderboard, connected } = useWS();
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    if (!connected) return;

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
  }, [connected, contestId, subscribeToLeaderboard]);

  return (
    <div style={{ marginBottom: '1rem' }}>
      <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
        Live Standings{' '}
        {connected && (
          <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent-green-text)' }}>
            ● Live
          </span>
        )}
      </h2>
      {entries.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          {connected ? 'Waiting for standings updates…' : 'Connecting to live standings…'}
        </p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
              <th style={{ textAlign: 'left', padding: '8px', fontWeight: 600 }}>Rank</th>
              <th style={{ textAlign: 'left', padding: '8px', fontWeight: 600 }}>Candidate</th>
              <th style={{ textAlign: 'right', padding: '8px', fontWeight: 600 }}>Score</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.userId || e.username} style={{ borderTop: '1px solid var(--border)' }}>
                <td style={{ padding: '8px', fontFamily: 'var(--font-mono)' }}>#{e.rank}</td>
                <td style={{ padding: '8px', fontWeight: 500 }}>{e.username}</td>
                <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                  {e.score}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Leaderboard;
