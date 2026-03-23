import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useSpeech } from '../context/SpeechContext';

export const SpeakButton: React.FC<{ text: string }> = ({ text }) => {
  const { speak, stop, isSpeaking } = useSpeech();

  return (
    <button
      onClick={() => {
        console.log("SpeakButton clicked, isSpeaking:", isSpeaking);
        isSpeaking ? stop() : speak(text);
      }}
      className="p-2 rounded-full bg-emerald-600 text-white shadow-lg hover:bg-emerald-700 transition-colors"
      aria-label={isSpeaking ? "Stop speaking" : "Speak text"}
    >
      {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
    </button>
  );
};
