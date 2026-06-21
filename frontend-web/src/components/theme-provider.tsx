'use client';

import * as React from 'react';

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: 'light' | 'dark' | 'system';
};

export function ThemeProvider({ children, defaultTheme = 'light' }: ThemeProviderProps) {
  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');

    if (defaultTheme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(prefersDark ? 'dark' : 'light');
      return;
    }

    root.classList.add(defaultTheme);
  }, [defaultTheme]);

  return <>{children}</>;
}
