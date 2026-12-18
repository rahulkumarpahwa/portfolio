import * as React from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = (props: {
  variant?: 'default' | 'outline' | 'ghost' | 'secondary' | 'destructive';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}) => {
  const { variant = 'default', size = 'default', className } = props;
  const base =
    'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50';
  const variants = {
    default: 'bg-[#1a1a1a] text-[#fdfbf7] hover:bg-[#3a3a3a]',
    outline: 'border border-[#1a1a1a] bg-transparent text-[#1a1a1a] hover:bg-[#eaeaea]',
    ghost: 'text-[#1a1a1a] hover:bg-[#eaeaea]',
    secondary: 'bg-[#eaeaea] text-[#1a1a1a] hover:bg-[#d4d4d4]',
    destructive: 'bg-red-500 text-white hover:bg-red-600',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    default: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  return cn(base, variants[variant], sizes[size], className);
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'secondary' | 'destructive';
  size?: 'sm' | 'default' | 'lg';
}

function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
