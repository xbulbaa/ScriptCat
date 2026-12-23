import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 mb-[env(safe-area-inset-bottom)] z-50 flex items-center gap-2 rounded-xl border border-[#78591c] bg-[#2a2213]/95 backdrop-blur-sm px-3.5 py-2 text-xs font-bold text-[#fbbf24] shadow-lg">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Tryb offline — korzystasz z zapisanych danych.</span>
    </div>
  );
}
