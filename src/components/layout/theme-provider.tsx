'use client';

import * as React from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

function ThemeProvider({ children, defaultTheme = 'system', storageKey = 'portfolio-theme' }: ThemeProviderProps) {
  const [theme, setTheme] = React.useState<Theme>(defaultTheme);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem(storageKey) as Theme | null;
    if (stored) {
      setTheme(stored);
      applyTheme(stored);
    } else {
      applyTheme(defaultTheme);
    }
  }, [defaultTheme, storageKey]);

  function applyTheme(next: Theme) {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    if (next === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(isDark ? 'dark' : 'light');
    } else if (next === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.add('light');
    }
  }

  React.useEffect(() => {
    if (!mounted) return;
    applyTheme(theme);
    localStorage.setItem(storageKey, theme);
  }, [theme, mounted, storageKey]);

  React.useEffect(() => {
    if (!mounted) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      if (theme === 'system') applyTheme('system');
    };
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, [theme, mounted]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

const ThemeContext = React.createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({
  theme: 'light',
  setTheme: () => {},
});

export function useTheme() {
  return React.useContext(ThemeContext);
}

export default ThemeProvider;
