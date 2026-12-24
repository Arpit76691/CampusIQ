import { createContext, useContext } from 'react';

export const WSContext = createContext({
  connected: false,
  subscribe: () => () => {},
  subscribeToLeaderboard: () => () => {},
});

export function useWS() {
  return useContext(WSContext);
}
