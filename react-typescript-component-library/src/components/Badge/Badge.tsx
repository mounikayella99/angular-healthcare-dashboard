import React from 'react';
import './Badge.css';

export type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'default', size = 'md', dot = false, children }) => (
  <span className={`badge badge--${variant} badge--${size}`} role="status">
    {dot && <span className="badge__dot" aria-hidden="true" />}
    {children}
  </span>
);
