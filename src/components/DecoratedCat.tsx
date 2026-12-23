import { EquippedCatOutfit } from '../types';

interface DecoratedCatProps {
  outfit: EquippedCatOutfit;
  size?: number;
  mood?: 'idle' | 'happy' | 'purr';
  className?: string;
}

export function DecoratedCat({
  outfit,
  size = 240,
  mood = 'idle',
  className = '',
}: DecoratedCatProps) {
  const { hat, socks, coat } = outfit;

  const coatPalette =
    coat === 'coat-crimson'
      ? { body: '#b93138', shade: '#8d2228', trim: '#f0f1f4', clasp: '#e8b954' }
      : coat === 'coat-slate'
      ? { body: '#4b5262', shade: '#353a46', trim: '#dadfe8', clasp: '#b7becb' }
      : coat === 'coat-pine'
      ? { body: '#2f5a47', shade: '#214033', trim: '#e6e8ed', clasp: '#eab953' }
      : null;

  const sockPalette =
    socks === 'socks-festive'
      ? { body: '#c93838', cuff: '#f1f2f5', stripe: '#f1f2f5', star: false }
      : socks === 'socks-grey'
      ? { body: '#666d7c', cuff: '#dce0e8', stripe: '#4f5563', star: false }
      : socks === 'socks-gold'
      ? { body: '#2f3441', cuff: '#f0b849', stripe: '#495062', star: true }
      : null;

  return (
    <svg
      viewBox="0 0 260 270"
      width={size}
      height={size}
      className={`select-none ${mood === 'happy' || mood === 'purr' ? 'animate-cat-hop' : 'animate-cat-breathe'} ${className}`}
      role="img"
      aria-label="Szary kotek KotKod w ubrankach"
    >
      {/* Tail (behind body) */}
      <g>
        <path
          d="M174 222 C214 224 236 184 222 150 C216 135 198 138 197 154 C196 176 188 196 168 202 Z"
          fill="#6d717c"
        />
        <path d="M202 152 Q213 148 221 156 L223 166 Q213 158 199 162 Z" fill="#4d515c" />
        <path d="M196 172 Q208 171 217 178 L214 188 Q204 182 192 183 Z" fill="#4d515c" />
        <path d="M185 192 Q196 194 202 203 L194 210 Q186 202 178 200 Z" fill="#4d515c" />
      </g>

      {/* Seated Body Base */}
      <path
        d="M84 148 C68 176 58 206 60 226 C62 240 82 244 102 244 L158 244 C178 244 198 240 200 226 C202 206 192 176 176 148 Z"
        fill="#6e727d"
      />
      {/* Left/Right Haunches */}
      <ellipse cx="76" cy="215" rx="22" ry="26" fill="#686c77" />
      <ellipse cx="184" cy="215" rx="22" ry="26" fill="#686c77" />

      {/* Light grey belly patch */}
      <path
        d="M110 156 C106 182 114 212 130 226 C146 212 154 182 150 156 Z"
        fill="#b2b6c0"
      />

      {/* Side haunch stripes */}
      <path d="M62 198 Q74 195 83 200 L80 208 Q70 203 59 206 Z" fill="#4c505b" />
      <path d="M198 198 Q186 195 177 200 L180 208 Q190 203 201 206 Z" fill="#4c505b" />

      {/* COAT (layered over torso, below head) */}
      {coatPalette && (
        <g>
          {/* Main coat body */}
          <path
            d="M88 150 C76 170 67 196 68 214 C78 219 98 222 120 222 L126 154 Z"
            fill={coatPalette.body}
          />
          <path
            d="M172 150 C184 170 193 196 192 214 C182 219 162 222 140 222 L134 154 Z"
            fill={coatPalette.body}
          />
          {/* Subtle inner hem shadow */}
          <path
            d="M68 206 C80 212 100 214 120 214 L120 222 C98 222 78 219 68 214 Z"
            fill={coatPalette.shade}
          />
          <path
            d="M192 206 C180 212 160 214 140 214 L140 222 C162 222 182 219 192 214 Z"
            fill={coatPalette.shade}
          />
          {/* White/silver vertical fur trim along front opening */}
          <rect x="115" y="156" width="8" height="66" rx="4" fill={coatPalette.trim} />
          <rect x="137" y="156" width="8" height="66" rx="4" fill={coatPalette.trim} />
          {/* Fluffy collar wrapping neck */}
          <path
            d="M84 152 Q106 168 130 168 Q154 168 176 152 Q178 143 166 142 Q130 156 94 142 Q82 143 84 152 Z"
            fill={coatPalette.trim}
          />
          {/* Bottom fur trim */}
          <path
            d="M67 210 Q94 218 122 218 L122 225 Q92 225 66 217 Z"
            fill={coatPalette.trim}
          />
          <path
            d="M193 210 Q166 218 138 218 L138 225 Q168 225 194 217 Z"
            fill={coatPalette.trim}
          />
          {/* Festive clasp / button */}
          <circle cx="130" cy="166" r="6" fill={coatPalette.clasp} stroke={coatPalette.shade} strokeWidth="1.5" />
        </g>
      )}

      {/* Front Legs */}
      <path d="M98 186 L96 238 C96 246 119 246 119 238 L120 186 Z" fill="#737783" />
      <path d="M140 186 L141 238 C141 246 164 246 164 238 L162 186 Z" fill="#737783" />

      {/* Back Paw tips peeking out */}
      <ellipse cx="80" cy="236" rx="16" ry="11" fill="#636772" />
      <ellipse cx="180" cy="236" rx="16" ry="11" fill="#636772" />

      {/* Natural grey paw toe lines (shown when no socks) */}
      {!sockPalette && (
        <g stroke="#4b4f5a" strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M103 236 V243" />
          <path d="M111 236 V243" />
          <path d="M149 236 V243" />
          <path d="M157 236 V243" />
          <path d="M74 236 V242" />
          <path d="M84 236 V242" />
          <path d="M176 236 V242" />
          <path d="M186 236 V242" />
        </g>
      )}

      {/* SOCKS on all 4 paws */}
      {sockPalette && (
        <g>
          {/* Back Left Sock */}
          <ellipse cx="80" cy="236" rx="17" ry="12" fill={sockPalette.body} />
          <path d="M65 229 Q80 225 94 229" stroke={sockPalette.cuff} strokeWidth="5" strokeLinecap="round" fill="none" />
          {/* Back Right Sock */}
          <ellipse cx="180" cy="236" rx="17" ry="12" fill={sockPalette.body} />
          <path d="M166 229 Q180 225 195 229" stroke={sockPalette.cuff} strokeWidth="5" strokeLinecap="round" fill="none" />

          {/* Front Left Sock */}
          <path d="M95 215 L95 239 C95 247 120 247 120 239 L120 215 Z" fill={sockPalette.body} />
          <rect x="93" y="211" width="29" height="8" rx="4" fill={sockPalette.cuff} />
          {sockPalette.star ? (
            <circle cx="107.5" cy="230" r="3.4" fill="#f0b849" />
          ) : (
            <rect x="95" y="226" width="25" height="4.5" fill={sockPalette.stripe} opacity="0.9" />
          )}

          {/* Front Right Sock */}
          <path d="M140 215 L140 239 C140 247 165 247 165 239 L165 215 Z" fill={sockPalette.body} />
          <rect x="138" y="211" width="29" height="8" rx="4" fill={sockPalette.cuff} />
          {sockPalette.star ? (
            <circle cx="152.5" cy="230" r="3.4" fill="#f0b849" />
          ) : (
            <rect x="140" y="226" width="25" height="4.5" fill={sockPalette.stripe} opacity="0.9" />
          )}
        </g>
      )}

      {/* HEAD (matching uploaded grey tabby logo) */}
      <g>
        {/* Left & Right Ears */}
        <path d="M72 86 L64 38 C63 30 72 25 80 30 L114 54 Z" fill="#6e727d" />
        <path d="M78 79 L74 44 C73 39 78 37 83 40 L105 56 Z" fill="#aeb2bc" />
        <path d="M188 86 L196 38 C197 30 188 25 180 30 L146 54 Z" fill="#6e727d" />
        <path d="M182 79 L186 44 C187 39 182 37 177 40 L155 56 Z" fill="#aeb2bc" />

        {/* Rounded Head Shape */}
        <path
          d="M54 108 C54 68 88 48 130 48 C172 48 206 68 206 108 C206 142 178 160 130 160 C82 160 54 142 54 108 Z"
          fill="#6f737f"
        />

        {/* Forehead Stripes */}
        <path d="M114 50 Q117 65 113 73 Q109 64 106 52 Z" fill="#4c505b" />
        <path d="M126 48 Q130 68 130 76 Q134 68 134 48 Z" fill="#4c505b" />
        <path d="M146 50 Q143 65 147 73 Q151 64 154 52 Z" fill="#4c505b" />

        {/* Cheek Stripes */}
        <path d="M55 106 Q68 109 73 113 Q65 115 54 114 Z" fill="#4d515c" />
        <path d="M58 119 Q70 121 75 126 Q66 128 59 126 Z" fill="#4d515c" />
        <path d="M205 106 Q192 109 187 113 Q195 115 206 114 Z" fill="#4d515c" />
        <path d="M202 119 Q190 121 185 126 Q194 128 201 126 Z" fill="#4d515c" />

        {/* Big Expressive Eyes */}
        <circle cx="100" cy="106" r="26" fill="#f1f2f5" />
        <circle cx="160" cy="106" r="26" fill="#f1f2f5" />

        {mood === 'purr' ? (
          <>
            <path d="M84 108 Q100 94 116 108" stroke="#181b22" strokeWidth="6" strokeLinecap="round" fill="none" />
            <path d="M144 108 Q160 94 176 108" stroke="#181b22" strokeWidth="6" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <circle cx="105" cy="106" r="14.5" fill="#171920" />
            <circle cx="155" cy="106" r="14.5" fill="#171920" />
            <circle cx="109" cy="100" r="4.8" fill="#ffffff" />
            <circle cx="159" cy="100" r="4.8" fill="#ffffff" />
          </>
        )}

        {/* Nose & Cute Smile */}
        <path d="M123 125 Q130 122 137 125 Q135 133 130 135 Q125 133 123 125 Z" fill="#1f222b" />
        <path
          d="M116 138 Q123 146 130 138 Q137 146 144 138"
          stroke="#1f222b"
          strokeWidth="3.8"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* HATS */}
      {hat === 'hat-santa' && (
        <g>
          {/* Red floppy cone */}
          <path
            d="M84 62 C92 18 142 12 178 30 C196 39 208 58 206 72 L182 62 C170 46 154 44 140 54 L176 62 Z"
            fill="#c93838"
          />
          <path
            d="M86 60 C96 24 146 20 176 40 L172 60 Z"
            fill="#d94444"
          />
          {/* White fluffy brim */}
          <rect x="76" y="50" width="108" height="22" rx="11" fill="#f2f3f6" />
          {/* Pom-pom */}
          <circle cx="204" cy="70" r="12" fill="#f2f3f6" />
        </g>
      )}

      {hat === 'hat-grey-beanie' && (
        <g>
          <path
            d="M80 62 C82 26 178 26 180 62 Z"
            fill="#555b6a"
          />
          {/* Knit ribs */}
          <path d="M102 36 Q100 50 100 62" stroke="#434855" strokeWidth="3" strokeLinecap="round" />
          <path d="M130 30 V62" stroke="#434855" strokeWidth="3" strokeLinecap="round" />
          <path d="M158 36 Q160 50 160 62" stroke="#434855" strokeWidth="3" strokeLinecap="round" />
          {/* Folded cuff */}
          <rect x="74" y="52" width="112" height="20" rx="10" fill="#8b92a3" />
          <circle cx="130" cy="24" r="11" fill="#cfd4df" />
        </g>
      )}

      {hat === 'hat-ushanka' && (
        <g>
          {/* Ear flaps */}
          <path d="M68 62 L56 104 C54 114 70 116 74 106 L82 68 Z" fill="#3a3f4c" />
          <path d="M192 62 L204 104 C206 114 190 116 186 106 L178 68 Z" fill="#3a3f4c" />
          {/* Main dome */}
          <path d="M74 64 C76 26 184 26 186 64 Z" fill="#464c5b" />
          {/* Front fluffy fur panel */}
          <rect x="72" y="42" width="116" height="28" rx="13" fill="#dee2eb" />
          <circle cx="65" cy="106" r="9" fill="#dee2eb" />
          <circle cx="195" cy="106" r="9" fill="#dee2eb" />
        </g>
      )}
    </svg>
  );
}
