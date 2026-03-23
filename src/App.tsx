import React, { useState, useEffect, useMemo } from 'react';
import { PrayerTimesView } from './components/PrayerTimesView';
import { SpeakButton } from './components/SpeakButton';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Surah, SavedVerse, Highlight, LastRead, Category } from './types';
import quranData from './data/quran.json';
import { Moon, Sun, Search, BookOpen, Bookmark, Home, ChevronRight, Share2, Highlighter, ArrowLeft, Plus, Folder, X, Heart, Menu, Settings, Type, GraduationCap, Info, User, Users, ArrowUp, Scale, Book, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const quran = quranData as Surah[];

const PrayerIcon = ({ type, className = "w-10 h-10" }: { type: string, className?: string }) => {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {type === 'stand' && (
        <>
          <circle cx="12" cy="5" r="2.5" />
          <path d="M12 7.5v8" />
          <path d="M12 15.5l-2.5 6m2.5-6l2.5 6" />
          <path d="M12 7.5 c -2 2, -3 3, -3 4 h 6 c 0 -1, -1 -2, -3 -4" />
        </>
      )}
      {type === 'stand-up' && (
        <>
          <circle cx="12" cy="5" r="2.5" />
          <path d="M12 7.5v8" />
          <path d="M12 15.5l-2.5 6m2.5-6l2.5 6" />
          <path d="M12 7.5 l -3 5 m 3 -5 l 3 5" />
        </>
      )}
      {type === 'ruku' && (
        <>
          <circle cx="18.5" cy="10" r="2.5" />
          <path d="M10 10h6" />
          <path d="M10 10v11" />
          <path d="M16 10l-4 5" />
        </>
      )}
      {type === 'sujud' && (
        <>
          <circle cx="20" cy="19" r="2.5" />
          <path d="M4 19h16" strokeDasharray="2 2" />
          <path d="M8 19 Q 10 13 14 13 T 18 19" />
          <path d="M14 13l-2 6" />
        </>
      )}
      {type === 'sit' && (
        <>
          <circle cx="10" cy="9" r="2.5" />
          <path d="M10 11.5v6h6" />
          <path d="M10 11.5l3 4" />
        </>
      )}
      {type === 'salaam' && (
        <>
          <circle cx="10" cy="9" r="2.5" />
          <path d="M10 11.5v6h6" />
          <path d="M10 11.5l3 4" />
          <path d="M14 7l2-2m0 4l2 2" />
        </>
      )}
    </svg>
  );
};

const prayerSteps = [
  {
    id: 'takbeer',
    title: '1. Intention & Takbeer (Starting)',
    icon: 'stand',
    position: 'Face the Qibla (direction of Mecca). Stand straight with your eyes looking at the place of prostration. Raise your hands to your earlobes or shoulders, then place your right hand over your left hand on your chest or belly.',
    transliteration: 'Allahu Akbar',
    meaning: 'God is the Greatest.'
  },
  {
    id: 'fatiha',
    title: '2. Recitation (Al-Fatiha)',
    icon: 'stand',
    position: 'Remain standing with hands folded. Recite the opening chapter of the Quran. (After this, you can recite any other verses).',
    transliteration: "Bismillahir-rahmanir-rahim.\nAlhamdu lillahi rabbil-'alamin.\nAr-rahmanir-rahim.\nMaliki yawmid-din.\nIyyaka na'budu wa iyyaka nasta'in.\nIhdinas-siratal-mustaqim.\nSiratal-ladhina an'amta 'alayhim, ghayril-maghdubi 'alayhim wa lad-dallin. (Ameen)",
    meaning: 'In the name of God, the Entirely Merciful, the Especially Merciful. All praise is due to God, Lord of the worlds... Guide us to the straight path...'
  },
  {
    id: 'ruku',
    title: '3. Bowing (Ruku)',
    icon: 'ruku',
    position: 'Say "Allahu Akbar" and bow. Keep your back straight and parallel to the floor, resting your hands on your knees. Look down.',
    transliteration: 'Subhana Rabbiyal Adheem (say 3 times)',
    meaning: 'Glory be to my Lord, the Supreme.'
  },
  {
    id: 'itidal',
    title: '4. Standing Up (I\'tidal)',
    icon: 'stand-up',
    position: 'Rise from bowing and stand straight with your arms at your sides.',
    transliteration: "Sami' Allahu liman hamidah.\n(Then say): Rabbana wa lakal hamd.",
    meaning: 'God hears those who praise Him. Our Lord, to You be all praise.'
  },
  {
    id: 'sujud1',
    title: '5. First Prostration (Sujud)',
    icon: 'sujud',
    position: 'Say "Allahu Akbar" and prostrate. Seven parts of your body must touch the ground: forehead, nose, both palms, both knees, and the toes of both feet.',
    transliteration: "Subhana Rabbiyal A'la (say 3 times)",
    meaning: 'Glory be to my Lord, the Most High.'
  },
  {
    id: 'juloos',
    title: '6. Sitting (Juloos)',
    icon: 'sit',
    position: 'Say "Allahu Akbar" and sit up. Rest on your left foot and keep your right foot upright with toes facing forward. Place hands on your thighs.',
    transliteration: "Rabbighfir li",
    meaning: 'O Lord, forgive me.'
  },
  {
    id: 'sujud2',
    title: '7. Second Prostration',
    icon: 'sujud',
    position: 'Say "Allahu Akbar" and prostrate again exactly as before.',
    transliteration: "Subhana Rabbiyal A'la (say 3 times)",
    meaning: 'Glory be to my Lord, the Most High.'
  },
  {
    id: 'stand-again',
    title: '8. Stand for the Second Rakah',
    icon: 'stand',
    position: 'Say "Allahu Akbar" and stand back up. Repeat steps 2 through 7 for the second unit (Rakah) of the prayer.',
    transliteration: 'Allahu Akbar',
    meaning: 'God is the Greatest.'
  },
  {
    id: 'tashahhud',
    title: '9. The Final Sitting (Tashahhud)',
    icon: 'sit',
    position: 'After completing the second prostration of the second Rakah, sit as you did in step 6. Rest your hands on your thighs and point your right index finger while reciting.',
    transliteration: "At-tahiyyatu lillahi was-salawatu wat-tayyibat. As-salamu 'alayka ayyuhan-Nabiyyu wa rahmatullahi wa barakatuh. As-salamu 'alayna wa 'ala 'ibadillahis-salihin. Ash-hadu an la ilaha illallah, wa ash-hadu anna Muhammadan 'abduhu wa rasuluh.\n\nAllahumma salli 'ala Muhammadin wa 'ala ali Muhammadin, kama sallayta 'ala Ibrahima wa 'ala ali Ibrahima, innaka Hamidun Majid.",
    meaning: 'All greetings, prayers, and pure words belong to Allah. Peace be upon you, O Prophet... O Allah, send blessings upon Muhammad and the family of Muhammad...'
  },
  {
    id: 'tasleem',
    title: '10. The Conclusion (Tasleem)',
    icon: 'salaam',
    position: 'Turn your head to look over your right shoulder, then turn your head to look over your left shoulder.',
    transliteration: "Right: As-salamu 'alaykum wa rahmatullah.\nLeft: As-salamu 'alaykum wa rahmatullah.",
    meaning: 'Peace and mercy of God be upon you.'
  }
];

