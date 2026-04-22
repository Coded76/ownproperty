'use client';

import React from 'react';
import { cn } from '@/lib/cn';

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'primary' | 'accent' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md';
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants = {
      primary: 'bg-[var(--color-primary)] text-white',
      accent: 'bg-[var(--color-accent)] text-white',
      success: 'bg-[var(--color-success)] text-white',
      warning: 'bg-[var(--color-warning)] text-white',
      error: 'bg-[var(--color-error)] text-white',
    };

    const sizes = {
      sm: 'px-2.5 py-1 text-xs font-medium',
      md: 'px-3 py-1.5 text-sm font-medium',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center rounded-full',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';

export { Badge };
