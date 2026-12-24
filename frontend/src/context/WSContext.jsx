import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { WSContext } from './wsStore';

const RAW_WS_URL = (import.meta.env.VITE_WS_URL || 'http://localhost:8085').replace(/\/+$/, '');
const SOCKJS_ENDPOINT = RAW_WS_URL.endsWith('/ws') ? RAW_WS_URL : `${RAW_WS_URL}/ws`;

export function WSProvider({ children }) {
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const subscriptionsRef = useRef({});

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS(SOCKJS_ENDPOINT),
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true);
      },
      onDisconnect: () => {
        setConnected(false);
      },
      onStompError: (frame) => {
        console.error('[WSContext] STOMP error:', frame);
        setConnected(false);
      },
    });

    try {
      client.activate();
    } catch (err) {
      console.warn('[WSContext] Could not connect to WebSocket:', err.message);
    }

    clientRef.current = client;

    return () => {
      if (clientRef.current && clientRef.current.active) {
        clientRef.current.deactivate();
      }
    };
  }, []);

  const subscribe = useCallback((topic, callback) => {
    if (!clientRef.current) return () => {};

    const doSubscribe = () => {
      const sub = clientRef.current.subscribe(topic, (message) => {
        try {
          const data = JSON.parse(message.body);
          callback(data);
        } catch {
          callback(message.body);
        }
      });
      subscriptionsRef.current[topic] = sub;
    };

    if (clientRef.current.connected) {
      doSubscribe();
    } else {
      const originalOnConnect = clientRef.current.onConnect;
      clientRef.current.onConnect = (frame) => {
        if (originalOnConnect) originalOnConnect(frame);
        doSubscribe();
      };
    }

    return () => {
      const sub = subscriptionsRef.current[topic];
      if (sub) {
        sub.unsubscribe();
        delete subscriptionsRef.current[topic];
      }
    };
  }, []);

  const subscribeToLeaderboard = useCallback(
    (contestId, callback) => subscribe(`/topic/leaderboard/${contestId}`, callback),
    [subscribe]
  );

  return (
    <WSContext.Provider value={{ connected, subscribe, subscribeToLeaderboard }}>
      {children}
    </WSContext.Provider>
  );
}
