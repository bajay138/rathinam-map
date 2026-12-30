import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Language } from '../types/campus';

interface VoiceNavigationProps {
  supported: boolean;
  enabled: boolean;
  isSpeaking: boolean;
  language: Language;
  onToggle: () => void;
  onSelectLanguage: (lang: Language) => void;
}

export const VoiceNavigation: React.FC<VoiceNavigationProps> = ({
  supported,
  enabled,
  isSpeaking,
  language,
  onToggle,
}) => {
  if (!supported) {
    return (
      <span className="text-[11px] text-slate-400 whitespace-nowrap">
        Voice unavailable
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      title={
        enabled
          ? `Disable ${language === 'ta' ? 'Tamil' : 'English'} voice guidance`
          : `Enable ${language === 'ta' ? 'Tamil' : 'English'} voice guidance`
      }
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        enabled
          ? 'bg-teal-500/25 text-teal-200 border border-teal-400/50'
          : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent'
      }`}
    >
      {enabled ? (
        <Volume2 className="w-3.5 h-3.5 text-teal-300" />
      ) : (
        <VolumeX className="w-3.5 h-3.5" />
      )}
      <span>
        {isSpeaking
          ? language === 'ta'
            ? 'பேசுகிறது'
            : 'Speaking'
          : enabled
            ? language === 'ta'
              ? 'குரல் On'
              : 'Voice On'
            : language === 'ta'
              ? 'குரல் Off'
              : 'Voice'}
      </span>
    </button>
  );
};
