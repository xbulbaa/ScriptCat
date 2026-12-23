import { useState } from 'react';

interface CatLogoProps {
  size?: number;
  mood?: 'idle' | 'happy' | 'sad' | 'thinking';
  className?: string;
}

export function CatLogo({ size = 44, mood = 'idle', className = '' }: CatLogoProps) {
  const [imgError, setImgError] = useState(false);

  const moodClass =
    mood === 'happy'
      ? 'animate-bounce'
      : mood === 'sad'
      ? 'animate-shake-soft'
      : mood === 'thinking'
      ? 'animate-float-gentle'
      : '';

  if (imgError) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-[#14161c] border border-[#2a2e38] ${moodClass} ${className}`}
        aria-label="Logo KotKod"
      >
        <svg viewBox="0 0 64 64" width={size * 0.78} height={size * 0.78} aria-hidden="true">
          <path d="M16 26 L18 10 L30 20 H34 L46 10 L48 26 C52 30 52 46 32 48 C12 46 12 30 16 26 Z" fill="#6f7480" />
          <circle cx="24" cy="31" r="6" fill="#eef0f4" />
          <circle cx="40" cy="31" r="6" fill="#eef0f4" />
          <circle cx="25" cy="31" r="3" fill="#14161c" />
          <circle cx="41" cy="31" r="3" fill="#14161c" />
          <path d="M29 38 Q32 41 35 38" stroke="#14161c" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src="/assets/aistudio/image_f961a0b0.png"
      alt="KotKod"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      style={{ width: size, height: size }}
      className={`shrink-0 rounded-[22%] object-cover select-none ${moodClass} ${className}`}
    />
  );
}
