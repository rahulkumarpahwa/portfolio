'use client';

import * as React from 'react';
import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/components/layout/theme-provider';
import { Tooltip } from '@/components/ui/tooltip';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const next = theme === 'light' ? 'dark' : theme === 'dark' ? 'light' : 'system';
  const label =
    theme === 'light' ? 'Switch to dark mode' : theme === 'dark' ? 'Switch to light mode' : 'Use system theme';
  const icon = theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />;

  return (
    <Tooltip label={label} delay={0}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setTheme(next)}
        aria-label={label}
        title={label}
      >
        {icon}
      </Button>
    </Tooltip>
  );
}
