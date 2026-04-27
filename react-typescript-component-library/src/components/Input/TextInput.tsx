import React, { InputHTMLAttributes, forwardRef, useId } from 'react';
import './Input.css';

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  leftAddon?: React.ReactNode;
  rightAddon?: React.ReactNode;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(({
  label, error, hint, leftAddon, rightAddon, required, className = '', ...props
}, ref) => {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className={`input-group ${error ? 'input-group--error' : ''} ${className}`}>
      <label htmlFor={id} className="input-group__label">
        {label}
        {required && <span className="input-group__required" aria-hidden="true"> *</span>}
      </label>
      <div className="input-group__wrapper">
        {leftAddon && <span className="input-group__addon input-group__addon--left" aria-hidden="true">{leftAddon}</span>}
        <input
          ref={ref}
          id={id}
          className={`input-group__input ${leftAddon ? 'input-group__input--left-padded' : ''} ${rightAddon ? 'input-group__input--right-padded' : ''}`}
          required={required}
          aria-invalid={!!error}
          aria-describedby={[error ? errorId : '', hint ? hintId : ''].filter(Boolean).join(' ') || undefined}
          {...props}
        />
        {rightAddon && <span className="input-group__addon input-group__addon--right" aria-hidden="true">{rightAddon}</span>}
      </div>
      {hint && !error && <p id={hintId} className="input-group__hint">{hint}</p>}
      {error && <p id={errorId} className="input-group__error" role="alert">{error}</p>}
    </div>
  );
});

TextInput.displayName = 'TextInput';
