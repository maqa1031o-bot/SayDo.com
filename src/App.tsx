/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  PenLine, 
  Library, 
  Settings, 
  ChevronRight, 
  Github, 
  Twitter,
  BookOpen,
  History,
  Info,
  Menu,
  X,
  Moon,
  Sun
} from 'lucide-react';

import { StoryOptions, generateStory, generateStoryIdeas } from './services/gemini';

// Types
type View = 'landing' | 'generator' | 'story' | 'history';

interface SavedStory {
  id: string;
  title: string;
  content: string;
  genre: string;
  date: string;
  options: StoryOptions;
}

export default function App() {
  const [view, setView] = useState<View>('landing');
  const [options, setOptions] = useState<StoryOptions>({
    idea: '',
    genre: 'Drama',
    length: 'Medium',
    style: 'Emotional'
  });
  const [currentStory, setCurrentStory] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedStories, setSavedStories] = useState<SavedStory[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Load saved stories
  useEffect(() => {
    const saved = localStorage.getItem('saydo_stories');
    if (saved) {
      setSavedStories(JSON.parse(saved));
    }
  }, []);

  // Save stories to localStorage
  const saveStory = (content: string) => {
    const newStory: SavedStory = {
      id: Date.now().toString(),
      title: options.idea.slice(0, 30) + (options.idea.length > 30 ? '...' : ''),
      content,
      genre: options.genre,
      date: new Date().toLocaleDateString(),
      options: { ...options }
    };
    const updated = [newStory, ...savedStories];
    setSavedStories(updated);
    localStorage.setItem('saydo_stories', JSON.stringify(updated));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setView('story');
    setCurrentStory(null);
    try {
      const story = await generateStory(options);
      setCurrentStory(story || "SayDo couldn't find the words. Try another spark.");
    } catch (error) {
      setCurrentStory("The ink has run dry. Please try again later.");
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteStory = (id: string) => {
    const updated = savedStories.filter(s => s.id !== id);
    setSavedStories(updated);
    localStorage.setItem('saydo_stories', JSON.stringify(updated));
  };

  const [isDarkMode, setIsDarkMode] = useState(true);

  // Toggle theme
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('light-mode');
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0a0a0c] text-[#e5e7eb]' : 'bg-[#fafafa] text-black'} flex flex-col font-sans transition-colors duration-500`}>
      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-50 ${isDarkMode ? 'glass border-white/5' : 'bg-white/80 backdrop-blur-xl border-gray-100'} border-b px-6 py-4`}>
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => setView('landing')}
          >
            <div className="w-8 h-8 rounded-full bg-[#c2a87e] flex items-center justify-center accent-glow group-hover:scale-110 transition-transform">
              <span className="text-[#0a0a0c] font-black text-[10px]">SD</span>
            </div>
            <h1 className={`text-xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-black'}`}>SayDo</h1>
          </div>

          <div className={`hidden md:flex items-center gap-8 text-sm font-medium ${isDarkMode ? 'text-white/60' : 'text-black/40'}`}>
            <button onClick={() => setView('landing')} className={`hover:text-current transition-colors ${view === 'landing' ? (isDarkMode ? 'text-white' : 'text-black') : ''}`}>Design</button>
            <button onClick={() => setView('generator')} className={`hover:text-current transition-colors ${view === 'generator' ? (isDarkMode ? 'text-white' : 'text-black') : ''}`}>Create</button>
            <button onClick={() => setView('history')} className={`hover:text-current transition-colors ${view === 'history' ? (isDarkMode ? 'text-white' : 'text-black') : ''}`}>Library</button>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'} transition-colors`}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={() => setView('generator')}
              className={`px-4 py-2 ${isDarkMode ? 'bg-white text-black' : 'bg-black text-white'} text-xs font-bold rounded-full hover:opacity-90 transition-all active:scale-95 flex items-center gap-2`}
            >
              Start Writing
              <ChevronRight size={14} />
            </button>
            <button className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow pt-24 pb-12 px-6 overflow-x-hidden">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <LandingView isDarkMode={isDarkMode} onStart={() => setView('generator')} />
          )}
          {view === 'generator' && (
            <GeneratorView 
              isDarkMode={isDarkMode}
              options={options} 
              setOptions={setOptions} 
              onGenerate={handleGenerate} 
            />
          )}
          {view === 'story' && (
            <StoryDetailView 
              isDarkMode={isDarkMode}
              story={currentStory} 
              isGenerating={isGenerating} 
              options={options}
              onSave={saveStory}
              onBack={() => setView('generator')}
              onRegenerate={handleGenerate}
            />
          )}
          {view === 'history' && (
            <HistoryView 
              isDarkMode={isDarkMode}
              stories={savedStories} 
              onSelect={(s) => {
                setCurrentStory(s.content);
                setOptions(s.options);
                setView('story');
              }}
              onDelete={deleteStory}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className={`py-8 px-6 border-t ${isDarkMode ? 'border-white/5 opacity-40' : 'border-black/5 opacity-60'} text-xs`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 SayDo AI Storyteller. Built for creators.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-current transition-colors flex items-center gap-2"><Twitter size={14} /> Twitter</a>
            <a href="#" className="hover:text-current transition-colors flex items-center gap-2"><Github size={14} /> GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Sub-components
function LandingView({ onStart, isDarkMode }: { onStart: () => void; isDarkMode: boolean }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-4xl mx-auto py-20 text-center"
    >
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-black/5 border-black/10'} border text-[10px] font-bold uppercase tracking-widest text-[#c2a87e] mb-8`}>
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c2a87e] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#c2a87e]"></span>
        </span>
        Empowered by Gemini 3 Flash
      </div>
      
      <h1 className="text-5xl md:text-8xl serif italic font-bold mb-8 leading-[0.9] tracking-tighter">
        Turn Your Ideas Into <br />
        <span className="text-gradient">Powerful Stories.</span>
      </h1>
      
      <p className={`text-xl md:text-2xl ${isDarkMode ? 'text-gray-400' : 'text-black/50'} mb-12 max-w-2xl mx-auto leading-relaxed font-light`}>
        SayDo writes like a human, thinks like a storyteller. Deeply creative stories that resonate with emotion and tension.
      </p>
      
      <div className="flex flex-col md:flex-row items-center justify-center gap-6">
        <button 
          onClick={onStart}
          className="px-8 py-4 bg-[#c2a87e] text-[#0a0a0c] rounded-full text-lg font-bold accent-glow hover:scale-105 active:scale-95 transition-all w-full md:w-auto"
        >
          Start Writing Now
        </button>
        <button className={`flex items-center gap-2 border-b border-[#c2a87e] pb-1 text-xs uppercase tracking-widest font-semibold ${isDarkMode ? 'text-[#c2a87e]' : 'text-[#8b734b]'} transition-colors`}>
          View Example Stories <ChevronRight size={14} />
        </button>
      </div>

      <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <PenLine />, title: "Human Soul", desc: "No robotic summaries. SayDo understands subtext, emotion, and the human condition." },
          { icon: <BookOpen />, title: "Any Universe", desc: "From dark horror to whimsical sci-fi, the limits are only your imagination." },
          { icon: <Sparkles />, title: "Instant Magic", desc: "Craft entire worlds in seconds with a storyteller that never has writer's block." }
        ].map((feat, i) => (
          <div key={i} className={`${isDarkMode ? 'glass hover:bg-white/10' : 'bg-white border border-gray-100 shadow-sm hover:shadow-md hover:bg-gray-50'} p-8 rounded-3xl text-left transition-all group`}>
            <div className={`w-12 h-12 rounded-2xl ${isDarkMode ? 'bg-white/5' : 'bg-gray-100'} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              {feat.icon}
            </div>
            <h3 className="text-xl font-bold mb-3">{feat.title}</h3>
            <p className={`${isDarkMode ? 'text-white/40' : 'text-black/40'} leading-relaxed text-sm`}>{feat.desc}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function GeneratorView({ options, setOptions, onGenerate, isDarkMode }: { 
  options: StoryOptions; 
  setOptions: (o: StoryOptions) => void;
  onGenerate: () => void;
  isDarkMode: boolean;
}) {
  const [ideas, setIdeas] = useState<string[]>([]);
  const [isLoadingIdeas, setIsLoadingIdeas] = useState(false);

  const fetchIdeas = async () => {
    setIsLoadingIdeas(true);
    const result = await generateStoryIdeas();
    setIdeas(result);
    setIsLoadingIdeas(false);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-4xl mx-auto"
    >
      <div className="mb-12">
        <h2 className="serif text-4xl mb-2 italic">Create Resonance</h2>
        <p className={isDarkMode ? 'text-gray-400' : 'text-black/40'}>SayDo writes like a human, thinks like a storyteller. Enter a spark, and let the ghost in the machine weave your tale.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <div className="space-y-3">
            <label className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-gray-500' : 'text-black/30'}`}>The Seed</label>
            <textarea 
              value={options.idea}
              onChange={(e) => setOptions({ ...options, idea: e.target.value })}
              placeholder="A clockmaker in a city where time has physically slowed down..."
              className={`w-full h-48 ${isDarkMode ? 'bg-black/40 border-white/10 focus:border-[#c2a87e]' : 'bg-white border-gray-200 focus:border-[#c2a87e] text-black'} border rounded-3xl p-6 focus:outline-none transition-colors resize-none text-lg placeholder:text-gray-600`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <label className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-gray-500' : 'text-black/30'}`}>Genre</label>
              <select 
                value={options.genre}
                onChange={(e) => setOptions({ ...options, genre: e.target.value })}
                className={`w-full ${isDarkMode ? 'bg-black/40 border-white/10 text-gray-300' : 'bg-white border-gray-200 text-black'} border rounded-2xl p-4 focus:outline-none appearance-none cursor-pointer`}
              >
                {['Drama', 'Horror', 'Romance', 'Sci-Fi', 'Comedy', 'Mystery', 'Fantasy'].map(g => (
                   <option key={g} value={g} className="bg-[#0a0a0c] text-white">{g}</option>
                ))}
              </select>
            </div>
            <div className="space-y-3">
              <label className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-gray-500' : 'text-black/30'}`}>Narrative Length</label>
              <div className="flex gap-2">
                {['Short', 'Medium', 'Long'].map(l => (
                  <button 
                    key={l}
                    onClick={() => setOptions({ ...options, length: l as any })}
                    className={`flex-1 py-3 rounded-xl text-xs transition-all ${options.length === l ? 'bg-[#c2a87e] text-[#0a0a0c] font-bold shadow-lg' : (isDarkMode ? 'bg-white/5 border border-white/10 hover:bg-[#c2a87e] hover:text-[#0a0a0c]' : 'bg-gray-100 border border-transparent hover:bg-gray-200')}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <label className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-gray-500' : 'text-black/30'}`}>Style</label>
              <select 
                value={options.style}
                onChange={(e) => setOptions({ ...options, style: e.target.value })}
                className={`w-full ${isDarkMode ? 'bg-black/40 border-white/10 text-gray-300' : 'bg-white border-gray-200 text-black'} border rounded-2xl p-4 focus:outline-none appearance-none cursor-pointer`}
              >
                {['Emotional', 'Dark', 'Funny', 'Cinematic', 'Philosophical', 'Minimalist'].map(s => (
                  <option key={s} value={s} className="bg-[#0a0a0c] text-white">{s}</option>
                ))}
              </select>
            </div>
          </div>

          <button 
            disabled={!options.idea.trim()}
            onClick={onGenerate}
            className={`w-full py-6 bg-white text-black font-black text-xl rounded-2xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-200 transition-all flex items-center justify-center gap-3`}
          >
            Generate Story
            <PenLine size={24} />
          </button>
        </div>

        <div className="space-y-6">
          <div className={`${isDarkMode ? 'glass' : 'bg-white border border-gray-200 shadow-sm'} p-8 rounded-3xl space-y-6 accent-glow`}>
            <div className="flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2"><Sparkles size={16} className="text-[#c2a87e]" /> Need a Spark?</h3>
              <button 
                onClick={fetchIdeas}
                className="text-[10px] font-bold uppercase tracking-widest text-[#c2a87e] hover:underline"
              >
                Refresh
              </button>
            </div>
            
            <div className="space-y-4">
              {isLoadingIdeas ? (
                <div className="space-y-4 py-8">
                  {[1, 2, 3].map(i => <div key={i} className={`h-4 ${isDarkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-full animate-pulse`} />)}
                </div>
              ) : ideas.length > 0 ? (
                ideas.map((idea, i) => (
                  <button 
                    key={i} 
                    onClick={() => setOptions({ ...options, idea })}
                    className={`text-left text-sm ${isDarkMode ? 'text-gray-400 hover:text-[#c2a87e]' : 'text-black/40 hover:text-[#c2a87e]'} transition-colors block border-b ${isDarkMode ? 'border-white/5' : 'border-black/5'} pb-2 last:border-0`}
                  >
                    {idea}
                  </button>
                ))
              ) : (
                <div className="py-8 text-center space-y-4">
                  <p className={`text-xs ${isDarkMode ? 'text-white/20' : 'text-black/20'} italic text-center`}>Inspiration is waiting...</p>
                  <button 
                    onClick={fetchIdeas} 
                    className={`px-4 py-2 rounded-full border ${isDarkMode ? 'border-white/10 hover:bg-white/5' : 'border-black/10 hover:bg-black/5'} text-xs transition-colors`}
                  >
                    Load Idea Generator
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className={`${isDarkMode ? 'glass border-sepia' : 'bg-white border border-gray-200 shadow-sm'} p-8 rounded-3xl`}>
            <h3 className="font-bold flex items-center gap-2 mb-4"><Info size={16} className="text-[#c2a87e]" /> Writing Tips</h3>
            <ul className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-black/40'} space-y-3 leading-relaxed`}>
              <li>• Be specific with character emotions.</li>
              <li>• Mention at least one setting detail.</li>
              <li>• Think about the 'conflict' at the heart of the spark.</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StoryDetailView({ 
  story, 
  isGenerating, 
  options,
  onSave, 
  onBack,
  onRegenerate,
  isDarkMode
}: { 
  story: string | null; 
  isGenerating: boolean; 
  options: StoryOptions;
  onSave: (s: string) => void;
  onBack: () => void;
  onRegenerate: () => void;
  isDarkMode: boolean;
}) {
  const [hasSaved, setHasSaved] = useState(false);

  const handleCopy = () => {
    if (story) {
      navigator.clipboard.writeText(story);
    }
  };

  const handleDownload = () => {
    if (!story) return;
    const element = document.createElement("a");
    const file = new Blob([story], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "saydo-story.txt";
    document.body.appendChild(element);
    element.click();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="max-w-3xl mx-auto"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
        <button onClick={onBack} className={`text-sm font-medium ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-black/40 hover:text-black'} transition-colors flex items-center gap-2 uppercase tracking-widest text-[10px]`}>
          ← Back to Generator
        </button>
        <div className="flex gap-4">
          <button onClick={handleCopy} className={`${isDarkMode ? 'glass hover:bg-white/10' : 'bg-white border border-gray-200 hover:bg-gray-50'} px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95`}>Copy Content</button>
          <button onClick={handleDownload} className={`${isDarkMode ? 'glass hover:bg-white/10' : 'bg-white border border-gray-200 hover:bg-gray-50'} px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95`}>Download PDF</button>
          {!hasSaved && story && !isGenerating && (
            <button 
              onClick={() => { onSave(story); setHasSaved(true); }}
              className={`px-5 py-2 ${isDarkMode ? 'bg-[#c2a87e] text-[#0a0a0c]' : 'bg-black text-white hover:bg-neutral-800'} font-bold rounded-full text-[10px] uppercase tracking-wider transition-all active:scale-95`}
            >
              Save to Library
            </button>
          )}
        </div>
      </div>

      <div className={`${isDarkMode ? 'glass border-sepia' : 'bg-white border border-gray-100 shadow-xl'} p-12 rounded-[40px] relative overflow-hidden min-h-[600px]`}>
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[300px] bg-[#c2a87e] opacity-[0.03] blur-[100px] pointer-events-none" />

        <div className="flex justify-between items-start mb-8 relative z-10">
          <div className="flex flex-col">
            <span className="text-[#c2a87e] text-[10px] font-bold uppercase tracking-[0.3em] mb-1">Current Composition</span>
            <h3 className="serif text-2xl italic text-white">{options.idea ? options.idea.slice(0, 30) + '...' : 'New Story'}</h3>
          </div>
        </div>

        {isGenerating ? (
          <div className="flex flex-col items-center justify-center h-full space-y-8 absolute inset-0">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-t-2 border-[#c2a87e] animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles size={32} className="text-[#c2a87e] animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="serif text-xl font-bold">SayDo is composing...</h3>
              <p className={isDarkMode ? 'text-gray-500 italic text-sm' : 'text-black/40 italic text-sm'}>"Enter a spark, and let the ghost weave your tale."</p>
            </div>
            <div className={`w-48 h-1 ${isDarkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-full overflow-hidden`}>
               <motion.div 
                className="h-full bg-[#c2a87e]"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 15, ease: "linear" }}
               />
            </div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`serif ${isDarkMode ? 'text-gray-200' : 'text-black/80'} max-w-none leading-relaxed text-xl opacity-90 pb-24`}
          >
            {story?.split('\n\n').map((para, i) => (
              <p key={i} className="mb-8 last:mb-0 first-letter:text-5xl first-letter:font-bold first-letter:mr-3 first-letter:float-left first-letter:text-[#c2a87e] first-letter:leading-none">
                {para}
              </p>
            ))}
          </motion.div>
        )}
        
        {!isGenerating && <div className="absolute bottom-0 left-0 right-0 h-24 story-gradient pointer-events-none" />}
      </div>

      {!isGenerating && story && (
        <div className="mt-8 flex gap-4 justify-center">
          <button 
            onClick={onRegenerate}
            className={`text-xs text-gray-400 hover:text-white flex items-center gap-2 transition-colors`}
          >
            <History size={14} />
            Regenerate
          </button>
          <button 
            className={`text-xs text-gray-400 hover:text-white flex items-center gap-2 transition-colors`}
          >
            <PenLine size={14} />
            Refine Prose
          </button>
        </div>
      )}
    </motion.div>
  );
}

function HistoryView({ 
  stories, 
  onSelect, 
  onDelete,
  isDarkMode
}: { 
  stories: SavedStory[]; 
  onSelect: (s: SavedStory) => void;
  onDelete: (id: string) => void;
  isDarkMode: boolean;
}) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-6xl mx-auto"
    >
      <div className="flex justify-between items-end mb-12">
        <div>
          <h2 className="text-4xl font-bold mb-2">Library</h2>
          <p className={isDarkMode ? 'text-white/40' : 'text-black/40'}>Your collection of tales crafted by SayDo.</p>
        </div>
        <div className="text-right">
          <span className={`text-5xl font-black ${isDarkMode ? 'text-white/5' : 'text-black/5'} leading-none`}>{stories.length.toString().padStart(2, '0')}</span>
          <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-white/20' : 'text-black/20'}`}>Stories</p>
        </div>
      </div>

      {stories.length === 0 ? (
        <div className={`text-center py-32 ${isDarkMode ? 'glass border-white/10' : 'bg-white border-black/10'} rounded-[40px] border-dashed border`}>
          <Library size={48} className={`mx-auto mb-6 ${isDarkMode ? 'text-white/10' : 'text-black/10'}`} />
          <h3 className="text-2xl font-bold mb-2">Empty Shelves</h3>
          <p className={`${isDarkMode ? 'text-white/40' : 'text-black/40'} mb-8`}>You haven't saved any stories yet.</p>
          <button 
            onClick={() => window.location.reload()} 
            className={`px-6 py-3 ${isDarkMode ? 'bg-white text-black' : 'bg-black text-white'} font-bold rounded-full hover:opacity-80 transition-all`}
          >
            Go Write Something
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories.map((story) => (
            <div 
              key={story.id} 
              className={`${isDarkMode ? 'glass hover:border-white/20' : 'bg-white border border-gray-200 shadow-sm hover:shadow-md'} p-8 rounded-3xl transition-all group flex flex-col h-[300px]`}
            >
              <div className="flex justify-between items-start mb-4">
                <span className={`px-3 py-1 ${isDarkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-full text-[10px] font-black uppercase tracking-widest text-[#c2a87e]`}>
                  {story.genre}
                </span>
                <span className={`text-[10px] ${isDarkMode ? 'text-white/20' : 'text-black/20'}`}>{story.date}</span>
              </div>
              <h3 className="serif text-xl font-bold mb-4 line-clamp-2 leading-tight group-hover:text-[#c2a87e] transition-colors italic">{story.title}</h3>
              <p className={`serif ${isDarkMode ? 'text-gray-400' : 'text-black/30'} text-sm line-clamp-4 leading-relaxed mb-6 flex-grow italic`}>
                {story.content.slice(0, 150)}...
              </p>
              <div className="flex gap-2">
                <button 
                  onClick={() => onSelect(story)}
                  className={`flex-grow py-3 ${isDarkMode ? 'bg-[#c2a87e] text-[#0a0a0c]' : 'bg-black text-white hover:bg-neutral-800'} rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all`}
                >
                  Read Story
                </button>
                <button 
                  onClick={() => onDelete(story.id)}
                  className={`w-12 h-12 ${isDarkMode ? 'glass hover:bg-red-500/10 hover:border-red-500/20 text-white/40' : 'bg-white border border-gray-200 hover:bg-red-50 shadow-sm text-black/40'} rounded-xl flex items-center justify-center transition-all hover:text-red-500`}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
