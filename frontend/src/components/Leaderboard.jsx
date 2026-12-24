import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { useWS } from '../context/wsStore';
import { AuthContext } from '../context/authStore';

const Leaderboard = ({ contestId = 1 }) => {
  const { subscribeToLeaderboard, connected } = useWS();
  const { token } = useContext(AuthContext);
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    let active = true;
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    axios
      .get(`${import.meta.env.VITE_API_URL}/leaderboard/${contestId}`, { headers })
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setEntries(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [contestId, token]);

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
          {connected ? 'Waiting for scored submissions…' : 'Connecting to live standings…'}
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
                  {Math.round(e.score || 0)}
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
