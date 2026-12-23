import { useState } from 'react';
import { Download, Monitor, Smartphone, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { usePWAInstall } from '../hooks/usePWAInstall';

type GuideTab = 'phone' | 'desktop';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [guideTab, setGuideTab] = useState<GuideTab>('phone');

  if (isInstalled) return null;

  const appUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://kotkod.app';

  const buttonClass = compact
    ? 'w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#c3c9d4] dark:border-[#343a49] bg-[#eceef2] hover:bg-[#e1e5ec] dark:bg-[#1b1f29] dark:hover:bg-[#242936] text-xs font-bold text-[#181b22] dark:text-[#eef0f4] whitespace-nowrap transition-colors cursor-pointer'
    : 'btn-3d inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#272b36] text-white border-b-[3px] border-[#111318] dark:bg-[#d7dbe4] dark:text-[#111318] dark:border-[#8e94a4] text-xs font-extrabold whitespace-nowrap cursor-pointer';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setGuideTab('phone');
    setShowGuide(true);
  };

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClass}>
        <Download className="w-4 h-4 shrink-0" />
        {isInstallable ? 'Zainstaluj aplikację' : 'Pobierz na telefon / PC'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-[#c6ccd6] dark:border-[#323848] bg-white dark:bg-[#171a22] p-6 shadow-2xl animate-pop-in text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#181b22] dark:text-[#f2f4f8]">
                  Zainstaluj KotKod na telefonie i komputerze
                </h3>
                <p className="text-xs text-[#666d7c] dark:text-[#8f96a6] mt-0.5">
                  Działa jak osobna aplikacja z ikoną kotka (także offline).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg text-[#666d7c] hover:text-[#181b22] dark:hover:text-white cursor-pointer"
                aria-label="Zamknij"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#eaedf2] dark:bg-[#222632]">
              <button
                type="button"
                onClick={() => setGuideTab('phone')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  guideTab === 'phone'
                    ? 'bg-white text-[#181b22] shadow-sm dark:bg-[#343a49] dark:text-white'
                    : 'text-[#616876] dark:text-[#969dac]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Telefon
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('desktop')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  guideTab === 'desktop'
                    ? 'bg-white text-[#181b22] shadow-sm dark:bg-[#343a49] dark:text-white'
                    : 'text-[#616876] dark:text-[#969dac]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                Komputer
              </button>
            </div>

            {guideTab === 'phone' ? (
              <div className="mt-4 space-y-3 text-sm text-[#4c5362] dark:text-[#b2b8c7]">
                <div className="flex flex-col items-center gap-2 rounded-xl border border-[#e1e4eb] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#1c202a] p-4">
                  <div className="rounded-xl bg-white p-2.5 shadow-sm">
                    <QRCodeSVG value={appUrl} size={136} level="M" includeMargin={false} />
                  </div>
                  <p className="text-[11px] text-center text-[#5c6372] dark:text-[#9ca3b4] leading-snug">
                    Zeskanuj aparatem w telefonie, aby od razu otworzyć KotKod.
                  </p>
                </div>

                <div className="rounded-xl border border-[#e1e4eb] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#1c202a] p-3.5">
                  <div className="text-xs font-extrabold text-[#181b22] dark:text-[#f2f4f8] mb-1">
                    Android (Chrome / Edge)
                  </div>
                  <p className="text-xs leading-relaxed">
                    1. Otwórz link w Chrome.<br />
                    2. Kliknij <strong>⋮</strong> w prawym górnym rogu.<br />
                    3. Wybierz <strong>Zainstaluj aplikację</strong> (lub <strong>Dodaj do ekranu głównego</strong>).
                  </p>
                </div>

                <div className="rounded-xl border border-[#e1e4eb] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#1c202a] p-3.5">
                  <div className="text-xs font-extrabold text-[#181b22] dark:text-[#f2f4f8] mb-1">
                    iPhone / iPad (Safari)
                  </div>
                  <p className="text-xs leading-relaxed">
                    Kliknij przycisk <strong>Udostępnij</strong> w pasku Safari, przewiń w dół i wybierz{' '}
                    <strong>Do ekranu początkowego</strong>.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-sm text-[#4c5362] dark:text-[#b2b8c7]">
                <div className="rounded-xl border border-[#e1e4eb] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#1c202a] p-3.5">
                  <div className="text-xs font-extrabold text-[#181b22] dark:text-[#f2f4f8] mb-1">
                    Windows / macOS / Linux (Chrome, Edge, Brave)
                  </div>
                  <p className="text-xs leading-relaxed">
                    Kliknij ikonę instalacji <strong>⊕</strong> na prawym końcu paska adresu (lub menu <strong>⋮</strong> →{' '}
                    <strong>Zainstaluj KotKod</strong>). Aplikacja pojawi się na pulpicie i w menu Start.
                  </p>
                </div>
                <div className="rounded-xl border border-[#e1e4eb] dark:border-[#262b38] bg-[#f7f8fa] dark:bg-[#1c202a] p-3.5">
                  <div className="text-xs font-extrabold text-[#181b22] dark:text-[#f2f4f8] mb-1">
                    macOS (Safari)
                  </div>
                  <p className="text-xs leading-relaxed">
                    W górnym menu wybierz <strong>Plik → Dodaj do Docka</strong>, aby uruchamiać KotKod w osobnym oknie.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="btn-3d mt-5 w-full py-2.5 rounded-xl bg-[#272b36] text-white dark:bg-[#d7dbe4] dark:text-[#111318] text-sm font-extrabold cursor-pointer"
            >
              Rozumiem
            </button>
          </div>
        </div>
      )}
    </>
  );
}
