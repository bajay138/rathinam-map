import { useCallback, useEffect, useRef, useState } from 'react';
import { Language } from '../types/campus';

export function useVoice(initialLanguage: Language = 'en') {
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (text: string, overrideLang?: Language, force = false) => {
      if (!supported) return;
      if (!voiceEnabled && !force) return;

      const targetLang = overrideLang ?? language;
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = targetLang === 'ta' ? 'ta-IN' : 'en-IN';
      utterance.rate = targetLang === 'ta' ? 0.94 : 0.98;
      utterance.pitch = 1.0;

      // Pick best matching voice when available
      const matchingVoice = voicesRef.current.find((v) =>
        targetLang === 'ta'
          ? v.lang.toLowerCase().startsWith('ta')
          : v.lang.toLowerCase().startsWith('en')
      );
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [supported, voiceEnabled, language]
  );

  const toggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next && supported) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
      return next;
    });
  }, [supported]);

  return {
    supported,
    voiceEnabled,
    setVoiceEnabled,
    toggleVoice,
    language,
    setLanguage,
    isSpeaking,
    speak,
    stop,
  };
}
