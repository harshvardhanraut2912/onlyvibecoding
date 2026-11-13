import React from 'react';
import { Megaphone, VolumeX } from 'lucide-react';

interface Props {
  enabled: boolean;
  available: boolean;
  speaking: boolean;
  onChange: (on: boolean) => void;
}

// On/off switch for spoken announcements (distinct from the kitchen's chime button)
export const VoiceToggle: React.FC<Props> = ({ enabled, available, speaking, onChange }) => {
  const title = !available
    ? 'Voice not configured (SARVAM_API_KEY missing on server)'
    : enabled
    ? 'Voice announcements on'
    : 'Voice announcements off';
  return (
    <button
      onClick={() => onChange(!enabled)}
      title={title}
      className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
        enabled && available
          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-300 dark:border-slate-700'
      }`}
    >
      {enabled ? <Megaphone className={`w-4 h-4 ${speaking ? 'animate-pulse' : ''}`} /> : <VolumeX className="w-4 h-4" />}
      <span className="hidden sm:inline">{!available ? 'Voice N/A' : enabled ? 'Voice On' : 'Voice Off'}</span>
    </button>
  );
};
