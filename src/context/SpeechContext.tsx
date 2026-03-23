import React, { createContext, useContext, useState, useCallback } from 'react';

interface SpeechContextType {
  speak: (text: string) => void;
  stop: () => void;
  isSpeaking: boolean;
}

const SpeechContext = createContext<SpeechContextType | undefined>(undefined);

export const SpeechProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop any current speech
      
      // Split text into chunks of 200 characters to avoid SpeechSynthesis limits
      const chunkSize = 200;
      const chunks = [];
      for (let i = 0; i < text.length; i += chunkSize) {
        chunks.push(text.slice(i, i + chunkSize));
      }
      
      console.log(`Speaking ${chunks.length} chunks`);
      let currentChunk = 0;
      let currentUtterance: SpeechSynthesisUtterance | null = null;
      
      const speakNext = () => {
        if (currentChunk < chunks.length) {
          console.log(`Speaking chunk ${currentChunk + 1}/${chunks.length}: ${chunks[currentChunk]}`);
          const utterance = new SpeechSynthesisUtterance(chunks[currentChunk]);
          currentUtterance = utterance; // Keep reference
          
          utterance.onstart = () => {
            console.log(`Started chunk ${currentChunk + 1}`);
            setIsSpeaking(true);
          };
          utterance.onend = () => {
            console.log(`Finished chunk ${currentChunk + 1}`);
            currentChunk++;
            speakNext();
          };
          utterance.onerror = (e) => {
            console.error(`Error speaking chunk ${currentChunk + 1}:`, e);
            setIsSpeaking(false);
          };
          window.speechSynthesis.speak(utterance);
        } else {
          console.log("Finished all chunks");
          setIsSpeaking(false);
        }
      };
      
      speakNext();
    }
  }, []);

  const stop = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return (
    <SpeechContext.Provider value={{ speak, stop, isSpeaking }}>
      {children}
    </SpeechContext.Provider>
  );
};

export const useSpeech = () => {
  const context = useContext(SpeechContext);
  if (!context) {
    throw new Error('useSpeech must be used within a SpeechProvider');
  }
  return context;
};
