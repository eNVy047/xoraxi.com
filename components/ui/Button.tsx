import React from 'react';
import { motion } from 'framer-motion';
import { useUiStore } from '@/store/useUiStore';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  id?: string;
  variant?: 'primary' | 'secondary' | 'glass';
  ariaLabel?: string;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  className = '',
  id,
  variant = 'primary',
  ariaLabel,
  disabled = false,
}) => {
  const setHoveredElement = useUiStore((state) => state.setHoveredElement);
  const setClickedElement = useUiStore((state) => state.setClickedElement);

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return 'bg-accent-orange text-white hover:shadow-[0_0_20px_rgba(255,100,30,0.5)] border border-transparent disabled:opacity-50 disabled:cursor-not-allowed';
      case 'secondary':
        return 'bg-white/10 text-white border border-white/10 hover:bg-white/15 hover:border-white/20 disabled:opacity-50 disabled:cursor-not-allowed';
      case 'glass':
        return 'bg-white/5 backdrop-blur-md text-white border border-white/5 hover:bg-white/10 hover:border-white/10 disabled:opacity-50 disabled:cursor-not-allowed';
      default:
        return '';
    }
  };

  const handlePointerEnter = () => {
    if (id && !disabled) setHoveredElement(id);
  };

  const handlePointerLeave = () => {
    setHoveredElement(null);
  };

  const handleBtnClick = () => {
    if (disabled) return;
    if (id) {
      setClickedElement(id);
      setTimeout(() => setClickedElement(null), 300);
    }
    if (onClick) onClick();
  };

  return (
    <motion.button
      id={id}
      onClick={handleBtnClick}
      disabled={disabled}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      aria-label={ariaLabel}
      whileHover={disabled ? {} : { scale: 1.05 }}
      whileTap={disabled ? {} : { scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
      className={`relative inline-flex items-center justify-center px-6 py-3 rounded-full text-sm font-medium tracking-wide uppercase transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-accent-orange focus-visible:ring-offset-2 focus-visible:ring-offset-black cursor-pointer ${getVariantStyles()} ${className}`}
    >
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
};
export default Button;
