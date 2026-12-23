import { useState } from 'react';
import { Fish, Heart, Smile, Sparkles } from 'lucide-react';
import { EquippedCatOutfit } from '../types';
import { playTapSound } from '../utils/sound';
import { DecoratedCat } from './DecoratedCat';

const CABIN_BG = '/src/assets/images/cabin_christmas_bg_1798047175589.jpg';

interface CatCabinSceneProps {
  outfit: EquippedCatOutfit;
  catMood: number;
  soundEnabled: boolean;
  animationsEnabled: boolean;
  previewLabel?: string | null;
  compact?: boolean;
  recentFeedPulse?: number;
  onPet?: () => void;
}

function getMoodLabel(mood: number): { text: string; barClass: string } {
  if (mood >= 80) return { text: 'Szczęśliwy', barClass: 'bg-[#4ade80]' };
  if (mood >= 45) return { text: 'Zadowolony', barClass: 'bg-[#fbbf24]' };
  return { text: 'Głodny', barClass: 'bg-[#fb7185]' };
}

export function CatCabinScene({
  outfit,
  catMood,
  soundEnabled,
  animationsEnabled,
  previewLabel = null,
  compact = false,
  recentFeedPulse = 0,
  onPet,
}: CatCabinSceneProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [petMood, setPetMood] = useState<'idle' | 'purr'>('idle');
  const [petHearts, setPetHearts] = useState<number[]>([]);

  const moodMeta = getMoodLabel(catMood);

  const handlePetCat = () => {
    playTapSound(soundEnabled);
    onPet?.();
    setPetMood('purr');
    const id = Date.now();
    setPetHearts((prev) => [...prev.slice(-3), id]);
    window.setTimeout(() => {
      setPetHearts((prev) => prev.filter((x) => x !== id));
    }, 950);
    window.setTimeout(() => {
      setPetMood('idle');
    }, 850);
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-[#3a404f] bg-[#1a1817] shadow-xl ${
        compact ? 'aspect-[16/9] max-h-[260px]' : 'aspect-[16/9] min-h-[240px] sm:min-h-[340px]'
      }`}
    >
      {/* Festive Cabin Background Image */}
      {!imgFailed ? (
        <img
          src={CABIN_BG}
          alt="Przytulna świąteczna chatka z choinką i kominkiem"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center select-none"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#232734] via-[#2c221d] to-[#1a1513]" />
      )}

      {/* Ambient warm fireplace glow pulse */}
      {animationsEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[8%] bottom-[14%] w-[34%] h-[48%] rounded-full bg-[#f59e0b]/20 blur-3xl animate-fire-glow"
        />
      )}

      {/* Subtle twinkling lights over Christmas tree side */}
      {animationsEnabled && (
        <div aria-hidden="true" className="pointer-events-none absolute right-[10%] top-[16%] w-[24%] h-[52%]">
          <span className="absolute top-[20%] left-[42%] w-2 h-2 rounded-full bg-[#fde68a] blur-[1px] animate-pulse" />
          <span className="absolute top-[48%] left-[25%] w-2 h-2 rounded-full bg-[#fbbf24] blur-[1px] animate-pulse" style={{ animationDelay: '0.7s' }} />
          <span className="absolute top-[64%] left-[68%] w-2 h-2 rounded-full bg-[#fef3c7] blur-[1px] animate-pulse" style={{ animationDelay: '1.1s' }} />
        </div>
      )}

      {/* Cat Mood HUD Bar (top-right inside cabin) */}
      <div className="absolute top-3 right-3 rounded-xl bg-black/65 backdrop-blur-sm border border-white/15 px-3 py-2 min-w-[146px]">
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#eef0f4]">
          <span className="inline-flex items-center gap-1">
            <Smile className="w-3.5 h-3.5 text-[#fbbf24]" />
            {moodMeta.text}
          </span>
          <span className="font-mono tabular-nums text-[#cfd4df]">{catMood}%</span>
        </div>
        <div className="mt-1.5 h-1.5 rounded-full bg-white/15 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${moodMeta.barClass}`}
            style={{ width: `${catMood}%` }}
          />
        </div>
      </div>

      {/* Soft contact shadow on the round grey rug */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[9%] w-[30%] h-[7%] rounded-full bg-black/45 blur-md"
      />

      {/* Interactive Sitting Grey Cat */}
      <button
        type="button"
        onClick={handlePetCat}
        aria-label="Pogłaszcz kotka"
        title="Kliknij, aby pogłaskać kotka (+3% humoru)!"
        className="group absolute left-1/2 -translate-x-1/2 bottom-[6%] flex items-end justify-center cursor-pointer focus:outline-none"
      >
        {petHearts.map((id, i) => (
          <Heart
            key={id}
            className="pointer-events-none absolute -top-2 w-5 h-5 text-[#fb7185] fill-[#fb7185] animate-ember-rise"
            style={{
              left: `${42 + (i % 3) * 12}%`,
              ['--ember-x' as string]: i % 2 === 0 ? '-14px' : '16px',
            }}
          />
        ))}
        {recentFeedPulse > 0 && (
          <Fish
            key={recentFeedPulse}
            className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 w-7 h-7 text-[#93c5fd] animate-ember-rise"
          />
        )}
        <DecoratedCat
          outfit={outfit}
          size={compact ? 155 : 225}
          mood={recentFeedPulse > 0 || petMood === 'purr' ? 'purr' : 'idle'}
          className="w-[140px] h-[145px] sm:w-[215px] sm:h-[222px] drop-shadow-[0_12px_20px_rgba(0,0,0,0.5)] transition-transform group-hover:scale-[1.03]"
        />
      </button>

      {/* Bottom scrim */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 to-transparent" />

      {previewLabel && (
        <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-xl bg-black/70 backdrop-blur-sm border border-white/15 px-3 py-1.5 text-xs font-bold text-[#f3f5f8]">
          <Sparkles className="w-3.5 h-3.5 text-[#fbbf24]" />
          Przymierzasz: {previewLabel}
        </div>
      )}

      {!compact && (
        <div className="pointer-events-none absolute bottom-3 right-3 text-[11px] font-medium text-white/85">
          Pogłaszcz kotka (+3%)
        </div>
      )}
    </div>
  );
}
