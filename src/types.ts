export interface Ayah {
  number: number;
  text: string;
}

export interface Surah {
  number: number;
  name: string;
  englishNameTranslation: string;
  ayahs: Ayah[];
}

export interface Category {
  id: string;
  name: string;
}

export interface SavedVerse {
  surahNumber: number;
  ayahNumber: number;
  text: string;
  surahName: string;
  timestamp: number;
  categoryId?: string;
}

export interface Highlight {
  surahNumber: number;
  ayahNumber: number;
  color: string;
}

export interface LastRead {
  surahNumber: number;
  ayahNumber: number;
}
