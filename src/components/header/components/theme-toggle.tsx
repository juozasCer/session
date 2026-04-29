"use client"

import { Monitor, Sun, Moon } from 'lucide-react';
import { motion } from 'motion/react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const buttons = [
    { value: 'system', icon: Monitor, label: 'System theme' },
    { value: 'light', icon: Sun, label: 'Light theme' },
    { value: 'dark', icon: Moon, label: 'Dark theme' }
  ];

  const getActiveIndex = () => {
    const index = buttons.findIndex(btn => btn.value === theme);
    return index !== -1 ? index : 0;
  };

  return (
    <div className="relative flex items-center rounded-full bg-background  dark:bg-input/30 shadow-sm font-sans">
      <motion.div
        className="absolute top-1/2 z-0 size-6 -translate-y-1/2 rounded-full shadow-sm bg-muted"
        animate={{
          left: `calc(${getActiveIndex()} * 28px + 2px)`
        }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 30
        }}
      />
      {buttons.map(({ value, icon: Icon, label }) => (
        <Button
          key={value}
          onClick={() => setTheme(value)}
          variant="ghost"
          size="icon-sm"
          className="relative z-10 rounded-full border-none bg-transparent hover:bg-transparent dark:hover:bg-transparent dark:bg-transparent"
          aria-label={label}
        >
          <Icon
            className="text-foreground size-3"
            aria-hidden="true"
          />
        </Button>
      ))}
    </div>
  );
}