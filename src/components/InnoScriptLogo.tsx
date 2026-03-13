import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon';
  className?: string;
}

const sizes = {
  sm: { icon: 28, text: '16px', sub: '9px' },
  md: { icon: 40, text: '22px', sub: '11px' },
  lg: { icon: 56, text: '30px', sub: '14px' },
  xl: { icon: 72, text: '38px', sub: '17px' },
};

export const InnoScriptLogo: React.FC<LogoProps> = ({
  size = 'md',
  variant = 'full',
  className = '',
}) => {
  const s = sizes[size];

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Logo Icon Mark */}
      <div
        style={{ width: s.icon, height: s.icon, minWidth: s.icon }}
        className="relative flex items-center justify-center"
      >
        <svg
          viewBox="0 0 72 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          width={s.icon}
          height={s.icon}
        >
          <defs>
            <linearGradient id="logoGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B35" />
              <stop offset="50%" stopColor="#FF3CAC" />
              <stop offset="100%" stopColor="#784BA0" />
            </linearGradient>
            <linearGradient id="logoGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00D2FF" />
              <stop offset="100%" stopColor="#3A7BD5" />
            </linearGradient>
            <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B35" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#784BA0" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {/* Background hex shape */}
          <path
            d="M36 4L64 20V52L36 68L8 52V20L36 4Z"
            fill="url(#glowGrad)"
            stroke="url(#logoGrad1)"
            strokeWidth="1.5"
          />

          {/* Inner code brackets */}
          <path
            d="M22 28L14 36L22 44"
            stroke="url(#logoGrad1)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M50 28L58 36L50 44"
            stroke="url(#logoGrad1)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* IS monogram */}
          <text
            x="36"
            y="40"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="url(#logoGrad2)"
            fontSize="14"
            fontWeight="800"
            fontFamily="'Courier New', monospace"
            letterSpacing="-1"
          >
            IS
          </text>

          {/* Top accent dot */}
          <circle cx="36" cy="10" r="2.5" fill="url(#logoGrad1)" />
          {/* Bottom accent dot */}
          <circle cx="36" cy="62" r="2.5" fill="url(#logoGrad2)" />
        </svg>
      </div>

      {/* Text Mark */}
      {variant === 'full' && (
        <div className="flex flex-col leading-tight">
          <span
            style={{ fontSize: s.text, lineHeight: 1.1 }}
            className="font-black tracking-tight"
          >
            <span
              style={{
                background: 'linear-gradient(135deg, #FF6B35 0%, #FF3CAC 50%, #784BA0 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Inno
            </span>
            <span
              style={{
                background: 'linear-gradient(135deg, #00D2FF 0%, #3A7BD5 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Script
            </span>
          </span>
          <span
            style={{ fontSize: s.sub, lineHeight: 1.3, color: 'rgba(255,255,255,0.5)' }}
            className="uppercase tracking-widest font-medium"
          >
            Dev ToolKits Portal
          </span>
        </div>
      )}
    </div>
  );
};
