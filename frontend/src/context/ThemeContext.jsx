import React, { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { ThemeContext } from './themeStore';

const STORAGE_KEY = 'campusiq-theme';

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage access issues
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduceMotion && typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => {
        flushSync(() => {
          document.documentElement.setAttribute('data-theme', next);
          document.documentElement.style.colorScheme = next;
          setTheme(next);
        });
      });
      return;
    }

    setTheme(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