export default function App() {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light');
  const [currentView, setCurrentView] = useState<'home' | 'surah' | 'saved' | 'highlights' | 'learn' | 'prayer-times'>('home');
  const [learnTopic, setLearnTopic] = useState<string | null>(null);
  const [activeSurah, setActiveSurah] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllResults, setShowAllResults] = useState(false);
  
  const [savedVerses, setSavedVerses] = useLocalStorage<SavedVerse[]>('savedVerses', []);
  const [highlights, setHighlights] = useLocalStorage<Highlight[]>('highlights', []);
  const [lastRead, setLastRead] = useLocalStorage<LastRead | null>('lastRead', null);
  const [categories, setCategories] = useLocalStorage<Category[]>('categories', [
    { id: 'default', name: 'General' }
  ]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [verseToCategorize, setVerseToCategorize] = useState<{surahNumber: number, ayahNumber: number} | null>(null);
  const [targetAyah, setTargetAyah] = useState<{ surah: number, ayah: number } | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [fontSize, setFontSize] = useLocalStorage<number>('fontSize', 18);

  useEffect(() => {
    if (currentView === 'surah' && activeSurah && targetAyah && targetAyah.surah === activeSurah) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`ayah-${targetAyah.ayah}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTargetAyah(null);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [currentView, activeSurah, targetAyah]);

  useEffect(() => {
    if (currentView === 'surah' && activeSurah) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visibleEntries = entries.filter(entry => entry.isIntersecting);
          if (visibleEntries.length > 0) {
            visibleEntries.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
            const topEntry = visibleEntries[0];
            const ayahId = topEntry.target.id;
            const ayahNumber = parseInt(ayahId.replace('ayah-', ''), 10);
            
            if (!isNaN(ayahNumber)) {
              setLastRead(prev => {
                if (prev?.surahNumber === activeSurah && prev?.ayahNumber === ayahNumber) return prev;
                return {
                  surahNumber: activeSurah,
                  ayahNumber: ayahNumber
                };
              });
            }
          }
        },
        {
          root: null,
          rootMargin: '-20% 0px -60% 0px',
          threshold: 0
        }
      );

      const timeoutId = setTimeout(() => {
        const ayahElements = document.querySelectorAll('[id^="ayah-"]');
        ayahElements.forEach(el => observer.observe(el));
      }, 1000);

      return () => {
        clearTimeout(timeoutId);
        observer.disconnect();
      };
    }
  }, [currentView, activeSurah, setLastRead]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const handleSurahClick = (surahNumber: number) => {
    setActiveSurah(surahNumber);
    setCurrentView('surah');
    setSearchQuery('');
    window.scrollTo(0, 0);
  };

  const handleSaveVerse = (surah: Surah, ayah: any) => {
    const exists = savedVerses.find(v => v.surahNumber === surah.number && v.ayahNumber === ayah.number);
    if (exists) {
      setSavedVerses(savedVerses.filter(v => !(v.surahNumber === surah.number && v.ayahNumber === ayah.number)));
    } else {
      setSavedVerses([...savedVerses, {
        surahNumber: surah.number,
        ayahNumber: ayah.number,
        text: ayah.text,
        surahName: surah.name,
        timestamp: Date.now(),
        categoryId: 'default'
      }]);
    }
  };

  const handleCreateCategory = () => {
    if (!newCategoryName.trim()) return;
    const newCategory: Category = {
      id: Date.now().toString(),
      name: newCategoryName.trim()
    };
    setCategories([...categories, newCategory]);
    setNewCategoryName('');
  };

  const handleAssignCategory = (categoryId: string) => {
    if (!verseToCategorize) return;
    
    setSavedVerses(savedVerses.map(v => 
      (v.surahNumber === verseToCategorize.surahNumber && v.ayahNumber === verseToCategorize.ayahNumber)
        ? { ...v, categoryId }
        : v
    ));
    setVerseToCategorize(null);
    setShowCategoryModal(false);
  };

  const handleHighlight = (surahNumber: number, ayahNumber: number, color: string) => {
    const existing = highlights.find(h => h.surahNumber === surahNumber && h.ayahNumber === ayahNumber);
    if (existing && existing.color === color) {
      setHighlights(highlights.filter(h => !(h.surahNumber === surahNumber && h.ayahNumber === ayahNumber)));
    } else if (existing) {
      setHighlights(highlights.map(h => h.surahNumber === surahNumber && h.ayahNumber === ayahNumber ? { ...h, color } : h));
    } else {
      setHighlights([...highlights, { surahNumber, ayahNumber, color }]);
    }
  };

  const handleShare = async (text: string, surahName: string, ayahNumber: number) => {
    const shareText = `"${text}"\n- Quran, ${surahName} ${ayahNumber}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Quran ${surahName} ${ayahNumber}`,
          text: shareText,
        });
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Error sharing:', err);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        alert('Verse copied to clipboard!');
      } catch (err) {
        console.error('Error copying to clipboard:', err);
      }
    }
  };

  const handleShareTopic = async (title: string, text: string) => {
    const shareText = `*${title}*\n\n${text}\n\n_Shared from Learn Islam App_`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: shareText,
        });
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Error sharing:', err);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        alert('Topic content copied to clipboard!');
      } catch (err) {
        console.error('Error copying to clipboard:', err);
      }
    }
  };

  const filteredSurahs = useMemo(() => {
    const query = searchQuery.toLowerCase();
    if (!query) return quran;
    
    return quran.filter(s => {
      const matchesName = s.name.toLowerCase().includes(query) || 
                          s.englishNameTranslation.toLowerCase().includes(query);
      if (matchesName) return true;
      return s.ayahs.some(ayah => ayah.text.toLowerCase().includes(query));
    });
  }, [searchQuery]);

  const matchingVerses = useMemo(() => {
    const query = searchQuery.toLowerCase();
    if (!query) return [];
    
    return quran.flatMap(s => 
      s.ayahs.filter(a => a.text.toLowerCase().includes(query)).map(a => ({
        surah: s,
        ayah: a
      }))
    );
  }, [searchQuery]);

  const displayedVerses = showAllResults ? matchingVerses : matchingVerses.slice(0, 20);

  useEffect(() => {
    setShowAllResults(false);
  }, [searchQuery]);


  const renderHome = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto p-4 pb-8"
    >
      {lastRead && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => {
            setTargetAyah({ surah: lastRead.surahNumber, ayah: lastRead.ayahNumber });
            setActiveSurah(lastRead.surahNumber);
            setCurrentView('surah');
          }}
          className="mb-4 bg-emerald-600 text-white p-6 rounded-2xl shadow-lg cursor-pointer hover:bg-emerald-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium uppercase tracking-wider mb-1 opacity-80">Last Read</h2>
              <h3 className="text-2xl font-bold">{quran.find(s => s.number === lastRead.surahNumber)?.name}</h3>
              <p className="text-emerald-100 mt-1">Verse {lastRead.ayahNumber}</p>
            </div>
            <BookOpen className="w-8 h-8 opacity-50" />
          </div>
        </motion.div>
      )}

      <div className="relative mb-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input 
          type="text" 
          placeholder="Search surahs or verses..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl py-4 pl-12 pr-4 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all shadow-sm"
        />
      </div>

      {searchQuery && (
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Matching Verses</h3>
          <div className="space-y-2">
            {displayedVerses.map(({surah, ayah}) => (
              <div 
                key={`search-${surah.number}-${ayah.number}`}
                onClick={() => {
                  setTargetAyah({ surah: surah.number, ayah: ayah.number });
                  setActiveSurah(surah.number);
                  setCurrentView('surah');
                }}
                className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-emerald-500 cursor-pointer transition-all shadow-sm"
              >
                <div className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-2">
                  {surah.name} {surah.number}:{ayah.number}
                </div>
                <p className="text-gray-800 dark:text-gray-200">
                  {ayah.text}
                </p>
              </div>
            ))}
            {matchingVerses.length === 0 && (
              <p className="text-gray-500 dark:text-gray-400">No verses found matching "{searchQuery}"</p>
            )}
            {!showAllResults && matchingVerses.length > 20 && (
              <button 
                onClick={() => setShowAllResults(true)}
                className="w-full py-3 mt-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-emerald-600 dark:text-emerald-400 font-medium rounded-xl transition-colors"
              >
                Show all {matchingVerses.length} verses
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {searchQuery ? 'Matching Surahs' : 'Surahs'}
        </h3>
        <SpeakButton text={searchQuery ? 'Matching Surahs' : 'Surahs'} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSurahs.map((surah, index) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.05, 0.5) }}
            key={surah.number}
            onClick={() => handleSurahClick(surah.number)}
            className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-emerald-500 dark:hover:border-emerald-500 cursor-pointer transition-all group flex items-center justify-between shadow-sm hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                {surah.number}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{surah.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{surah.englishNameTranslation}</p>
              </div>
            </div>
            <div className="text-xs text-gray-400 font-medium">
              {surah.ayahs.length} verses
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );

  const renderSurah = () => {
    const surah = quran.find(s => s.number === activeSurah);
    if (!surah) return null;

    const highlightColors: Record<string, { bg: string, button: string }> = {
      yellow: { bg: 'bg-yellow-100 dark:bg-yellow-900/40', button: 'bg-yellow-400' },
      green: { bg: 'bg-green-100 dark:bg-green-900/40', button: 'bg-green-400' },
      blue: { bg: 'bg-blue-100 dark:bg-blue-900/40', button: 'bg-blue-400' },
      pink: { bg: 'bg-pink-100 dark:bg-pink-900/40', button: 'bg-pink-400' },
    };

    const surahText = surah.ayahs.map(a => a.text).join(' ');

    return (
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="max-w-3xl mx-auto p-4 pb-8"
      >
        <button 
          onClick={() => setCurrentView('home')}
          className="mb-6 flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Surahs
        </button>

        <div className="text-center mb-6 pt-4">
          <div className="flex justify-center items-center gap-4 mb-2">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">{surah.name}</h1>
            <SpeakButton text={surahText} />
          </div>
          <p className="text-lg text-gray-500 dark:text-gray-400 mb-4">{surah.englishNameTranslation}</p>
          
          {surah.number !== 9 && (
            <div className="py-3 border-y border-gray-100 dark:border-gray-800">
              <p 
                className="text-gray-800 dark:text-gray-200 italic font-serif"
                style={{ fontSize: `${Math.max(18, fontSize)}px` }}
              >
                In the name of Allah, the Entirely Merciful, the Especially Merciful.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-2">
          {surah.ayahs.map((ayah) => {
            const isSaved = savedVerses.some(v => v.surahNumber === surah.number && v.ayahNumber === ayah.number);
            const highlight = highlights.find(h => h.surahNumber === surah.number && h.ayahNumber === ayah.number);
            
            return (
              <div 
                key={ayah.number} 
                id={`ayah-${ayah.number}`}
                className="group relative"
              >
                <div className="flex gap-4">
                  <div className="flex-shrink-0 mt-1">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-sm font-medium border border-gray-200 dark:border-gray-700">
                      {ayah.number}
                    </span>
                  </div>
                  <div className="flex-grow">
                    <p 
                      className={`leading-relaxed text-gray-800 dark:text-gray-200 transition-colors duration-300 ${highlight ? `${highlightColors[highlight.color].bg} rounded px-2 py-1 -mx-2` : ''}`}
                      style={{ fontSize: `${fontSize}px` }}
                    >
                      {ayah.text}
                    </p>
                    
                    <div className="flex items-center gap-4 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleSaveVerse(surah, ayah)}
                        className={`p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${isSaved ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`}
                        title={isSaved ? "Remove Bookmark" : "Bookmark Verse"}
                      >
                        <Bookmark className="w-5 h-5" fill={isSaved ? "currentColor" : "none"} />
                      </button>
                      
                      <div className="relative group/highlight">
                        <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-amber-500" title="Highlight">
                          <Highlighter className="w-5 h-5" />
                        </button>
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/highlight:flex bg-white dark:bg-gray-800 shadow-lg rounded-full p-2 gap-2 border border-gray-100 dark:border-gray-700">
                          {['yellow', 'green', 'blue', 'pink'].map(color => (
                            <button
                              key={color}
                              onClick={() => handleHighlight(surah.number, ayah.number, color)}
                              className={`w-6 h-6 rounded-full ${highlightColors[color].button} hover:scale-110 transition-transform ${highlight?.color === color ? 'ring-2 ring-offset-2 ring-gray-400 dark:ring-gray-500 dark:ring-offset-gray-800' : ''}`}
                            />
                          ))}
                          {highlight && (
                            <button
                              onClick={() => handleHighlight(surah.number, ayah.number, highlight.color)}
                              className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                              title="Remove highlight"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <button 
                        onClick={() => handleShare(ayah.text, surah.name, ayah.number)}
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-blue-500"
                        title="Share Verse"
                      >
                        <Share2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    );
  };

  const renderSaved = () => {
    const filteredSavedVerses = selectedCategory === 'all' 
      ? savedVerses 
      : savedVerses.filter(v => v.categoryId === selectedCategory);

    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="max-w-3xl mx-auto p-4 pb-8"
      >
        <div className="flex items-center justify-between mb-8 pt-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Saved Verses</h2>
          <SpeakButton text="Saved Verses" />
        </div>

        {/* Categories Filter */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
              selectedCategory === 'all' 
                ? 'bg-emerald-600 text-white' 
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            All
          </button>
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${
                selectedCategory === category.id 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
        
        {filteredSavedVerses.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <Bookmark className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No saved verses in this category.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSavedVerses.sort((a, b) => b.timestamp - a.timestamp).map((verse) => (
              <motion.div 
                layout
                key={`${verse.surahNumber}-${verse.ayahNumber}`} 
                className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div 
                    className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium cursor-pointer hover:underline"
                    onClick={() => {
                      setTargetAyah({ surah: verse.surahNumber, ayah: verse.ayahNumber });
                      setActiveSurah(verse.surahNumber);
                      setCurrentView('surah');
                    }}
                  >
                    {verse.surahName} {verse.surahNumber}:{verse.ayahNumber}
                    <ChevronRight className="w-4 h-4" />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setVerseToCategorize({ surahNumber: verse.surahNumber, ayahNumber: verse.ayahNumber });
                        setShowCategoryModal(true);
                      }}
                      className="text-gray-400 hover:text-emerald-500 transition-colors p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Move to Category"
                    >
                      <Folder className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => setSavedVerses(savedVerses.filter(v => !(v.surahNumber === verse.surahNumber && v.ayahNumber === verse.ayahNumber)))}
                      className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Remove Bookmark"
                    >
                      <Bookmark className="w-5 h-5" fill="currentColor" />
                    </button>
                  </div>
                </div>
                <p 
                  className="text-gray-800 dark:text-gray-200 leading-relaxed"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {verse.text}
                </p>
                {verse.categoryId && verse.categoryId !== 'default' && (
                  <div className="mt-4 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                    {categories.find(c => c.id === verse.categoryId)?.name}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    );
  };

  const allahText = `The word Allah is the proper name of God in Arabic. It is a unique word that has no plural and no gender. It simply means "The One True God." A common misconception is that "Allah" is a new deity invented by Prophet Muhammad. In reality, it is the exact same word that Arabic-speaking Christians and Jews use for God today, and have used for centuries before Islam. If you look at the languages spoken by previous prophets, you will find striking similarities. Moses (peace be upon him) spoke Hebrew, where God is referred to as Eloah (or Eloh). The word Elohim, which appears over 2,500 times in the Hebrew Bible (Old Testament), is simply the plural of majesty for Eloah. Similarly, Jesus (peace be upon him) spoke Aramaic, and the Aramaic word for God is Alaha (or Elaha). While the New Testament was originally written in Greek (using the word Theos for God), when translated back into the Aramaic language of Jesus—such as in the ancient Peshitta Bible—the word Alaha is used for God over 1,300 times. Furthermore, Jesus himself is recorded calling out to God using the word Eli or Eloi (meaning "My God"). All of these ancient Semitic words are linguistic cognates of the Arabic word Allah, pointing to the exact same Creator. The Concept of God in Islam: Islam teaches absolute monotheism (Tawheed). God is One, indivisible, without partners, parents, or children. He is the Creator, the Sustainer, the Most Merciful, and the All-Knowing. He is not bound by time or space, and there is nothing comparable to Him. He does not sleep, nor does He tire. He is completely independent of His creation, while His creation is entirely dependent on Him. The Quran perfectly summarizes this concept in Surah Al-Ikhlas (Chapter 112), a short but profound chapter that serves as the touchstone of Islamic monotheism: "Say, He is Allah, [who is] One, Allah, the Eternal Refuge. He neither begets nor is born, Nor is there to Him any equivalent." (Quran 112:1-4). Another powerful revelation describing Allah is Ayat al-Kursi (The Throne Verse), widely considered the greatest verse in the Quran: "Allah - there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is [presently] before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great." (Quran 2:255). His Mercy and Closeness: While Allah is the Most High and Transcendent, He is also deeply personal, loving, and close to His creation. In fact, every chapter of the Quran (except one) begins with the phrase "Bismillah ir-Rahman ir-Rahim" (In the name of Allah, the Entirely Merciful, the Especially Merciful). The Quran emphasizes that God is always near, listening to the prayers of those who call upon Him: "And when My servants ask you, [O Muhammad], concerning Me - indeed I am near. I respond to the invocation of the supplicant when he calls upon Me..." (Quran 2:186). He is intimately aware of our struggles, our thoughts, and our very existence: "And We have already created man and know what his soul whispers to him, and We are closer to him than [his] jugular vein." (Quran 50:16). Furthermore, Allah's mercy is vast and encompasses all things. He constantly invites humanity to seek His forgiveness, no matter the magnitude of their sins: "Say, 'O My servants who have transgressed against themselves [by sinning], do not despair of the mercy of Allah. Indeed, Allah forgives all sins. Indeed, it is He who is the Forgiving, the Merciful.'" (Quran 39:53).`;

  const muhammadText = `Muhammad (peace be upon him) was born in Mecca in the year 570 CE. He was the most beloved to all in his community. Though he was unlettered—meaning he could not read or write—he was incredibly intelligent and wise. Known throughout his youth as Al-Ameen (The Trustworthy), people would often come to him for advice and to mediate disputes. At the time, his people were idol worshippers. Driven by a deep sense of spiritual restlessness and social concern over the ills of his society, he used to retreat to a cave in Mount Hira to meditate and reflect. At the age of 40, while in the cave, he received his first revelation from God through the Angel Gabriel. The angel commanded him, "Read!" (Iqra). The Prophet, terrified, replied, "I cannot read." The angel squeezed him tightly and repeated the command, and he again replied, "I cannot read." On the third time, the angel revealed the very first verses of the Quran: "Read in the name of your Lord who created— Created man from a clinging substance. Read, and your Lord is the most Generous— Who taught by the pen— Taught man that which he knew not." (Quran 96:1-5).`;

  const quranText = `The word Quran literally means "The Recitation." It is the central religious text of Islam, which Muslims believe to be a revelation from God (Allah). The Quran came to confirm the previous scriptures. This means that its author, Allah, is the exact same God who sent all the previous prophets—including Abraham, Moses, and Jesus—and revealed the original Torah (Tawrat) and Gospel (Injil). The Quran serves as the final, uncorrupted testament that verifies the core message of monotheism taught by all previous messengers while correcting human alterations that occurred in earlier texts over time. Miracles of the Quran: The Quran contains numerous scientific and historical facts that could not have been known to an unlettered man in the 7th-century Arabian desert: Scientific Miracles: The Quran accurately describes the detailed stages of human embryonic development (Quran 23:12-14), the expansion of the universe (Quran 51:47), the fact that all living things are made of water (Quran 21:30), and the function of mountains as "pegs" that stabilize the earth's crust (Quran 78:6-7). Historical Miracles: The Quran correctly distinguishes between the title "King" for the ruler of Egypt during Joseph's time, and "Pharaoh" during Moses' time—a historical nuance unknown to the world until the deciphering of Egyptian hieroglyphs in the 19th century. It also accurately preserved the body of the Pharaoh of the Exodus as a sign for later generations (Quran 10:92). Guidance, Preservation, and Divine Origin: The Quran describes itself primarily as a book of guidance for humanity, offering clarity and direction for those who seek the truth: "This is the Book about which there is no doubt, a guidance for those conscious of Allah." (Quran 2:2). Unlike previous scriptures that underwent alterations over time, Allah explicitly promises to protect the Quran from any corruption or change, ensuring its message remains pure until the end of time: "Indeed, it is We who sent down the Qur'an and indeed, We will be its guardian." (Quran 15:9). The Quran also challenges its readers to reflect deeply upon its verses, pointing to its internal consistency as proof of its divine origin: "Then do they not reflect upon the Qur'an? If it had been from [any] other than Allah, they would have found within it much contradiction." (Quran 4:82).`;

  const islamText = `The word Islam is an Arabic word that means "submission, surrender, and obedience to the will of God." It shares the same root (s-l-m) as the Arabic word for peace (salam). Therefore, Islam is the attainment of peace through submission to the Creator. A person who practices Islam is called a Muslim (one who submits). Not a New Religion: Islam is not a new religion founded by Prophet Muhammad in the 7th century. Rather, Muslims believe it is the original, pure message taught by all the prophets of God throughout history. Adam, Noah, Abraham, Moses, David, Solomon, and Jesus (peace be upon them all) all brought the exact same core message: to worship the One True God alone and to submit to His will. In this sense, all the prophets were "Muslims" (those who submitted to God). Submission, Faith, and the Religion of All Prophets: The Quran explicitly states that the religion accepted by God has always been Islam (submission to His will): "Indeed, the religion in the sight of Allah is Islam." (Quran 3:19). Furthermore, it commands believers to accept all the prophets without making any distinction between them, as they all came with the same fundamental truth: "Say, [O believers], 'We have believed in Allah and what has been revealed to us and what has been revealed to Abraham and Ishmael and Isaac and Jacob and the Descendants and what was given to Moses and Jesus and what was given to the prophets from their Lord. We make no distinction between any of them, and we are Muslims [in submission] to Him.' (Quran 2:136). Finally, the Quran establishes that this submission to God must be entirely voluntary, as true faith cannot be forced upon anyone: "There shall be no compulsion in [acceptance of] the religion. The right course has become clear from the wrong." (Quran 2:256).`;

  const prayerText = `Prayer (Salah) is the second pillar of Islam and the direct link between the worshipper and God. It is an act of spiritual purification, mindfulness, and submission. The physical movements of Islamic prayer—standing, bowing, and prostrating with the forehead on the ground—are not new. This is how all prophets prayed. For example, the Bible mentions Jesus falling on his face in prayer (Matthew 26:39) and Moses and Aaron falling on their faces before God (Numbers 20:6). The Purpose and Obligation of Prayer: The Quran repeatedly emphasizes the importance of prayer, not just as a ritual, but as a means to remember God and protect oneself from wrongdoing: "Recite, [O Muhammad], what has been revealed to you of the Book and establish prayer. Indeed, prayer prohibits immorality and wrongdoing, and the remembrance of Allah is greater. And Allah knows that which you do." (Quran 29:45). It is also described as a source of strength and patience during difficult times: "O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient." (Quran 2:153). Finally, the Quran makes it clear that these prayers are prescribed at specific times throughout the day to keep the believer constantly connected to their Creator: "And when you have completed the prayer, remember Allah standing, sitting, or [lying] on your sides. But when you become secure, re-establish [regular] prayer. Indeed, prayer has been decreed upon the believers a decree of specified times." (Quran 4:103). Preparation: Wudu (Ablution): Before praying, a Muslim must be in a state of physical and spiritual purity. This is achieved through Wudu: 1. Make the intention (Niyyah) in your heart to purify yourself for prayer. 2. Say "Bismillah" (In the name of Allah). 3. Wash your hands three times. 4. Rinse your mouth and nose three times. 5. Wash your face three times. 6. Wash your arms up to the elbows three times (right, then left). 7. Wipe over your head and ears once. 8. Wash your feet up to the ankles three times (right, then left). The 5 Daily Prayers: Fajr: Dawn (2 units/Rakahs), Dhuhr: Midday (4 units/Rakahs), Asr: Afternoon (4 units/Rakahs), Maghrib: Sunset (3 units/Rakahs), Isha: Night (4 units/Rakahs).`;

  const ramadanText = `Ramadan is the ninth month of the Islamic lunar calendar. It is a sacred month during which Muslims around the world observe a strict fast from dawn until sunset. Meaning of the Word "Ramadan": The word Ramadan comes from the Arabic root ramida or ar-ramad, which means "scorching heat" or "dryness." This linguistic root carries a profound spiritual meaning: just as the intense heat of the sun burns away the dry vegetation, the fasting and spiritual discipline of Ramadan are meant to "burn away" a person's sins and purify their soul. Why Do Muslims Fast?: Fasting (Sawm) during Ramadan is one of the Five Pillars of Islam. The primary purpose of fasting is to develop Taqwa (God-consciousness, piety, and self-restraint). By abstaining from basic human needs like food and water, a person learns self-discipline and empathy for those who are less fortunate. "O you who have believed, decreed upon you is fasting as it was decreed upon those before you that you may become righteous." (Quran 2:183). Fasting of Previous Prophets: As the Quranic verse above states, fasting is not unique to Islam; it was prescribed to previous nations and prophets. Moses (Musa): Fasted for 40 days and nights on Mount Sinai before receiving the Torah (Exodus 34:28). Jesus (Isa): Fasted for 40 days and nights in the wilderness (Matthew 4:2). David (Dawud): Prophet Muhammad (ﷺ) mentioned that the most beloved fasting to God was the fasting of David, who would fast every alternate day. Islam continues this ancient tradition of spiritual purification, uniting Muslims with the legacy of all previous prophets. The Month of the Quran: Ramadan is also deeply connected to the Quran, as it is the month in which the first verses of the Quran were revealed to Prophet Muhammad (ﷺ). "The month of Ramadhan [is that] in which was revealed the Qur'an, a guidance for the people and clear proofs of guidance and criterion. So whoever sights [the new moon of] the month, let him fast it..." (Quran 2:185).`;
  const messengersText = `Belief in the Messengers of Allah is a fundamental pillar of Islamic faith. Throughout history, Allah sent prophets and messengers to every nation to guide them to the truth. They all brought the exact same core message: to worship the One True God (Allah) alone and to associate no partners with Him. "And We certainly sent into every nation a messenger, [saying], 'Worship Allah and avoid Taghut [false deities].'" (Quran 16:36). Adam (آدم): Adam was the first human being and the first prophet. Allah created him with His own hands, breathed life into him, and taught him the names of all things. Adam and his wife, Eve (Hawa), lived in Paradise but were tested with a forbidden tree. Satan (Iblis) deceived them, and they slipped and ate from the tree. However, unlike Satan who was arrogant, Adam and Eve immediately recognized their mistake, felt deep remorse, and begged Allah for forgiveness. Allah, the Most Merciful, forgave them and chose Adam as a prophet to guide his descendants on Earth. "Then Adam received from his Lord [some] words, and He accepted his repentance. Indeed, it is He who is the Accepting of repentance, the Merciful." (Quran 2:37). Noah (نوح): Noah (Nuh) was sent to a nation that had deviated into idol worship. He preached to his people patiently for 950 years, day and night, in public and in private, urging them to return to the worship of the One God. Despite his tireless efforts, only a few believed. When the people became hostile and mocked him, Allah commanded Noah to build an Ark. A great flood cleansed the earth of disbelief, saving only Noah, the believers, and the animals on the Ark. "We certainly sent Noah to his people, and he said, 'O my people, worship Allah; you have no deity other than Him. Indeed, I fear for you the punishment of a tremendous Day.'" (Quran 7:59). Abraham (إبراهيم): Abraham (Ibrahim) is known as the "Friend of Allah" (Khalilullah) and the patriarch of monotheism. From a young age, he rejected the idol worship of his father and his people, using logic and observation of the stars, moon, and sun to conclude that the Creator must be eternal and unseen. He faced immense trials, including being thrown into a massive fire by a tyrant king, but Allah commanded the fire to be cool and safe for him. He later built the Kaaba in Mecca with his son Ishmael (Ismail) as the first house dedicated to the worship of the One God. "And [mention, O Muhammad], when Abraham was tried by his Lord with commands and he fulfilled them. [Allah] said, 'Indeed, I will make you a leader for the people.'" (Quran 2:124). Jacob (يعقوب) & Joseph (يوسف): Jacob (Yaqub), also known as Israel, was a prophet and the grandson of Abraham. He faced the immense grief of losing his beloved son, Joseph (Yusuf), due to the jealousy of Joseph's brothers. Joseph's story is detailed in a single, beautiful chapter in the Quran. He was betrayed by his brothers, sold into slavery in Egypt, and unjustly imprisoned. Throughout these trials, Joseph maintained impeccable character, patience, and reliance on Allah. Eventually, Allah raised him to a position of high authority in Egypt, where he forgave his brothers and reunited with his father. "He said, 'I only complain of my suffering and my grief to Allah, and I know from Allah that which you do not know.'" (Quran 12:86 - Jacob's words). Moses (موسى): Moses (Musa) is the most frequently mentioned prophet in the Quran. He was sent to the tyrannical Pharaoh of Egypt to demand the freedom of the Children of Israel and to call Pharaoh to worship Allah. Allah granted Moses powerful miracles, including his staff turning into a serpent and the parting of the Red Sea. After escaping Egypt, Moses received the Torah (Tawrat) on Mount Sinai, containing laws and guidance for his people. "And We certainly sent Moses with Our signs, [saying], 'Bring out your people from darknesses into the light and remind them of the days of Allah.' Indeed in that are signs for everyone patient and grateful." (Quran 14:5). David (داود) & Solomon (سليمان): David (Dawud) was a prophet and a righteous king. As a young man, he defeated the giant Goliath (Jalut). Allah granted him wisdom, a beautiful voice to recite the Psalms (Zabur), and the ability to mold iron. His son, Solomon (Sulayman), inherited his prophethood and kingdom. Allah granted Solomon a kingdom unlike any other, giving him control over the wind, the ability to understand the language of animals, and command over the Jinn. Despite their immense power and wealth, both were deeply grateful and devoted servants of Allah. "And We had certainly given to David and Solomon knowledge, and they said, 'Praise [is due] to Allah, who has favored us over many of His believing servants.'" (Quran 27:15). Jesus (عيسى): Jesus (Isa), the son of Mary (Maryam), is a highly revered prophet and the Messiah in Islam. He was born miraculously without a human father by the command of Allah. He spoke from the cradle to defend his mother's honor. He was given the Gospel (Injeel) and performed many miracles by Allah's permission, such as healing the blind, curing the leper, and bringing the dead back to life. In Islam, Jesus was not crucified; rather, Allah raised him up to Himself, and he will return before the Day of Judgment. He taught the same message as all prophets: to worship Allah alone. "[Jesus said], 'And indeed, Allah is my Lord and your Lord, so worship Him. That is a straight path.'" (Quran 19:36).`;
  const scripturesText = `Belief in the Books of Allah (Kutub) is the third pillar of faith (Iman) in Islam. Throughout history, Allah revealed scriptures to His messengers to guide humanity, teach them about their Creator, and show them how to live a righteous life. Muslims believe in all original scriptures revealed by Allah. The Quran specifically mentions several by name: The Tawrat (Torah): Revealed to Prophet Musa (Moses). The Zabur (Psalms): Revealed to Prophet Dawud (David). The Injil (Gospel): Revealed to Prophet Isa (Jesus). The Suhuf (Scrolls): Revealed to Prophets Ibrahim (Abraham) and Musa (Moses). "Say, 'We have believed in Allah and in what was revealed to us and what was revealed to Abraham, Ishmael, Isaac, Jacob, and the Descendants, and in what was given to Moses and Jesus and to the prophets from their Lord. We make no distinction between any of them, and we are Muslims [in submission] to Him.'" (Quran 2:136).`;
  const angelsJinnText = `Angels are noble creations of Allah, created from light before the creation of human beings. Unlike humans and Jinn, angels do not have free will; they are in a constant state of worship and obedience, perfectly executing whatever Allah commands them to do. Their Roles: Recorders of Deeds: Angels are assigned to every human to record their every word and action, which will be presented on Judgement Day. In the Heavens & Earth: They carry out various tasks, from managing the affairs of the universe to guarding the gates of Paradise and Hell. In the Grave: Angels (Munkar and Nakir) visit the deceased in their graves to question them about their Lord, their religion, and their Prophet. Judgement Day: They will be present to witness the final reckoning, assist in the distribution of records, and escort people to their final abodes. "They do not disobey Allah in what He commands them but do what they are commanded." (Quran 66:6). "And indeed, [appointed] over you are keepers, Noble and recording; They know whatever you do." (Quran 82:10-12). Jinn are another creation of Allah, made from a smokeless flame of fire. Unlike angels, Jinn have free will, just like human beings. This means they can choose to believe or disbelieve, obey or disobey Allah. Because they have free will, they will also be held accountable for their actions on Judgement Day. Iblis was a being who lived among the angels due to his intense worship, but he was actually from the Jinn. When Allah commanded the angels (and Iblis) to bow down to Adam, Iblis refused out of arrogance, claiming he was better because he was created from fire while Adam was created from clay. Because of his disobedience and pride, he was cast out of Allah's mercy and became Satan (Shaytan). He vowed to misguide humanity until the end of time, using his free will to tempt and lead people away from the straight path. "[Allah] said, 'What prevented you from prostrating when I commanded you?' [Iblis] said, 'I am better than him. You created me from fire and created him from clay.'" (Quran 7:12). "[Iblis] said, 'Because You have put me in error, I will surely sit in wait for them on Your straight path.'" (Quran 7:16).`;
  const shahadaText = `The Shahada is the first and most important of the Five Pillars of Islam. It is the Islamic declaration of faith and the foundational belief that unites all Muslims across the globe. Ashhadu an la ilaha illallah, wa ashhadu anna Muhammadar rasulullah. I bear witness that there is no true deity but Allah, and I bear witness that Muhammad is the Messenger of Allah. The Shahada is not just a set of words; it is a profound spiritual commitment. By declaring that there is no deity but Allah, a person frees themselves from the worship of creation—whether that be wealth, status, ego, or false idols—and submits entirely to the Creator. It establishes a direct, unbroken connection between the individual and God, acknowledging His absolute sovereignty, mercy, and right to be worshipped. The second part of the Shahada, 'Muhammad is the Messenger of Allah,' connects the believer to the practical application of faith. Crucially, accepting and believing in Muhammad (ﷺ) as the final messenger means you inherently accept and believe in all the prophets who came before him—such as Noah, Abraham, Moses, and Jesus (peace be upon them all). They all brought and taught the exact same core message of monotheism. Following the final messenger is the culmination of following the divine guidance sent to all of humanity. The spiritual benefits of sincerely believing and uttering the Shahada are immense. It is the key to Paradise and the ultimate source of inner peace. It is also described as the heaviest deed on the scales of justice on the Day of Judgment. Even if a person's sins were as vast as the heavens and the earth, the sincere declaration of God's oneness outweighs them all.`;
  const hereafterText = `Belief in the Divine Decree (Qadr) and the Last Day are two of the six pillars of faith (Iman) in Islam. These beliefs give a Muslim profound peace of mind, knowing that Allah is in complete control, and a sense of ultimate justice, knowing that every action will be accounted for. Divine Decree (Qadr): Qadr is the belief that Allah has complete knowledge of everything that will happen, has written it in the Preserved Tablet (Al-Lawh Al-Mahfuz), and that nothing occurs except by His will and creation. However, this does not negate human free will; rather, Allah's knowledge encompasses the choices we will freely make. Understanding Qadr brings immense comfort. It teaches us not to despair over what we have missed, nor to be arrogant about what we have achieved, because everything is ultimately from Allah. "Indeed, all things We created with predestination." (Quran 54:49). The Prophet (ﷺ) said: "Know that what has passed you by was not going to befall you; and that what has befallen you was not going to pass you by." (Sunan Abi Dawud). The Grave (Barzakh): Death is not the end, but a transition. The period between death and the Day of Judgement is known as the Barzakh (the barrier). In the grave, the soul experiences either comfort or hardship based on their faith and deeds in the worldly life. Every soul will be questioned in the grave by two angels, Munkar and Nakir, who will ask three fundamental questions: "Who is your Lord?", "What is your religion?", and "Who is your Prophet?". "...and behind them is a barrier until the Day they are resurrected." (Quran 23:100). The Prophet (ﷺ) said: "The grave is either a garden from the gardens of Paradise, or a pit from the pits of Hell." (Jami' at-Tirmidhi). Judgement Day (Yawm al-Qiyamah): On the Day of Resurrection, all of humanity will be brought back to life and gathered before Allah to be held accountable for their deeds. It is a day of absolute justice, where no soul will be wronged even by the weight of an atom. Deeds will be weighed on the Scales (Mizan), and the records of our actions will be presented. Those whose good deeds outweigh their bad will be successful, while those whose bad deeds are heavier will face ruin, unless Allah forgives them. "And We place the scales of justice for the Day of Resurrection, so no soul will be treated unjustly at all. And if there is [even] the weight of a mustard seed, We will bring it forth. And sufficient are We as accountant." (Quran 21:47). "So whoever does an atom's weight of good will see it, And whoever does an atom's weight of evil will see it." (Quran 99:7-8). Paradise (Jannah) & Hell (Jahannam): The ultimate destinations are Paradise and Hell. Jannah is the eternal abode of peace, joy, and unimaginable reward for those who believed and did righteous deeds. It is a place free of sorrow, pain, or death. Jahannam is the abode of punishment for those who rejected the truth and committed grave injustices. However, Allah is the Most Merciful, and no believer with even a mustard seed of faith in their heart will remain in Hell forever. The Quran frequently contrasts the two destinations, reminding us that true success is attaining Paradise and escaping the Fire. "Not equal are the companions of the Fire and the companions of Paradise. The companions of Paradise - they are the attainers [of success]." (Quran 59:20). "Every soul will taste death, and you will only be given your [full] compensation on the Day of Resurrection. So he who is drawn away from the Fire and admitted to Paradise has attained [his desire]..." (Quran 3:185). "And no soul knows what has been hidden for them of comfort for eyes as reward for what they used to do." (Quran 32:17). The Prophet (ﷺ) said: "Allah said, 'I have prepared for My righteous slaves (such excellent things) as no eye has ever seen, nor an ear has ever heard nor a human heart can ever think of.'" (Sahih al-Bukhari). No matter what mistakes one has made in this life, the door to repentance is always open until the very end. Allah's mercy vastly outweighs His wrath. The Prophet (ﷺ) said that Allah the Almighty says: "O son of Adam, so long as you call upon Me and ask of Me, I shall forgive you for what you have done, and I shall not mind. O son of Adam, were your sins to reach the clouds of the sky and were you then to ask forgiveness of Me, I would forgive you. O son of Adam, were you to come to Me with sins nearly as great as the earth and were you then to face Me, ascribing no partner to Me, I would bring you forgiveness nearly as great as it." (Jami' at-Tirmidhi).`;


  const renderLearn = () => {
    if (learnTopic === 'allah') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Who is Allah?</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("Who is Allah?", allahText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={allahText} />
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            <p>
              The word <strong>Allah</strong> is the proper name of God in Arabic. It is a unique word that has no plural and no gender. It simply means "The One True God."
            </p>
            <p>
              A common misconception is that "Allah" is a new deity invented by Prophet Muhammad (ﷺ). In reality, it is the exact same word that Arabic-speaking Christians and Jews use for God today, and have used for centuries before Islam.
            </p>
            <p>
              If you look at the languages spoken by previous prophets, you will find striking similarities. Moses (peace be upon him) spoke Hebrew, where God is referred to as <em>Eloah</em> (or <em>Eloh</em>). The word <em>Elohim</em>, which appears over 2,500 times in the Hebrew Bible (Old Testament), is simply the plural of majesty for <em>Eloah</em>.
            </p>
            <p>
              Similarly, Jesus (peace be upon him) spoke Aramaic, and the Aramaic word for God is <em>Alaha</em> (or <em>Elaha</em>). While the New Testament was originally written in Greek (using the word <em>Theos</em> for God), when translated back into the Aramaic language of Jesus—such as in the ancient Peshitta Bible—the word <em>Alaha</em> is used for God over 1,300 times. Furthermore, Jesus himself is recorded calling out to God using the word <em>Eli</em> or <em>Eloi</em> (meaning "My God"). All of these ancient Semitic words are linguistic cognates of the Arabic word <em>Allah</em>, pointing to the exact same Creator.
            </p>
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">The Concept of God in Islam</h3>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                Islam teaches absolute monotheism (Tawheed). God is One, indivisible, without partners, parents, or children. He is the Creator, the Sustainer, the Most Merciful, and the All-Knowing. He is not bound by time or space, and there is nothing comparable to Him. He does not sleep, nor does He tire. He is completely independent of His creation, while His creation is entirely dependent on Him.
              </p>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                The Quran perfectly summarizes this concept in <strong>Surah Al-Ikhlas (Chapter 112)</strong>, a short but profound chapter that serves as the touchstone of Islamic monotheism:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "Say, 'He is Allah, [who is] One,<br />
                Allah, the Eternal Refuge.<br />
                He neither begets nor is born,<br />
                Nor is there to Him any equivalent.'"<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 112:1-4)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                Another powerful revelation describing Allah is <strong>Ayat al-Kursi (The Throne Verse)</strong>, widely considered the greatest verse in the Quran:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200">
                "Allah - there is no deity except Him, the Ever-Living, the Sustainer of [all] existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is [presently] before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:255)</span>
              </blockquote>
            </div>

            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">His Mercy and Closeness</h3>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                While Allah is the Most High and Transcendent, He is also deeply personal, loving, and close to His creation. In fact, every chapter of the Quran (except one) begins with the phrase <em>"Bismillah ir-Rahman ir-Rahim"</em> (In the name of Allah, the Entirely Merciful, the Especially Merciful).
              </p>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                The Quran emphasizes that God is always near, listening to the prayers of those who call upon Him:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "And when My servants ask you, [O Muhammad], concerning Me - indeed I am near. I respond to the invocation of the supplicant when he calls upon Me..."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:186)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                He is intimately aware of our struggles, our thoughts, and our very existence:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "And We have already created man and know what his soul whispers to him, and We are closer to him than [his] jugular vein."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 50:16)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                Furthermore, Allah's mercy is vast and encompasses all things. He constantly invites humanity to seek His forgiveness, no matter the magnitude of their sins:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200">
                "Say, 'O My servants who have transgressed against themselves [by sinning], do not despair of the mercy of Allah. Indeed, Allah forgives all sins. Indeed, it is He who is the Forgiving, the Merciful.'"<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 39:53)</span>
              </blockquote>
            </div>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    if (learnTopic === 'muhammad') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Who is Prophet Muhammad (ﷺ)?</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("Who is Prophet Muhammad (ﷺ)?", muhammadText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={muhammadText} />
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            <p>
              Muhammad (peace be upon him) was born in Mecca in the year 570 CE. He was the most beloved to all in his community. Though he was unlettered—meaning he could not read or write—he was incredibly intelligent and wise. Known throughout his youth as <em>Al-Ameen</em> (The Trustworthy), people would often come to him for advice and to mediate disputes.
            </p>
            <p>
              At the time, his people were idol worshippers. Driven by a deep sense of spiritual restlessness and social concern over the ills of his society, he used to retreat to a cave in Mount Hira to meditate and reflect.
            </p>
            <p>
              At the age of 40, while in the cave, he received his first revelation from God through the Angel Gabriel. The angel commanded him, "Read!" (<em>Iqra</em>). The Prophet, terrified, replied, "I cannot read." The angel squeezed him tightly and repeated the command, and he again replied, "I cannot read." On the third time, the angel revealed the very first verses of the Quran:
            </p>
            <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-gray-700 dark:text-gray-300">
              "Read in the name of your Lord who created—<br />
              Created man from a clinging substance.<br />
              Read, and your Lord is the most Generous—<br />
              Who taught by the pen—<br />
              Taught man that which he knew not."<br />
              <span className="text-sm font-normal text-gray-500">(Quran 96:1-5)</span>
            </blockquote>
            <p>
              This marked the beginning of his prophethood. However, after he began sharing the revelation and calling people to the worship of One God, the very people who once loved and trusted him turned on him. They persecuted him and his followers, eventually expelling him from his home in Mecca. Despite this, for 23 years, he continued to receive the Quran, guiding humanity toward justice, mercy, and excellent moral character.
            </p>
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">Mentions in Previous Scriptures</h3>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                Muslims believe that the coming of Prophet Muhammad was foretold in previous scriptures. For example:
              </p>
              <ul className="list-disc pl-5 space-y-3 text-emerald-900 dark:text-emerald-200">
                <li><strong>Deuteronomy 18:18:</strong> God promises Moses to raise up a prophet "from among their brothers" (the Ishmaelites, brothers of the Israelites) who will be like Moses. God states, <em>"I will put my words in his mouth,"</em> perfectly describing how the Quran was revealed orally and recited verbatim.</li>
                <li><strong>Isaiah 29:12:</strong> The prophecy states: <em>"And the book is delivered to him that is not learned, saying, Read this, I pray thee: and he saith, I am not learned."</em> This exactly mirrors the Prophet's first revelation in the cave of Hira, where the Angel Gabriel commanded him to "Read!" and he replied, "I cannot read."</li>
                <li><strong>John 14:16 & 16:13:</strong> Jesus speaks of another "Comforter" or "Advocate" who will come after him to guide people into all truth, speaking not on his own authority but only what he hears.</li>
              </ul>
            </div>

            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">His Character and Mission</h3>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                The Quran frequently highlights the Prophet's exceptional moral character and his role as a universal messenger. He was not sent merely to a specific tribe or nation, but as a source of compassion for all of humanity:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "And We have not sent you, [O Muhammad], except as a mercy to the worlds."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 21:107)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                For Muslims, his life serves as the ultimate practical example of how to live a life pleasing to God, embodying the teachings of the Quran in his daily actions:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "There has certainly been for you in the Messenger of Allah an excellent pattern for anyone whose hope is in Allah and the Last Day and [who] remembers Allah often."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 33:21)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                Finally, the Quran establishes his position as the final messenger in the long line of prophets (which includes Noah, Abraham, Moses, and Jesus, peace be upon them all), meaning no new prophet or revelation will come after him:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200">
                "Muhammad is not the father of [any] one of your men, but [he is] the Messenger of Allah and last of the prophets. And ever is Allah, of all things, Knowing."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 33:40)</span>
              </blockquote>
            </div>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    if (learnTopic === 'quran') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">What is the Quran?</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("What is the Quran?", quranText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={quranText} />
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            <p>
              The word <strong>Quran</strong> literally means "The Recitation." It is the central religious text of Islam, which Muslims believe to be a revelation from God (Allah).
            </p>
            <p>
              The Quran came to confirm the previous scriptures. This means that its author, Allah, is the exact same God who sent all the previous prophets—including Abraham, Moses, and Jesus—and revealed the original Torah (Tawrat) and Gospel (Injil). The Quran serves as the final, uncorrupted testament that verifies the core message of monotheism taught by all previous messengers while correcting human alterations that occurred in earlier texts over time.
            </p>
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">Miracles of the Quran</h3>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                The Quran contains numerous scientific and historical facts that could not have been known to an unlettered man in the 7th-century Arabian desert:
              </p>
              <ul className="list-disc pl-5 space-y-3 text-emerald-900 dark:text-emerald-200">
                <li><strong>Scientific Miracles:</strong> The Quran accurately describes the detailed stages of human embryonic development (Quran 23:12-14), the expansion of the universe (Quran 51:47), the fact that all living things are made of water (Quran 21:30), and the function of mountains as "pegs" that stabilize the earth's crust (Quran 78:6-7).</li>
                <li><strong>Historical Miracles:</strong> The Quran correctly distinguishes between the title "King" for the ruler of Egypt during Joseph's time, and "Pharaoh" during Moses' time—a historical nuance unknown to the world until the deciphering of Egyptian hieroglyphs in the 19th century. It also accurately preserved the body of the Pharaoh of the Exodus as a sign for later generations (Quran 10:92).</li>
              </ul>
            </div>

            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">Guidance, Preservation, and Divine Origin</h3>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                The Quran describes itself primarily as a book of guidance for humanity, offering clarity and direction for those who seek the truth:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "This is the Book about which there is no doubt, a guidance for those conscious of Allah."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:2)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                Unlike previous scriptures that underwent alterations over time, Allah explicitly promises to protect the Quran from any corruption or change, ensuring its message remains pure until the end of time:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "Indeed, it is We who sent down the Qur'an and indeed, We will be its guardian."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 15:9)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                The Quran also challenges its readers to reflect deeply upon its verses, pointing to its internal consistency as proof of its divine origin:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200">
                "Then do they not reflect upon the Qur'an? If it had been from [any] other than Allah, they would have found within it much contradiction."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 4:82)</span>
              </blockquote>
            </div>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    if (learnTopic === 'islam') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">What is Islam?</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("What is Islam?", islamText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={islamText} />
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            <p>
              The word <strong>Islam</strong> is an Arabic word that means "submission, surrender, and obedience to the will of God." It shares the same root (s-l-m) as the Arabic word for peace (<em>salam</em>). Therefore, Islam is the attainment of peace through submission to the Creator.
            </p>
            <p>
              A person who practices Islam is called a Mu-Islam, pronounced <strong>Muslim</strong> (one who submits).
            </p>
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">Not a New Religion</h3>
              <p className="text-emerald-900 dark:text-emerald-200">
                Islam is not a new religion founded by Prophet Muhammad in the 7th century. Rather, Muslims believe it is the original, pure message taught by all the prophets of God throughout history.
              </p>
            </div>
            <p>
              Adam, Noah, Abraham, Moses, David, Solomon, and Jesus (peace be upon them all) all brought the exact same core message: to worship the One True God alone and to submit to His will. In this sense, all the prophets were "Muslims" (those who submitted to God).
            </p>

            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">Submission, Faith, and the Religion of All Prophets</h3>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                The Quran explicitly states that the religion accepted by God has always been Islam (submission to His will):
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "Indeed, the religion in the sight of Allah is Islam."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 3:19)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                Furthermore, it commands believers to accept all the prophets without making any distinction between them, as they all came with the same fundamental truth:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "Say, [O believers], 'We have believed in Allah and what has been revealed to us and what has been revealed to Abraham and Ishmael and Isaac and Jacob and the Descendants and what was given to Moses and Jesus and what was given to the prophets from their Lord. We make no distinction between any of them, and we are Muslims [in submission] to Him.'"<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:136)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                Finally, the Quran establishes that this submission to God must be entirely voluntary, as true faith cannot be forced upon anyone:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200">
                "There shall be no compulsion in [acceptance of] the religion. The right course has become clear from the wrong."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:256)</span>
              </blockquote>
            </div>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    if (learnTopic === 'prayer') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">How to Pray (Salah)</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("How to Pray (Salah)", prayerText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={prayerText} />
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            <p>
              Prayer (Salah) is the second pillar of Islam and the direct link between the worshipper and God. It is an act of spiritual purification, mindfulness, and submission.
            </p>
            <p>
              The physical movements of Islamic prayer—standing, bowing, and prostrating with the forehead on the ground—are not new. This is how all prophets prayed. For example, the Bible mentions Jesus falling on his face in prayer (Matthew 26:39) and Moses and Aaron falling on their faces before God (Numbers 20:6).
            </p>

            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">The Purpose and Obligation of Prayer</h3>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                The Quran repeatedly emphasizes the importance of prayer, not just as a ritual, but as a means to remember God and protect oneself from wrongdoing:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "Recite, [O Muhammad], what has been revealed to you of the Book and establish prayer. Indeed, prayer prohibits immorality and wrongdoing, and the remembrance of Allah is greater. And Allah knows that which you do."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 29:45)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                It is also described as a source of strength and patience during difficult times:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                "O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:153)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                Finally, the Quran makes it clear that these prayers are prescribed at specific times throughout the day to keep the believer constantly connected to their Creator:
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200">
                "And when you have completed the prayer, remember Allah standing, sitting, or [lying] on your sides. But when you become secure, re-establish [regular] prayer. Indeed, prayer has been decreed upon the believers a decree of specified times."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 4:103)</span>
              </blockquote>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">1. Preparation: Wudu (Ablution)</h3>
            <p>Before praying, a Muslim must be in a state of physical and spiritual purity. This is achieved through Wudu:</p>
            <ol className="list-decimal pl-5 space-y-2">
              <li>Make the intention (Niyyah) in your heart to purify yourself for prayer.</li>
              <li>Say "Bismillah" (In the name of Allah).</li>
              <li>Wash your hands three times.</li>
              <li>Rinse your mouth and nose three times.</li>
              <li>Wash your face three times.</li>
              <li>Wash your arms up to the elbows three times (right, then left).</li>
              <li>Wipe over your head and ears once.</li>
              <li>Wash your feet up to the ankles three times (right, then left).</li>
            </ol>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">2. The 5 Daily Prayers</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Fajr:</strong> Dawn (2 units/Rakahs)</li>
              <li><strong>Dhuhr:</strong> Midday (4 units/Rakahs)</li>
              <li><strong>Asr:</strong> Afternoon (4 units/Rakahs)</li>
              <li><strong>Maghrib:</strong> Sunset (3 units/Rakahs)</li>
              <li><strong>Isha:</strong> Night (4 units/Rakahs)</li>
            </ul>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">3. Step-by-Step Guide (2-Rakah Prayer)</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Follow these steps to perform a basic 2-unit prayer (like Fajr). The transliteration will help you pronounce the Arabic words.</p>
            
            <div className="space-y-6">
              {prayerSteps.map((step, index) => (
                <div key={step.id} className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col md:flex-row gap-6">
                  <div className="flex-shrink-0 flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-2">
                      <PrayerIcon type={step.icon} />
                    </div>
                    <div className="text-sm font-bold text-gray-400">Step {index + 1}</div>
                  </div>
                  <div className="flex-1 space-y-4">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">{step.title}</h4>
                    
                    <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                      <h5 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Position & Action</h5>
                      <p className="text-gray-800 dark:text-gray-200">{step.position}</p>
                    </div>

                    <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl border border-emerald-100 dark:border-emerald-800/50">
                      <h5 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">What to Say (Transliteration)</h5>
                      <p className="text-emerald-900 dark:text-emerald-200 font-medium whitespace-pre-line text-lg leading-relaxed">{step.transliteration}</p>
                      <div className="mt-3 pt-3 border-t border-emerald-200/50 dark:border-emerald-800/50">
                        <p className="text-sm text-emerald-700/80 dark:text-emerald-300/80 italic">{step.meaning}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    if (learnTopic === 'ramadan') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Ramadan & Fasting</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("Ramadan & Fasting", ramadanText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={ramadanText} />
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            <p>
              <strong>Ramadan</strong> is the ninth month of the Islamic lunar calendar. It is a sacred month during which Muslims around the world observe a strict fast from dawn until sunset.
            </p>
            
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">Meaning of the Word "Ramadan"</h3>
              <p className="text-emerald-900 dark:text-emerald-200">
                The word Ramadan comes from the Arabic root <em>ramida</em> or <em>ar-ramad</em>, which means "scorching heat" or "dryness." This linguistic root carries a profound spiritual meaning: just as the intense heat of the sun burns away the dry vegetation, the fasting and spiritual discipline of Ramadan are meant to "burn away" a person's sins and purify their soul.
              </p>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">Why Do Muslims Fast?</h3>
            <p>
              Fasting (<em>Sawm</em>) during Ramadan is one of the Five Pillars of Islam. The primary purpose of fasting is to develop <strong>Taqwa</strong> (God-consciousness, piety, and self-restraint). By abstaining from basic human needs like food and water, a person learns self-discipline and empathy for those who are less fortunate.
            </p>
            <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
              "O you who have believed, decreed upon you is fasting as it was decreed upon those before you that you may become righteous."<br />
              <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:183)</span>
            </blockquote>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">Fasting of Previous Prophets</h3>
            <p>
              As the Quranic verse above states, fasting is not unique to Islam; it was prescribed to previous nations and prophets. 
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Moses (Musa):</strong> Fasted for 40 days and nights on Mount Sinai before receiving the Torah (Exodus 34:28).</li>
              <li><strong>Jesus (Isa):</strong> Fasted for 40 days and nights in the wilderness (Matthew 4:2).</li>
              <li><strong>David (Dawud):</strong> Prophet Muhammad (ﷺ) mentioned that the most beloved fasting to God was the fasting of David, who would fast every alternate day.</li>
            </ul>
            <p>
              Islam continues this ancient tradition of spiritual purification, uniting Muslims with the legacy of all previous prophets.
            </p>

            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">The Month of the Quran</h3>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                Ramadan is also deeply connected to the Quran, as it is the month in which the first verses of the Quran were revealed to Prophet Muhammad (ﷺ).
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200">
                "The month of Ramadhan [is that] in which was revealed the Qur'an, a guidance for the people and clear proofs of guidance and criterion. So whoever sights [the new moon of] the month, let him fast it..."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:185)</span>
              </blockquote>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">Fasting and Modern Science</h3>
            <p>
              While Muslims fast primarily as an act of obedience and worship to God, modern science has discovered numerous health benefits associated with intermittent fasting and prolonged fasting, similar to the Islamic fast:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Cellular Repair (Autophagy):</strong> Fasting triggers autophagy, a process where cells remove damaged components and regenerate, which is linked to disease prevention and anti-aging.</li>
              <li><strong>Brain Health:</strong> Fasting increases the production of brain-derived neurotrophic factor (BDNF), which supports brain health and cognitive function.</li>
              <li><strong>Metabolic Health:</strong> It improves insulin sensitivity, helps regulate blood sugar levels, and promotes fat burning.</li>
              <li><strong>Inflammation Reduction:</strong> Studies show that fasting can reduce markers of inflammation, which is a key driver of many chronic diseases.</li>
            </ul>
            <p>
              These scientific findings highlight the wisdom behind the divine command, showing that what is good for the soul is also profoundly beneficial for the body.
            </p>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    if (learnTopic === 'shahada') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">The Shahada (Declaration of Faith)</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("The Shahada (Declaration of Faith)", shahadaText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={shahadaText} />
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            <p>
              The <strong>Shahada</strong> is the first and most important of the Five Pillars of Islam. It is the Islamic declaration of faith and the foundational belief that unites all Muslims across the globe.
            </p>
            
            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8 text-center">
              <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-300 mb-4 font-serif" dir="rtl">أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا ٱلله، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ ٱلله</h3>
              <p className="text-emerald-900 dark:text-emerald-200 text-xl font-medium mb-2">
                "Ashhadu an la ilaha illallah, wa ashhadu anna Muhammadar rasulullah."
              </p>
              <p className="text-emerald-800 dark:text-emerald-400 italic">
                "I bear witness that there is no true deity but Allah, and I bear witness that Muhammad is the Messenger of Allah."
              </p>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">Connecting to Allah</h3>
            <p>
              The Shahada is not just a set of words; it is a profound spiritual commitment. By declaring that there is no deity but Allah, a person frees themselves from the worship of creation—whether that be wealth, status, ego, or false idols—and submits entirely to the Creator. It establishes a direct, unbroken connection between the individual and God, acknowledging His absolute sovereignty, mercy, and right to be worshipped.
            </p>
            <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
              "Allah witnesses that there is no deity except Him, and [so do] the angels and those of knowledge - [that He is] maintaining [creation] in justice. There is no deity except Him, the Exalted in Might, the Wise."<br />
              <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 3:18)</span>
            </blockquote>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">The Second Part: Following the Messenger</h3>
            <p>
              The second part of the Shahada, "Muhammad is the Messenger of Allah," connects the believer to the practical application of faith. Crucially, accepting and believing in Muhammad (ﷺ) as the final messenger means you inherently accept and believe in <strong>all the prophets</strong> who came before him—such as Noah, Abraham, Moses, and Jesus (peace be upon them all). They all brought and taught the exact same core message of monotheism. Following the final messenger is the culmination of following the divine guidance sent to all of humanity.
            </p>

            <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50 my-8">
              <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300 mb-3">The Benefits and Weight of the Shahada</h3>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                The spiritual benefits of sincerely believing and uttering the Shahada are immense. It is the key to Paradise and the ultimate source of inner peace.
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
                The Prophet Muhammad (ﷺ) said: "Whoever says 'La ilaha illallah' sincerely from his heart will enter Paradise."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Sahih al-Bukhari)</span>
              </blockquote>
              <p className="text-emerald-900 dark:text-emerald-200 mb-4">
                It is also described as the heaviest deed on the scales of justice on the Day of Judgment. Even if a person's sins were as vast as the heavens and the earth, the sincere declaration of God's oneness outweighs them all.
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200">
                "So know, [O Muhammad], that there is no deity except Allah and ask forgiveness for your sin and for the believing men and believing women."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 47:19)</span>
              </blockquote>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4">Taking the Step & Seeking Guidance</h3>
            <p>
              If you are searching for the truth, ask Allah sincerely to guide your heart. When the truth becomes clear to you, do not delay in accepting it. Islam is a religion of free will, and the choice to submit to the Creator is entirely yours:
            </p>
            <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
              "There shall be no compulsion in [acceptance of] the religion. The right course has become clear from the wrong."<br />
              <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:256)</span>
            </blockquote>
            <p>
              Remember, you do not need to be a "perfect Muslim" from day one—no one is. The most crucial thing is that you have established that foundational connection with Allah. The rest of the journey is about striving and struggling against yourself to grow, learn, and improve. For many, this beautiful process of spiritual growth takes years, and Allah rewards you for every step you take toward Him.
            </p>
            <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mt-6 mb-6">
              The Prophet Muhammad (ﷺ) said that Allah the Almighty says: "I am as My servant thinks I am. I am with him when he makes mention of Me. If he makes mention of Me to himself, I make mention of him to Myself; and if he makes mention of Me in an assembly, I make mention of him in an assembly better than it. And if he draws near to Me an arm's length, I draw near to him a cubit, and if he draws near to Me a cubit, I draw near to him a fathom. And if he comes to Me walking, I go to him at speed."<br />
              <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Sahih al-Bukhari)</span>
            </blockquote>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    if (learnTopic === 'messengers') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">The Messengers of Allah</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("The Messengers of Allah", messengersText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={messengersText} />
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            <p>
              Belief in the Messengers of Allah is a fundamental pillar of Islamic faith. Throughout history, Allah sent prophets and messengers to every nation to guide them to the truth. They all brought the exact same core message: to worship the One True God (Allah) alone and to associate no partners with Him.
            </p>
            <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 mb-6">
              "And We certainly sent into every nation a messenger, [saying], 'Worship Allah and avoid Taghut [false deities].'"<br />
              <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 16:36)</span>
            </blockquote>

            <div className="space-y-12 mt-8">
              {/* Adam */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Adam (آدم)</h3>
                <p className="mb-4">
                  Adam was the first human being and the first prophet. Allah created him with His own hands, breathed life into him, and taught him the names of all things. Adam and his wife, Eve (Hawa), lived in Paradise but were tested with a forbidden tree.
                </p>
                <p className="mb-4">
                  Satan (Iblis) deceived them, and they slipped and ate from the tree. However, unlike Satan who was arrogant, Adam and Eve immediately recognized their mistake, felt deep remorse, and begged Allah for forgiveness. Allah, the Most Merciful, forgave them and chose Adam as a prophet to guide his descendants on Earth.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  "Then Adam received from his Lord [some] words, and He accepted his repentance. Indeed, it is He who is the Accepting of repentance, the Merciful."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:37)</span>
                </blockquote>
              </div>

              {/* Noah */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Noah (نوح)</h3>
                <p className="mb-4">
                  Noah (Nuh) was sent to a nation that had deviated into idol worship. He preached to his people patiently for 950 years, day and night, in public and in private, urging them to return to the worship of the One God.
                </p>
                <p className="mb-4">
                  Despite his tireless efforts, only a few believed. When the people became hostile and mocked him, Allah commanded Noah to build an Ark. A great flood cleansed the earth of disbelief, saving only Noah, the believers, and the animals on the Ark.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  "We certainly sent Noah to his people, and he said, 'O my people, worship Allah; you have no deity other than Him. Indeed, I fear for you the punishment of a tremendous Day.'"<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 7:59)</span>
                </blockquote>
              </div>

              {/* Abraham */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Abraham (إبراهيم)</h3>
                <p className="mb-4">
                  Abraham (Ibrahim) is known as the "Friend of Allah" (Khalilullah) and the patriarch of monotheism. From a young age, he rejected the idol worship of his father and his people, using logic and observation of the stars, moon, and sun to conclude that the Creator must be eternal and unseen.
                </p>
                <p className="mb-4">
                  He faced immense trials, including being thrown into a massive fire by a tyrant king, but Allah commanded the fire to be cool and safe for him. He later built the Kaaba in Mecca with his son Ishmael (Ismail) as the first house dedicated to the worship of the One God.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  "And [mention, O Muhammad], when Abraham was tried by his Lord with commands and he fulfilled them. [Allah] said, 'Indeed, I will make you a leader for the people.'"<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:124)</span>
                </blockquote>
              </div>

              {/* Jacob & Joseph */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Jacob (يعقوب) & Joseph (يوسف)</h3>
                <p className="mb-4">
                  Jacob (Yaqub), also known as Israel, was a prophet and the grandson of Abraham. He faced the immense grief of losing his beloved son, Joseph (Yusuf), due to the jealousy of Joseph's brothers.
                </p>
                <p className="mb-4">
                  Joseph's story is detailed in a single, beautiful chapter in the Quran. He was betrayed by his brothers, sold into slavery in Egypt, and unjustly imprisoned. Throughout these trials, Joseph maintained impeccable character, patience, and reliance on Allah. Eventually, Allah raised him to a position of high authority in Egypt, where he forgave his brothers and reunited with his father.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  "He said, 'I only complain of my suffering and my grief to Allah, and I know from Allah that which you do not know.'"<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 12:86 - Jacob's words)</span>
                </blockquote>
              </div>

              {/* Moses */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Moses (موسى)</h3>
                <p className="mb-4">
                  Moses (Musa) is the most frequently mentioned prophet in the Quran. He was sent to the tyrannical Pharaoh of Egypt to demand the freedom of the Children of Israel and to call Pharaoh to worship Allah.
                </p>
                <p className="mb-4">
                  Allah granted Moses powerful miracles, including his staff turning into a serpent and the parting of the Red Sea. After escaping Egypt, Moses received the Torah (Tawrat) on Mount Sinai, containing laws and guidance for his people.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  "And We certainly sent Moses with Our signs, [saying], 'Bring out your people from darknesses into the light and remind them of the days of Allah.' Indeed in that are signs for everyone patient and grateful."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 14:5)</span>
                </blockquote>
              </div>

              {/* David & Solomon */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">David (داود) & Solomon (سليمان)</h3>
                <p className="mb-4">
                  David (Dawud) was a prophet and a righteous king. As a young man, he defeated the giant Goliath (Jalut). Allah granted him wisdom, a beautiful voice to recite the Psalms (Zabur), and the ability to mold iron.
                </p>
                <p className="mb-4">
                  His son, Solomon (Sulayman), inherited his prophethood and kingdom. Allah granted Solomon a kingdom unlike any other, giving him control over the wind, the ability to understand the language of animals, and command over the Jinn. Despite their immense power and wealth, both were deeply grateful and devoted servants of Allah.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  "And We had certainly given to David and Solomon knowledge, and they said, 'Praise [is due] to Allah, who has favored us over many of His believing servants.'"<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 27:15)</span>
                </blockquote>
              </div>

              {/* Jesus */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Jesus (عيسى)</h3>
                <p className="mb-4">
                  Jesus (Isa), the son of Mary (Maryam), is a highly revered prophet and the Messiah in Islam. He was born miraculously without a human father by the command of Allah. He spoke from the cradle to defend his mother's honor.
                </p>
                <p className="mb-4">
                  He was given the Gospel (Injeel) and performed many miracles by Allah's permission, such as healing the blind, curing the leper, and bringing the dead back to life. In Islam, Jesus was not crucified; rather, Allah raised him up to Himself, and he will return before the Day of Judgment. He taught the same message as all prophets: to worship Allah alone.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  "[Jesus said], 'And indeed, Allah is my Lord and your Lord, so worship Him. That is a straight path.'"<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 19:36)</span>
                </blockquote>
              </div>
            </div>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    if (learnTopic === 'scriptures') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">The Divine Scriptures</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("The Divine Scriptures", scripturesText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={scripturesText} />
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            <p>
              Belief in the Books of Allah (Kutub) is the third pillar of faith (Iman) in Islam. Throughout history, Allah revealed scriptures to His messengers to guide humanity, teach them about their Creator, and show them how to live a righteous life.
            </p>

            <div className="space-y-12 mt-8">
              {/* The Previous Scriptures */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">The Revealed Books</h3>
                <p className="mb-4">
                  Muslims believe in all original scriptures revealed by Allah. The Quran specifically mentions several by name:
                </p>
                <ul className="list-disc pl-6 mb-4 space-y-2">
                  <li><strong>The Tawrat (Torah):</strong> Revealed to Prophet Musa (Moses).</li>
                  <li><strong>The Zabur (Psalms):</strong> Revealed to Prophet Dawud (David).</li>
                  <li><strong>The Injil (Gospel):</strong> Revealed to Prophet Isa (Jesus).</li>
                  <li><strong>The Suhuf (Scrolls):</strong> Revealed to Prophets Ibrahim (Abraham) and Musa (Moses).</li>
                </ul>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mt-4">
                  "Say, 'We have believed in Allah and in what was revealed to us and what was revealed to Abraham, Ishmael, Isaac, Jacob, and the Descendants, and in what was given to Moses and Jesus and to the prophets from their Lord. We make no distinction between any of them, and we are Muslims [in submission] to Him.'"<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:136)</span>
                </blockquote>
              </div>

              {/* Specific Time and Place & Corruption */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Time, Place, and Alteration</h3>
                <p className="mb-4">
                  A crucial aspect of the earlier scriptures is that they were meant for a <strong>specific people at a specific time</strong>. Because their message was localized and temporary, Allah entrusted the religious scholars and leaders of those nations with preserving them.
                </p>
                <p className="mb-4">
                  Unfortunately, after the prophets passed away, human intervention occurred. Over centuries, these scriptures were lost, mistranslated, or deliberately corrupted. Human words were mixed with divine revelation, changing laws and introducing concepts that contradicted the original monotheistic message.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mb-4">
                  "So woe to those who write the 'scripture' with their own hands, then say, 'This is from Allah,' in order to exchange it for a small price..."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 2:79)</span>
                </blockquote>
              </div>

              {/* The Quran */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">The Quran: The Final & Preserved Revelation</h3>
                <p className="mb-4">
                  Because the previous scriptures were altered, Allah sent the Prophet Muhammad (ﷺ) with the final revelation: the Quran. Unlike earlier books, the Quran was sent for <strong>all of humanity until the Day of Judgement</strong>.
                </p>
                <p className="mb-4">
                  Since no other prophet or book would come after it, Allah Himself took the responsibility of preserving the Quran. It remains exactly as it was revealed over 1,400 years ago, memorized by millions and preserved letter-by-letter.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mb-6">
                  "Indeed, it is We who sent down the Quran and indeed, We will be its guardian."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 15:9)</span>
                </blockquote>
                <p className="mb-4">
                  Because the Quran is the final and universal law, even Jesus will follow it. Islamic tradition teaches that when Prophet Isa (Jesus) returns near the end of times, he will not bring a new religion or judge by the altered Gospel, but will rule as a just judge according to the Quran and the teachings of Prophet Muhammad (ﷺ). The Quran and Hadith provide a comprehensive way of life revealed by Allah, guiding humanity from before birth to the afterlife.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mb-6">
                  "However, when He, the Spirit of truth, has come, He will guide you into all truth..."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(John 16:13)</span>
                </blockquote>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  The Prophet (ﷺ) said: "By Him in Whose Hand my soul is, surely the son of Mary will soon descend amongst you as a just judge..."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Sahih al-Bukhari)</span>
                </blockquote>
              </div>
            </div>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    if (learnTopic === 'angels-jinn') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Angels and Jinn: The Unseen Creations</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("Angels and Jinn: The Unseen Creations", angelsJinnText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={angelsJinnText} />
            </div>
          </div>
          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">The Angels (Mala'ikah)</h3>
              <p className="mb-4">
                Angels are noble creations of Allah, created from light before the creation of human beings. Unlike humans and Jinn, angels <strong>do not have free will</strong>; they are in a constant state of worship and obedience, perfectly executing whatever Allah commands them to do.
              </p>
              <h4 className="text-xl font-semibold mb-2">Their Roles</h4>
              <ul className="list-disc pl-6 mb-4 space-y-2">
                <li><strong>Recorders of Deeds:</strong> Angels are assigned to every human to record their every word and action, which will be presented on Judgement Day.</li>
                <li><strong>In the Heavens & Earth:</strong> They carry out various tasks, from managing the affairs of the universe to guarding the gates of Paradise and Hell.</li>
                <li><strong>In the Grave:</strong> Angels (Munkar and Nakir) visit the deceased in their graves to question them about their Lord, their religion, and their Prophet.</li>
                <li><strong>Judgement Day:</strong> They will be present to witness the final reckoning, assist in the distribution of records, and escort people to their final abodes.</li>
              </ul>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mt-4">
                "They do not disobey Allah in what He commands them but do what they are commanded."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 66:6)</span>
              </blockquote>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mt-4">
                "And indeed, [appointed] over you are keepers, Noble and recording; They know whatever you do."<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 82:10-12)</span>
              </blockquote>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">The Jinn</h3>
              <p className="mb-4">
                Jinn are another creation of Allah, made from a smokeless flame of fire. Unlike angels, Jinn <strong>have free will</strong>, just like human beings. This means they can choose to believe or disbelieve, obey or disobey Allah.
              </p>
              <p className="mb-4">
                Because they have free will, they will also be held accountable for their actions on Judgement Day.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Iblis and Satan</h3>
              <p className="mb-4">
                Iblis was a being who lived among the angels due to his intense worship, but he was actually from the Jinn. When Allah commanded the angels (and Iblis) to bow down to Adam, Iblis refused out of arrogance, claiming he was better because he was created from fire while Adam was created from clay.
              </p>
              <p className="mb-4">
                Because of his disobedience and pride, he was cast out of Allah's mercy and became <strong>Satan (Shaytan)</strong>. He vowed to misguide humanity until the end of time, using his free will to tempt and lead people away from the straight path.
              </p>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mt-4">
                "[Allah] said, 'What prevented you from prostrating when I commanded you?' [Iblis] said, 'I am better than him. You created me from fire and created him from clay.'"<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 7:12)</span>
              </blockquote>
              <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mt-4">
                "[Iblis] said, 'Because You have put me in error, I will surely sit in wait for them on Your straight path.'"<br />
                <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 7:16)</span>
              </blockquote>
            </div>

          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    if (learnTopic === 'hereafter') {
      return (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-3xl mx-auto p-4 pb-8"
        >
          <button 
            onClick={() => setLearnTopic(null)}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium mb-6 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Topics
          </button>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Destiny & The Hereafter</h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleShareTopic("Destiny & The Hereafter", hereafterText)}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-emerald-600"
                title="Share Topic"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <SpeakButton text={hereafterText} />
            </div>
          </div>

          <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-800 dark:text-gray-200 leading-relaxed text-lg">
            <p>
              Belief in the Divine Decree (Qadr) and the Last Day are two of the six pillars of faith (Iman) in Islam. These beliefs give a Muslim profound peace of mind, knowing that Allah is in complete control, and a sense of ultimate justice, knowing that every action will be accounted for.
            </p>

            <div className="space-y-12 mt-8">
              {/* Qadr */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Divine Decree (Qadr)</h3>
                <p className="mb-4">
                  Qadr is the belief that Allah has complete knowledge of everything that will happen, has written it in the Preserved Tablet (Al-Lawh Al-Mahfuz), and that nothing occurs except by His will and creation. However, this does not negate human free will; rather, Allah's knowledge encompasses the choices we will freely make.
                </p>
                <p className="mb-4">
                  Understanding Qadr brings immense comfort. It teaches us not to despair over what we have missed, nor to be arrogant about what we have achieved, because everything is ultimately from Allah.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mb-4">
                  "Indeed, all things We created with predestination."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 54:49)</span>
                </blockquote>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  The Prophet (ﷺ) said: "Know that what has passed you by was not going to befall you; and that what has befallen you was not going to pass you by."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Sunan Abi Dawud)</span>
                </blockquote>
              </div>

              {/* The Grave */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">The Grave (Barzakh)</h3>
                <p className="mb-4">
                  Death is not the end, but a transition. The period between death and the Day of Judgement is known as the Barzakh (the barrier). In the grave, the soul experiences either comfort or hardship based on their faith and deeds in the worldly life.
                </p>
                <p className="mb-4">
                  Every soul will be questioned in the grave by two angels, Munkar and Nakir, who will ask three fundamental questions: "Who is your Lord?", "What is your religion?", and "Who is your Prophet?".
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mb-4">
                  "...and behind them is a barrier until the Day they are resurrected."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 23:100)</span>
                </blockquote>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  The Prophet (ﷺ) said: "The grave is either a garden from the gardens of Paradise, or a pit from the pits of Hell."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Jami' at-Tirmidhi)</span>
                </blockquote>
              </div>

              {/* Judgement Day */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Judgement Day (Yawm al-Qiyamah)</h3>
                <p className="mb-4">
                  On the Day of Resurrection, all of humanity will be brought back to life and gathered before Allah to be held accountable for their deeds. It is a day of absolute justice, where no soul will be wronged even by the weight of an atom.
                </p>
                <p className="mb-4">
                  Deeds will be weighed on the Scales (Mizan), and the records of our actions will be presented. Those whose good deeds outweigh their bad will be successful, while those whose bad deeds are heavier will face ruin, unless Allah forgives them.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mb-4">
                  "And We place the scales of justice for the Day of Resurrection, so no soul will be treated unjustly at all. And if there is [even] the weight of a mustard seed, We will bring it forth. And sufficient are We as accountant."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 21:47)</span>
                </blockquote>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  "So whoever does an atom's weight of good will see it, And whoever does an atom's weight of evil will see it."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 99:7-8)</span>
                </blockquote>
              </div>

              {/* Paradise and Hell */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">Paradise (Jannah) & Hell (Jahannam)</h3>
                <p className="mb-4">
                  The ultimate destinations are Paradise and Hell. <strong>Jannah</strong> is the eternal abode of peace, joy, and unimaginable reward for those who believed and did righteous deeds. It is a place free of sorrow, pain, or death.
                </p>
                <p className="mb-4">
                  <strong>Jahannam</strong> is the abode of punishment for those who rejected the truth and committed grave injustices. However, Allah is the Most Merciful, and no believer with even a mustard seed of faith in their heart will remain in Hell forever.
                </p>
                <p className="mb-4">
                  The Quran frequently contrasts the two destinations, reminding us that true success is attaining Paradise and escaping the Fire.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mb-4">
                  "Not equal are the companions of the Fire and the companions of Paradise. The companions of Paradise - they are the attainers [of success]."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 59:20)</span>
                </blockquote>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mb-4">
                  "Every soul will taste death, and you will only be given your [full] compensation on the Day of Resurrection. So he who is drawn away from the Fire and admitted to Paradise has attained [his desire]..."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 3:185)</span>
                </blockquote>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mb-4">
                  "And no soul knows what has been hidden for them of comfort for eyes as reward for what they used to do."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Quran 32:17)</span>
                </blockquote>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base mb-6">
                  The Prophet (ﷺ) said: "Allah said, 'I have prepared for My righteous slaves (such excellent things) as no eye has ever seen, nor an ear has ever heard nor a human heart can ever think of.'"<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Sahih al-Bukhari)</span>
                </blockquote>
                <p className="mb-4">
                  No matter what mistakes one has made in this life, the door to repentance is always open until the very end. Allah's mercy vastly outweighs His wrath.
                </p>
                <blockquote className="border-l-4 border-emerald-500 pl-4 italic text-emerald-800 dark:text-emerald-200 text-base">
                  The Prophet (ﷺ) said that Allah the Almighty says: "O son of Adam, so long as you call upon Me and ask of Me, I shall forgive you for what you have done, and I shall not mind. O son of Adam, were your sins to reach the clouds of the sky and were you then to ask forgiveness of Me, I would forgive you. O son of Adam, were you to come to Me with sins nearly as great as the earth and were you then to face Me, ascribing no partner to Me, I would bring you forgiveness nearly as great as it."<br />
                  <span className="text-sm font-normal text-emerald-700 dark:text-emerald-400">(Jami' at-Tirmidhi)</span>
                </blockquote>
              </div>
            </div>
          </div>
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="mt-12 flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium hover:underline mx-auto w-full py-4 border-t border-gray-100 dark:border-gray-800"
          >
            <ArrowUp className="w-4 h-4" />
            Back to Top
          </button>
        </motion.div>
      );
    }

    const topics = [
      { id: 'allah', title: 'Who is Allah?', desc: 'Discover the One True God and the origins of His name.', icon: <Info className="w-6 h-6" /> },
      { id: 'messengers', title: 'The Messengers', desc: 'The stories of Adam, Noah, Abraham, Moses, Jesus, and more.', icon: <Users className="w-6 h-6" /> },
      { id: 'scriptures', title: 'The Divine Scriptures', desc: 'The Torah, Psalms, Gospel, and the final revelation.', icon: <Book className="w-6 h-6" /> },
      { id: 'angels-jinn', title: 'Angels & Jinn', desc: 'Understanding the unseen creations: Angels, Jinn, and Iblis.', icon: <Sparkles className="w-6 h-6" /> },
      { id: 'muhammad', title: 'Prophet Muhammad (ﷺ)', desc: 'A brief biography and his mention in previous scriptures.', icon: <User className="w-6 h-6" /> },
      { id: 'quran', title: 'What is the Quran?', desc: 'The final revelation and its miracles.', icon: <BookOpen className="w-6 h-6" /> },
      { id: 'islam', title: 'What is Islam?', desc: 'The meaning of submission and the religion of all prophets.', icon: <Moon className="w-6 h-6" /> },
      { id: 'shahada', title: 'The Shahada', desc: 'The declaration of faith and the first pillar of Islam.', icon: <Type className="w-6 h-6" /> },
      { id: 'prayer', title: 'How to Pray (Salah)', desc: 'A complete guide to Wudu, the 5 daily prayers, and how to perform them.', icon: <Heart className="w-6 h-6" /> },
      { id: 'ramadan', title: 'Ramadan & Fasting', desc: 'The meaning of Ramadan, why we fast, and its scientific benefits.', icon: <Sun className="w-6 h-6" /> },
      { id: 'hereafter', title: 'Destiny & The Hereafter', desc: 'Understanding Qadr, the Grave, Judgement Day, Paradise, and Hell.', icon: <Scale className="w-6 h-6" /> },
    ];

    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="max-w-3xl mx-auto p-4 pb-8"
      >
        <div className="mb-8 pt-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Learn Islam</h2>
          <p className="text-gray-500 dark:text-gray-400">Essential knowledge for beginners and those seeking the truth.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topics.map(topic => (
            <div 
              key={topic.id}
              onClick={() => setLearnTopic(topic.id)}
              className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 hover:border-emerald-500 cursor-pointer transition-all shadow-sm hover:shadow-md group"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                  {React.cloneElement(topic.icon as React.ReactElement, { className: "w-4 h-4" })}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{topic.title}</h3>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    const topicTexts: Record<string, string> = {
                      allah: allahText,
                      muhammad: muhammadText,
                      quran: quranText,
                      islam: islamText,
                      prayer: prayerText,
                      ramadan: ramadanText,
                      shahada: shahadaText,
                      messengers: messengersText,
                      scriptures: scripturesText,
                      'angels-jinn': angelsJinnText,
                      hereafter: hereafterText,
                    };
                    handleShareTopic(topic.title, topicTexts[topic.id] || topic.desc);
                  }}
                  className="ml-auto p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Share2 className="w-4 h-4 text-gray-500" />
                </button>
              </div>
              <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{topic.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    );
  };

  const renderHighlights = () => {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="max-w-3xl mx-auto p-4 pb-8"
      >
        <div className="flex items-center justify-between mb-8 pt-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Highlighted Verses</h2>
        </div>

        {highlights.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <Highlighter className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No highlighted verses yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {highlights.map((highlight) => {
              const surah = quran.find(s => s.number === highlight.surahNumber);
              const ayah = surah?.ayahs.find(a => a.number === highlight.ayahNumber);
              if (!surah || !ayah) return null;

              const highlightColors: Record<string, string> = {
                yellow: 'bg-yellow-100 dark:bg-yellow-900/40 border-yellow-200 dark:border-yellow-800',
                green: 'bg-green-100 dark:bg-green-900/40 border-green-200 dark:border-green-800',
                blue: 'bg-blue-100 dark:bg-blue-900/40 border-blue-200 dark:border-blue-800',
                pink: 'bg-pink-100 dark:bg-pink-900/40 border-pink-200 dark:border-pink-800',
              };

              return (
                <motion.div 
                  layout
                  key={`highlight-${highlight.surahNumber}-${highlight.ayahNumber}`} 
                  className={`p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow ${highlightColors[highlight.color] || 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'}`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div 
                      className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium cursor-pointer hover:underline"
                      onClick={() => {
                        setTargetAyah({ surah: surah.number, ayah: ayah.number });
                        setActiveSurah(surah.number);
                        setCurrentView('surah');
                      }}
                    >
                      {surah.name} {surah.number}:{ayah.number}
                      <ChevronRight className="w-4 h-4" />
                    </div>
                    <button 
                      onClick={() => handleHighlight(surah.number, ayah.number, highlight.color)}
                      className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-white/50 dark:hover:bg-black/20"
                      title="Remove Highlight"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <p 
                    className="text-gray-800 dark:text-gray-200 leading-relaxed"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {ayah.text}
                  </p>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200 font-sans py-2 sm:py-4">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 
              className="text-xl font-bold text-emerald-600 dark:text-emerald-400 cursor-pointer flex items-center gap-2"
              onClick={() => {
                setCurrentView('home');
                window.scrollTo(0, 0);
              }}
            >
              <BookOpen className="w-6 h-6" />
              Quran English
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <a 
              href="http://justmuslim.org" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-full transition-colors"
              title="Support App Development"
            >
              <Heart className="w-4 h-4" />
              <span className="hidden sm:inline">Support</span>
            </a>
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300"
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        <AnimatePresence mode="wait">
          {currentView === 'home' && <div key="home">{renderHome()}</div>}
          {currentView === 'surah' && <div key="surah">{renderSurah()}</div>}
          {currentView === 'saved' && <div key="saved">{renderSaved()}</div>}
          {currentView === 'highlights' && <div key="highlights">{renderHighlights()}</div>}
          {currentView === 'learn' && <div key="learn">{renderLearn()}</div>}
          {currentView === 'prayer-times' && <div key="prayer-times"><PrayerTimesView /></div>}
        </AnimatePresence>
      </main>

      {/* Sidebar Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              className="fixed top-0 left-0 bottom-0 w-64 bg-white dark:bg-gray-900 z-50 shadow-2xl border-r border-gray-200 dark:border-gray-800 flex flex-col"
            >
              <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <h2 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Menu
                </h2>
                <button 
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-2 px-3">
                <button 
                  onClick={() => {
                    setCurrentView('home');
                    setIsMenuOpen(false);
                    window.scrollTo(0, 0);
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'home' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                >
                  <Home className="w-5 h-5" />
                  <span className="font-medium">Home</span>
                </button>
                <button 
                  onClick={() => {
                    setCurrentView('learn');
                    setLearnTopic(null);
                    setIsMenuOpen(false);
                    window.scrollTo(0, 0);
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'learn' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                >
                  <GraduationCap className="w-5 h-5" />
                  <span className="font-medium">Learn Islam</span>
                </button>
                <button 
                  onClick={() => {
                    setCurrentView('saved');
                    setIsMenuOpen(false);
                    window.scrollTo(0, 0);
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'saved' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                >
                  <Bookmark className="w-5 h-5" />
                  <span className="font-medium">Saved Verses</span>
                </button>
                <button 
                  onClick={() => {
                    setCurrentView('highlights');
                    setIsMenuOpen(false);
                    window.scrollTo(0, 0);
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'highlights' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                >
                  <Highlighter className="w-5 h-5" />
                  <span className="font-medium">Highlights</span>
                </button>
                <button 
                  onClick={() => {
                    setCurrentView('prayer-times');
                    setIsMenuOpen(false);
                    window.scrollTo(0, 0);
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'prayer-times' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                >
                  <Moon className="w-5 h-5" />
                  <span className="font-medium">Prayer Times</span>
                </button>
                
                <div className="my-2 border-t border-gray-200 dark:border-gray-800" />
                
                <a 
                  href="https://justmuslim.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 font-medium"
                >
                  <Heart className="w-5 h-5" />
                  <span>Support Us</span>
                </a>

                <button 
                  onClick={() => {
                    setShowSettingsModal(true);
                    setIsMenuOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <Settings className="w-5 h-5" />
                  <span className="font-medium">Settings</span>
                </button>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center gap-3 bg-gray-50 dark:bg-gray-900/50">
                <span className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-[0.2em]">Developed By</span>
                <a 
                  href="https://justmuslim.org" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:opacity-80 transition-opacity"
                >
                  <img 
                    src="https://justmuslim.org/wp-content/uploads/2025/03/logo-2.png" 
                    alt="Just Muslim" 
                    className="h-12 object-contain" 
                    referrerPolicy="no-referrer" 
                  />
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettingsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowSettingsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Settings
                </h3>
                <button onClick={() => setShowSettingsModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
                    <Type className="w-4 h-4" />
                    Font Size
                  </h4>
                  <div className="flex items-center gap-4 mb-6">
                    <span className="text-sm text-gray-500 dark:text-gray-400">A</span>
                    <input 
                      type="range" 
                      min="14" 
                      max="32" 
                      step="1"
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value))}
                      className="flex-1 accent-emerald-500"
                    />
                    <span className="text-xl text-gray-500 dark:text-gray-400">A</span>
                  </div>
                  
                  <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium mb-2">Preview</p>
                    <p className="text-gray-800 dark:text-gray-200 leading-relaxed" style={{ fontSize: `${fontSize}px` }}>
                      In the name of Allah, the Entirely Merciful, the Especially Merciful.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Modal */}
      <AnimatePresence>
        {showCategoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowCategoryModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Select Category</h3>
                <button onClick={() => setShowCategoryModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6">
                <div className="space-y-2 max-h-60 overflow-y-auto mb-6">
                  {categories.map(category => (
                    <button
                      key={category.id}
                      onClick={() => handleAssignCategory(category.id)}
                      className="w-full text-left px-4 py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-200 transition-colors flex items-center gap-3"
                    >
                      <Folder className="w-5 h-5 text-emerald-500" />
                      {category.name}
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">Create New Category</h4>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={e => setNewCategoryName(e.target.value)}
                      placeholder="Category name..."
                      className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleCreateCategory();
                      }}
                    />
                    <button
                      onClick={handleCreateCategory}
                      disabled={!newCategoryName.trim()}
                      className="bg-emerald-600 text-white p-2 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
