import React from 'react';
import { Loader2 } from 'lucide-react';
import classNames from 'classnames';

const ClayButton = React.forwardRef(({
  children,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className,
  ...props
}, ref) => {
  const baseClasses = 'clay-button transition-all duration-200 active:scale-95 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantClasses = {
    primary: 'clay-button primary',
    secondary: 'clay-button secondary',
    accent: 'clay-button accent',
    warning: 'clay-button warning',
    ghost: 'bg-transparent text-text-primary shadow-none hover:bg-card/50',
  };
  
  const sizeClasses = {
    small: 'px-3 py-1.5 text-sm',
    medium: 'px-4 py-2.5 text-base',
    large: 'px-6 py-3.5 text-lg',
  };
  
  const classes = classNames(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    {
      'w-full': fullWidth,
      'cursor-wait': loading,
    },
    className
  );
  
  return (
    <button
      ref={ref}
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      <span className="flex items-center justify-center gap-2">
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {!loading && LeftIcon && <LeftIcon className="w-4 h-4" />}
        <span>{children}</span>
        {!loading && RightIcon && <RightIcon className="w-4 h-4" />}
      </span>
    </button>
  );
});

ClayButton.displayName = 'ClayButton';

export default ClayButton;