import React from 'react';

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  glow?: boolean;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({
  children,
  className = '',
  id,
  glow = false,
}) => {
  return (
    <div
      id={id}
      className={`glass-panel rounded-2xl p-6 transition-all duration-500 ease-out ${
        glow ? 'glass-panel-glow shadow-[0_0_25px_rgba(255,100,30,0.1)]' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};
export default GlassPanel;
