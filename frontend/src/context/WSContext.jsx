import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { WSContext } from './wsStore';

const RAW_WS_URL = (import.meta.env.VITE_WS_URL || 'http://localhost:8085').replace(/\/+$/, '');
const SOCKJS_ENDPOINT = RAW_WS_URL.endsWith('/ws') ? RAW_WS_URL : `${RAW_WS_URL}/ws`;

export function WSProvider({ children }) {
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const listenersRef = useRef(new Map());
  const stompSubsRef = useRef(new Map());

  const ensureStompSubscription = useCallback((topic) => {
    const client = clientRef.current;
    if (!client || !client.connected || stompSubsRef.current.has(topic)) {
      return;
    }
    const sub = client.subscribe(topic, (message) => {
      let payload = message.body;
      try {
        payload = JSON.parse(message.body);
      } catch {
        // plain string body
      }
      const callbacks = listenersRef.current.get(topic);
      if (callbacks) {
        callbacks.forEach((cb) => cb(payload));
      }
    });
    stompSubsRef.current.set(topic, sub);
  }, []);

  useEffect(() => {
    const stompSubs = stompSubsRef.current;
    const listeners = listenersRef.current;
    const client = new Client({
      webSocketFactory: () => new SockJS(SOCKJS_ENDPOINT),
      reconnectDelay: 3000,
      onConnect: () => {
        setConnected(true);
        stompSubs.clear();
        listeners.forEach((_, topic) => {
          ensureStompSubscription(topic);
        });
      },
      onDisconnect: () => {
        setConnected(false);
        stompSubs.clear();
      },
      onWebSocketClose: () => {
        setConnected(false);
        stompSubs.clear();
      },
      onStompError: (frame) => {
        console.error('[WSContext] STOMP error:', frame);
        setConnected(false);
      },
    });

    clientRef.current = client;
    try {
      client.activate();
    } catch (err) {
      console.warn('[WSContext] Could not connect to WebSocket:', err.message);
    }

    return () => {
      stompSubs.forEach((sub) => {
        try {
          sub.unsubscribe();
        } catch {
          // ignore
        }
      });
      stompSubs.clear();
      if (client.active) {
        client.deactivate();
      }
    };
  }, [ensureStompSubscription]);

  const subscribe = useCallback(
    (topic, callback) => {
      if (!listenersRef.current.has(topic)) {
        listenersRef.current.set(topic, new Set());
      }
      listenersRef.current.get(topic).add(callback);
      ensureStompSubscription(topic);

      return () => {
        const set = listenersRef.current.get(topic);
        if (!set) return;
        set.delete(callback);
        if (set.size === 0) {
          listenersRef.current.delete(topic);
          const sub = stompSubsRef.current.get(topic);
          if (sub) {
            try {
              sub.unsubscribe();
            } catch {
              // ignore
            }
            stompSubsRef.current.delete(topic);
          }
        }
      };
    },
    [ensureStompSubscription]
  );

  const subscribeToLeaderboard = useCallback(
    (contestId, callback) => subscribe(`/topic/leaderboard/${contestId}`, callback),
    [subscribe]
  );

  const subscribeToEvents = useCallback(
    (callback) => subscribe('/topic/events', callback),
    [subscribe]
  );

  return (
    <WSContext.Provider value={{ connected, subscribe, subscribeToLeaderboard, subscribeToEvents }}>
      {children}
    </WSContext.Provider>
  );
}
