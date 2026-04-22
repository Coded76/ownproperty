'use client';

import React from 'react';
import { cn } from '@/lib/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, icon, id, type = 'text', ...props }, ref) => {
    const uniqueId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    
    return (
      <div className="w-full">
        {label && (
          <label 
            htmlFor={uniqueId}
            className="block text-sm font-medium text-text-primary mb-2"
          >
            {label}
          </label>
        )}
        
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary">
              {icon}
            </div>
          )}
          
          <input
            ref={ref}
            id={uniqueId}
            type={type}
            className={cn(
              'w-full px-4 py-2.5 rounded-lg border-2 border-border transition-all duration-200 ease-out',
              'focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent focus:ring-opacity-20',
              'placeholder:text-(--color-text-tertiary) text-text-primary',
              'disabled:bg-(--color-bg-tertiary) disabled:cursor-not-allowed disabled:opacity-50',
              icon && 'pl-10',
              error && 'border-error focus:border-error focus:ring-error',
              className
            )}
            {...props}
          />
        </div>
        
        {error && (
          <p className="text-sm text-error mt-1 flex items-center gap-1">
            <span>⚠</span> {error}
          </p>
        )}
        
        {helperText && !error && (
          <p className="text-sm text-(--color-text-tertiary) mt-1">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const uniqueId = id || `textarea-${Math.random().toString(36).substr(2, 9)}`;
    
    return (
      <div className="w-full">
        {label && (
          <label 
            htmlFor={uniqueId}
            className="block text-sm font-medium text-text-primary mb-2"
          >
            {label}
          </label>
        )}
        
        <textarea
          ref={ref}
          id={uniqueId}
          className={cn(
            'w-full px-4 py-2.5 rounded-lg border-2 border-border transition-all duration-200 ease-out',
            'focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent focus:ring-opacity-20',
            'placeholder:text-(--color-text-tertiary) text-text-primary',
            'disabled:bg-(--color-bg-tertiary) disabled:cursor-not-allowed disabled:opacity-50',
            'resize-none',
            error && 'border-error focus:border-error focus:ring-error',
            className
          )}
          {...props}
        />
        
        {error && (
          <p className="text-sm text-error mt-1 flex items-center gap-1">
            <span>⚠</span> {error}
          </p>
        )}
        
        {helperText && !error && (
          <p className="text-sm text-(--color-text-tertiary) mt-1">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export { Input, Textarea };
