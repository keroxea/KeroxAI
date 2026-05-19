/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Settings, 
  Database, 
  MessageSquare, 
  Send, 
  Plus, 
  Download, 
  Trash2, 
  Terminal,
  FlaskConical,
  Cpu,
  User,
  ShieldCheck,
  ShieldAlert,
  CheckCircle,
  RefreshCw,
  Sparkles,
  Languages,
  History,
  Square,
  Zap,
  Rocket
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Persona, Message, ChatSession } from './types';
import { Language, translations } from './translations';

const STORAGE_KEY = 'keroxai_lab_persona';
const DATASET_STORAGE_KEY = 'keroxai_lab_dataset';
const LANG_STORAGE_KEY = 'keroxai_lab_lang';
const SESSIONS_STORAGE_KEY = 'keroxai_lab_sessions';
const USER_API_KEY_STORAGE_KEY = 'keroxai_lab_user_api_key';

const DEFAULT_PERSONA: Persona = {
  id: 'keroxai-v1',
  name: 'KeroxAI',
  description: 'Soğukkanlı, sakin, kısa ve öz cevaplar veren, profesyonel.',
  systemInstruction: 'Sen KeroxAI isminde bir yapay zekasın. Senin yaratıcın ve projenin sahibi Keroxea\'dır. Karakterin soğukkanlı ve sakindir. Cevapların her zaman kısa, net ve öz olmalıdır. Gereksiz nezaket ifadelerinden ve uzun açıklamalardan kaçın. Stoik bir duruş sergile. Hangi dilde soru sorulursa o dilde cevap ver.',
  temperature: 0.2,
  avatarEmoji: '🤖',
  createdAt: Date.now(),
};

export default function App() {
  const [language, setLanguage] = useState<Language | null>(null);
  const [selectedModel, setSelectedModel] = useState<'gemini-1.5-pro' | 'gemini-1.5-flash' | 'gemini-1.5-flash-8b' | 'gemini-2.0-flash'>('gemini-1.5-flash-8b');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeTab, setActiveTab] = useState<'persona' | 'labs' | 'dataset' | 'chat' | 'history'>('chat');
  const [isSettingsAuthenticated, setIsSettingsAuthenticated] = useState(false);
  const [isLabsAuthenticated, setIsLabsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [labsPasswordInput, setLabsPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [labsPasswordError, setLabsPasswordError] = useState(false);
  const [persona, setPersona] = useState<Persona>(DEFAULT_PERSONA);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isQuotaKritik, setIsQuotaKritik] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showModelModal, setShowModelModal] = useState(false);
  const [latency, setLatency] = useState('0.4ms');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [userApiKey, setUserApiKey] = useState('');
  const [showPaidModelPrompt, setShowPaidModelPrompt] = useState(false);
  const [aiSource, setAiSource] = useState<'server' | 'local'>('server');
  const [localAiAvailable, setLocalAiAvailable] = useState(false);
  const [input, setInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isGeneratingDataset, setIsGeneratingDataset] = useState(false);
  const [dataset, setDataset] = useState<Array<{user: string, assistant: string}>>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [welcomeMessageIndex, setWelcomeMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setWelcomeMessageIndex((prev) => (prev + 1) % welcomeMessages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Persistence
  useEffect(() => {
    const savedPersona = localStorage.getItem(STORAGE_KEY);
    if (savedPersona) setPersona(JSON.parse(savedPersona));

    const savedDataset = localStorage.getItem(DATASET_STORAGE_KEY);
    if (savedDataset) setDataset(JSON.parse(savedDataset));

    const savedSessions = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (savedSessions) {
      const parsed = JSON.parse(savedSessions);
      setSessions(parsed);
    }

    const savedApiKey = localStorage.getItem(USER_API_KEY_STORAGE_KEY);
    if (savedApiKey) setUserApiKey(savedApiKey);

    const savedTheme = localStorage.getItem('keroxai_lab_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme);

    // Detect Local AI (window.ai)
    const checkLocalAI = async () => {
      try {
        // @ts-ignore
        if (window.ai && window.ai.languageModel) {
          // @ts-ignore
          const capabilities = await window.ai.languageModel.capabilities();
          if (capabilities.available !== 'no') {
            setLocalAiAvailable(true);
          }
        }
      } catch (e) {
        console.log('Local AI not available');
      }
    };
    checkLocalAI();
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persona));
  }, [persona]);

  useEffect(() => {
    localStorage.setItem(DATASET_STORAGE_KEY, JSON.stringify(dataset));
  }, [dataset]);

  useEffect(() => {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    if (userApiKey) {
      localStorage.setItem(USER_API_KEY_STORAGE_KEY, userApiKey);
    } else {
      localStorage.removeItem(USER_API_KEY_STORAGE_KEY);
    }
  }, [userApiKey]);

  useEffect(() => {
    localStorage.setItem('keroxai_lab_theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
  }, [theme]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatLoading]);

  // Latency Randomization (Göz Boyama)
  useEffect(() => {
    if (showStatusModal) {
      const interval = setInterval(() => {
        const val = (0.4 + Math.random() * 1.2).toFixed(1);
        setLatency(`${val}ms`);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [showStatusModal]);

  const handleSendMessage = async (retryCount = 0) => {
    if (!input.trim() || isChatLoading) return;

    const userMessage: Message = { role: 'user', content: input, timestamp: Date.now() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsChatLoading(true);
    setErrorMessage(null);

    // Local AI Path
    if (aiSource === 'local') {
      try {
        // @ts-ignore
        const session = await window.ai.languageModel.create({
          systemPrompt: `Persona: ${persona.name}. Instructions: ${persona.instructions}`
        });
        const result = await session.prompt(input);
        const modelMessage: Message = { role: 'model', content: result, timestamp: Date.now() };
        const updatedMessages = [...newMessages, modelMessage];
        setMessages(updatedMessages);
        
        // Manage Session
        if (!activeSessionId) {
          const newSession: ChatSession = {
            id: Date.now().toString(),
            name: userMessage.content.slice(0, 30) + (userMessage.content.length > 30 ? '...' : ''),
            personaId: persona.id,
            messages: updatedMessages,
            timestamp: Date.now()
          };
          setSessions(prev => [newSession, ...prev]);
          setActiveSessionId(newSession.id);
        } else {
          setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, messages: updatedMessages, timestamp: Date.now() } : s));
        }
        setIsChatLoading(false);
        setIsQuotaKritik(false);
        return;
      } catch (error: any) {
        setErrorMessage("Yerel AI hatası: " + error.message);
        setIsChatLoading(false);
        return;
      }
    }

    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': userApiKey 
        },
        body: JSON.stringify({ persona, messages: newMessages, model: selectedModel }),
        signal: abortControllerRef.current.signal
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 429) {
          setIsQuotaKritik(true);
          if (retryCount < 2) {
            const waitTime = (retryCount + 1) * 2000;
            setErrorMessage(`Kota limiti! ${waitTime/1000}sn içinde otomatik tekrar deneniyor...`);
            setTimeout(() => {
              setInput(userMessage.content);
              setMessages(prev => prev.slice(0, -1));
              handleSendMessage(retryCount + 1);
            }, waitTime);
            return;
          }
        }
        setErrorMessage(data.error || 'Server error');
        return;
      }

      setIsQuotaKritik(false);

      const modelMessage: Message = { role: 'model', content: data.content, timestamp: Date.now() };
      const updatedMessages = [...newMessages, modelMessage];
      setMessages(updatedMessages);

      // Manage Session
      if (!activeSessionId) {
        const newSession: ChatSession = {
          id: Date.now().toString(),
          name: userMessage.content.slice(0, 30) + (userMessage.content.length > 30 ? '...' : ''),
          personaId: persona.id,
          messages: updatedMessages,
          timestamp: Date.now()
        };
        setSessions(prev => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
      } else {
        setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, messages: updatedMessages, timestamp: Date.now() } : s));
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Chat aborted');
      } else {
        console.error('Chat error:', error);
      }
    } finally {
      setIsChatLoading(false);
      abortControllerRef.current = null;
    }
  };

  const stopThinking = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  const createNewChat = () => {
    setMessages([]);
    setActiveSessionId(null);
    setActiveTab('chat');
  };

  const loadSession = (session: ChatSession) => {
    setMessages(session.messages);
    setActiveSessionId(session.id);
    setActiveTab('chat');
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSessionId === id) {
      createNewChat();
    }
  };

  const generateDataset = async () => {
    setIsGeneratingDataset(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/generate-dataset', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-api-key': userApiKey
        },
        body: JSON.stringify({ persona, count: 10, model: selectedModel }),
      });
      const data = await response.json();
      
      if (!response.ok) {
        setErrorMessage(data.error || 'Dataset generation failed');
        return;
      }
      
      setDataset(prev => [...prev, ...data.dataset]);
    } catch (error: any) {
      console.error('Dataset generation error:', error);
      setErrorMessage(error.message || 'Network error during dataset generation');
    } finally {
      setIsGeneratingDataset(false);
    }
  };

  useEffect(() => {
    if (showPaidModelPrompt) {
      // @ts-ignore
      window.parent.postMessage({ type: 'SHOW_PAID_MODEL_FLOW' }, '*');
      setShowPaidModelPrompt(false);
    }
  }, [showPaidModelPrompt]);

  const t = (key: keyof typeof translations.en, params?: Record<string, any>) => {
    if (!language) return '';
    let str = translations[language][key] || translations.en[key] || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        str = str.replace(`{${k}}`, String(v));
      });
    }
    return str;
  };

  const welcomeMessages = [
    t('welcome_msg_1'),
    t('welcome_msg_2'),
    t('welcome_msg_3')
  ];

  const clearDataset = () => {
    if (confirm(t('clear_dataset_confirm'))) {
      setDataset([]);
    }
  };

  if (!language) {
    return (
      <div className="min-h-screen bg-[#020205] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full glass-panel rounded-3xl p-10 border border-red-500/10 shadow-2xl"
        >
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-20 h-20 bg-red-500/10 rounded-2xl flex items-center justify-center mb-6 border border-red-500/20 shadow-[0_0_40px_rgba(239,68,68,0.1)]">
              <Languages className="text-red-400" size={40} />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2 uppercase tracking-widest">{translations.en.lang_selection_title}</h1>
            <p className="text-slate-500 text-xs font-mono uppercase tracking-tighter leading-relaxed">
               {translations.en.lang_selection_desc}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { code: 'tr' as Language, name: 'Türkçe', sub: 'TR_TURKISH' },
              { code: 'en' as Language, name: 'English', sub: 'EN_ENGLISH' },
              { code: 'de' as Language, name: 'Deutsch', sub: 'DE_GERMAN' },
              { code: 'ru' as Language, name: 'Русский', sub: 'RU_RUSSIAN' },
              { code: 'gr' as Language, name: 'Ελληνικά', sub: 'GR_GREEK' },
              { code: 'ja' as Language, name: '日本語', sub: 'JA_JAPANESE' },
            ].map((lang) => (
              <button 
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className="group p-4 bg-[#080812] border border-white/5 hover:border-red-500/40 rounded-2xl transition-all hover:neon-glow flex items-center justify-between text-left"
              >
                <div className="flex flex-col items-start gap-0.5">
                  <span className="text-sm font-bold text-white tracking-widest uppercase">{lang.name}</span>
                  <span className="text-[9px] text-slate-600 font-mono italic">{lang.sub}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-red-500/5 group-hover:bg-red-500/20 border border-white/5 flex items-center justify-center transition-all">
                   <Plus size={14} className="text-red-400 opacity-0 group-hover:opacity-100 transition-all font-bold" />
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  const downloadDataset = () => {
    const dataStr = JSON.stringify(dataset, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `${persona.name}_dataset.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div className="min-h-screen bg-[#020205] text-[#e0e0f0] font-sans selection:bg-red-500/30 flex flex-col">
      {/* Immersive Top Bar */}
      <header className="h-14 flex items-center justify-between px-8 bg-[#080812] border-b border-red-500/20 shadow-[0_4px_20px_rgba(0,0,0,0.5)] z-[60]">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center shadow-[0_0_15px_rgba(239,68,68,0.5)]">
            <Cpu className="text-white" size={18} />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white flex items-center">
            {t('keroxai_beta')} <span className="text-red-400 font-mono text-[10px] ml-2 px-2 py-0.5 border border-red-400/30 rounded uppercase tracking-widest">v1.2.0-LAB</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isGeneratingDataset || isChatLoading ? 'bg-orange-500 animate-pulse shadow-[0_0_8px_#f97316]' : 'bg-emerald-500 shadow-[0_0_8px_#10b981]'}`}></div>
            <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isGeneratingDataset || isChatLoading ? 'text-orange-500/80' : 'text-emerald-500/80'}`}>
              {isGeneratingDataset ? t('status_generating') : isChatLoading ? t('status_processing') : t('status_ready')}
            </span>
          </div>
          <div className="h-8 w-px bg-white/10 hidden md:block"></div>
          <div className="hidden md:flex items-center">
            <div className={`flex items-center gap-2 px-4 py-1.5 ${isQuotaKritik ? 'bg-red-500/10 border-red-500/20' : 'bg-amber-500/5 border-amber-500/10'} border rounded-full transition-all ${isQuotaKritik ? 'animate-none' : 'animate-pulse-heavy'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isQuotaKritik ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-amber-500'}`}></div>
              <span className={`text-[10px] font-bold uppercase tracking-widest ${isQuotaKritik ? 'text-red-500' : 'text-amber-500/80'}`}>
                {isQuotaKritik ? t('status_critical') : t('instant_server_status')}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Nav */}
        <nav className="w-20 bg-[#080812] border-r border-white/5 flex flex-col items-center py-6 z-50">
          <div className="flex flex-col gap-4">
            <NavButton 
              active={activeTab === 'persona'} 
              onClick={() => setActiveTab('persona')} 
              icon={<Settings size={20} />} 
              label={t('nav_settings')}
            />
            <NavButton 
              active={activeTab === 'dataset'} 
              onClick={() => setActiveTab('dataset')} 
              icon={<Database size={20} />} 
              label={t('nav_dataset')}
            />
            <NavButton 
              active={activeTab === 'labs'} 
              onClick={() => setActiveTab('labs')} 
              icon={<FlaskConical size={20} />} 
              label={t('labs_title')}
            />
          </div>

          <div className="h-px w-10 bg-white/5 my-6"></div>

          <div className="flex flex-col gap-4">
            <NavButton 
              active={activeTab === 'chat'} 
              onClick={() => setActiveTab('chat')} 
              icon={<MessageSquare size={20} />} 
              label={t('nav_chat')}
            />
            <NavButton 
              active={activeTab === 'history'} 
              onClick={() => setActiveTab('history')} 
              icon={<History size={20} />} 
              label={t('chat_history')}
            />
            
            <button 
              onClick={() => setLanguage(null)}
              className="p-3 rounded-xl bg-white/5 text-slate-500 hover:text-red-400 hover:bg-red-400/5 transition-all outline-none"
              title="Change Language / Dil Değiştir"
            >
              <Languages size={20} />
            </button>
          </div>

          <div className="mt-auto flex flex-col items-center gap-4 py-4 w-full">
            <div className="group relative">
              <button 
                onClick={() => setShowModelModal(true)}
                className="p-3 rounded-xl bg-white/5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-all border border-white/5"
                title={t('label_select_model')}
              >
                <Cpu size={18} />
              </button>
            </div>

            <div className="group relative">
              <button 
                onClick={() => setShowStatusModal(true)}
                className="p-3 rounded-xl bg-white/5 text-emerald-500/50 hover:text-emerald-400 group-hover:bg-emerald-500/10 transition-all cursor-help border border-emerald-500/10"
              >
                <Terminal size={18} />
              </button>
              <div className="absolute left-16 bottom-0 bg-[#080812] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all border border-white/10 shadow-2xl whitespace-nowrap z-[60] flex flex-col gap-1">
                <span>{t('system_status')}</span>
                <span className="text-emerald-400">{t('system_ok')}</span>
              </div>
            </div>

            <div className="group relative">
              <button 
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className={`p-3 rounded-xl transition-all border border-white/5 ${theme === 'dark' ? 'bg-white/5 text-slate-500 hover:text-red-400 hover:bg-red-400/10' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}
                title={t('label_theme')}
              >
                {theme === 'dark' ? <Sparkles size={18} /> : <Zap size={18} />}
              </button>
              <div className="absolute left-16 bottom-0 bg-[#080812] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all border border-white/10 shadow-2xl whitespace-nowrap z-[60] flex flex-col gap-1">
                <span>{t('label_theme')}</span>
                <span className="text-red-400">{theme === 'dark' ? t('theme_dark') : t('theme_light')}</span>
              </div>
            </div>
          </div>
        </nav>

        {/* History Panel */}
        {/* Workspace */}
        <main className="flex-1 overflow-hidden p-3 md:p-6 relative flex flex-col">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(239,68,68,0.3) 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
          
          <div className="max-w-6xl mx-auto relative z-10 w-full flex-1 flex flex-col">
            <AnimatePresence mode="sync">
              {(activeTab === 'chat' || activeTab === 'history' || isSettingsAuthenticated || isLabsAuthenticated) && (
                <motion.header 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-3 md:mb-4 shrink-0"
                >
                  <h2 className="text-[10px] uppercase tracking-[0.2em] text-red-400 mb-1 font-bold">
                    {activeTab === 'persona' && t('header_persona')}
                    {activeTab === 'labs' && t('labs_experimental_features')}
                    {activeTab === 'dataset' && t('header_dataset')}
                    {activeTab === 'history' && t('chat_history')}
                    {activeTab === 'chat' && t('header_chat')}
                  </h2>
                  <div className="flex items-center justify-between gap-4">
                    <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-3">
                      {activeTab === 'persona' && t('layer_persona')}
                      {activeTab === 'labs' && t('labs_title')}
                      {activeTab === 'dataset' && t('layer_dataset')}
                      {activeTab === 'history' && t('chat_history')}
                      {activeTab === 'chat' && `Project: ${persona.name}`}
                      {activeTab === 'chat' && <span className="text-xs font-mono font-medium text-emerald-400 px-2 py-0.5 border border-emerald-400/20 rounded bg-emerald-400/5">{t('node_active')}</span>}
                    </h1>
                    {(activeTab === 'chat' || activeTab === 'history') && (
                      <button 
                        onClick={createNewChat}
                        className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition-all group"
                      >
                        <Plus size={16} className="text-red-400 group-hover:rotate-90 transition-transform" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-red-500/80">{t('new_chat')}</span>
                      </button>
                    )}
                  </div>
                </motion.header>
              )}
            </AnimatePresence>

            <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl relative border border-white/5 flex-1 flex flex-col">
              <AnimatePresence mode="wait">
                {activeTab === 'labs' && !isLabsAuthenticated ? (
                  <motion.div 
                    key="labs-password-prompt"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    className="p-6 md:p-10 flex flex-col items-center justify-center flex-1 min-h-[300px]"
                  >
                    <div className="w-16 h-16 bg-amber-500/10 rounded-full flex items-center justify-center mb-6 border border-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
                      <FlaskConical className="text-amber-400" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 uppercase tracking-widest text-center">{t('labs_access_title')}</h3>
                    <p className="text-slate-400 text-xs font-mono mb-8 text-center max-w-sm uppercase tracking-tighter leading-relaxed">
                      {t('labs_access_desc')}
                    </p>
                    
                    <div className="w-full max-w-xs space-y-4">
                      <div className="relative">
                        <input 
                          type="password"
                          value={labsPasswordInput}
                          onChange={(e) => {
                            setLabsPasswordInput(e.target.value);
                            setLabsPasswordError(false);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              if (labsPasswordInput === '625462') {
                                setIsLabsAuthenticated(true);
                              } else {
                                setLabsPasswordError(true);
                                setLabsPasswordInput('');
                              }
                            }
                          }}
                          placeholder={t('password_placeholder')}
                          className={`w-full bg-[#050510] border ${labsPasswordError ? 'border-red-500/50' : 'border-white/10'} rounded-xl px-4 py-3 focus:outline-none focus:border-red-500/50 transition-all font-mono text-center text-white placeholder-slate-700`}
                        />
                        {labsPasswordError && (
                          <motion.p 
                            initial={{ opacity: 0, y: 5 }} 
                            animate={{ opacity: 1, y: 0 }} 
                            className="text-[10px] text-red-500 font-bold uppercase tracking-widest text-center mt-2"
                          >
                            {t('password_error')}
                          </motion.p>
                        )}
                      </div>
                      <button 
                        onClick={() => {
                          if (labsPasswordInput === '625462') {
                            setIsLabsAuthenticated(true);
                          } else {
                            setLabsPasswordError(true);
                            setLabsPasswordInput('');
                          }
                        }}
                        className="w-full py-3 bg-gradient-to-br from-amber-600 to-orange-600 hover:shadow-[0_0_20px_rgba(245,158,11,0.3)] text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95"
                      >
                        {t('btn_login')}
                      </button>
                    </div>
                  </motion.div>
                ) : activeTab === 'labs' ? (
                  <motion.div 
                    key="labs-content"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 md:p-8 flex-1 flex flex-col overflow-y-auto custom-scrollbar"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-amber-500/30 transition-all group">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-500 border border-amber-500/20">
                            <Sparkles size={20} />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-white uppercase tracking-widest">{t('labs_adv_diagnostics')}</h4>
                            <p className="text-[10px] text-slate-500 font-mono">{t('labs_adv_diagnostics_sub')}</p>
                          </div>
                        </div>
                        <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                          {t('labs_adv_diagnostics_desc')}
                        </p>
                        <button className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-all">
                          {t('labs_btn_start')}
                        </button>
                      </div>

                      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-red-500/30 transition-all group">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center text-red-500 border border-red-500/20">
                            <Cpu size={20} />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-white uppercase tracking-widest">{t('labs_model_finetuning')}</h4>
                            <p className="text-[10px] text-slate-500 font-mono">{t('labs_model_finetuning_sub')}</p>
                          </div>
                        </div>
                        <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                          {t('labs_model_finetuning_desc')}
                        </p>
                        <button className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-400 transition-all">
                          {t('labs_btn_open')}
                        </button>
                      </div>
                    </div>

                    <div className="mt-8 p-6 bg-red-500/5 border border-red-500/10 rounded-2xl">
                      <div className="flex items-center gap-3 mb-2">
                        <ShieldAlert className="text-red-500" size={16} />
                        <h4 className="text-xs font-bold text-red-400 uppercase tracking-widest">{t('labs_admin_notice')}</h4>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-relaxed italic">
                        "{t('labs_admin_notice_text')}"
                      </p>
                    </div>
                  </motion.div>
                ) : (activeTab === 'persona' || activeTab === 'dataset') && !isSettingsAuthenticated ? (
                  <motion.div 
                    key="password-prompt"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    className="p-6 md:p-10 flex flex-col items-center justify-center flex-1 min-h-[300px]"
                  >
                    <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.1)]">
                      <ShieldCheck className="text-red-400" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 uppercase tracking-widest text-center">{t('access_restricted')}</h3>
                    <p className="text-slate-400 text-xs font-mono mb-8 text-center max-w-sm uppercase tracking-tighter leading-relaxed">
                      {activeTab === 'persona' ? t('access_restricted_desc') : t('dataset_restricted_desc')}
                    </p>
                    
                    <div className="w-full max-w-xs space-y-4">
                      <div className="relative">
                        <input 
                          type="password"
                          value={passwordInput}
                          onChange={(e) => {
                            setPasswordInput(e.target.value);
                            setPasswordError(false);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              if (passwordInput === '625462') {
                                setIsSettingsAuthenticated(true);
                              } else {
                                setPasswordError(true);
                                setPasswordInput('');
                              }
                            }
                          }}
                          placeholder={t('password_placeholder')}
                          className={`w-full bg-[#050510] border ${passwordError ? 'border-red-500/50' : 'border-white/10'} rounded-xl px-4 py-3 focus:outline-none focus:border-red-500/50 transition-all font-mono text-center text-white placeholder-slate-700`}
                        />
                        {passwordError && (
                          <motion.p 
                            initial={{ opacity: 0, y: 5 }} 
                            animate={{ opacity: 1, y: 0 }} 
                            className="text-[10px] text-red-500 font-bold uppercase tracking-widest text-center mt-2"
                          >
                            {t('password_error')}
                          </motion.p>
                        )}
                      </div>
                      <button 
                        onClick={() => {
                          if (passwordInput === '625462') {
                            setIsSettingsAuthenticated(true);
                          } else {
                            setPasswordError(true);
                            setPasswordInput('');
                          }
                        }}
                        className="w-full py-3 bg-gradient-to-br from-red-600 to-rose-600 hover:neon-glow text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95"
                      >
                        {t('btn_login')}
                      </button>
                    </div>
                  </motion.div>
                ) : activeTab === 'history' ? (
                  <motion.div 
                    key="history"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    className="p-4 md:p-8 flex-1 flex flex-col overflow-y-auto custom-scrollbar"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <History className="text-red-500" size={20} />
                        <h3 className="text-sm font-bold uppercase tracking-widest text-white">{t('chat_history')}</h3>
                      </div>
                      <button 
                        onClick={createNewChat}
                        className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all border border-red-500/20"
                      >
                        <Plus size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">{t('new_chat')}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {sessions.length === 0 ? (
                        <div className="col-span-full h-64 flex flex-col items-center justify-center text-slate-500 bg-white/5 border border-white/5 rounded-3xl">
                          <History size={48} className="opacity-10 mb-4" />
                          <p className="text-xs font-bold uppercase tracking-widest">{t('no_chat_history')}</p>
                        </div>
                      ) : (
                        sessions.map((s) => (
                          <div 
                            key={s.id}
                            onClick={() => loadSession(s)}
                            className={`group cursor-pointer p-5 rounded-2xl flex flex-col gap-3 transition-all border ${
                              activeSessionId === s.id 
                                ? 'bg-red-500/10 border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                                : 'bg-white/5 border-white/10 hover:border-red-500/30 hover:bg-red-500/5'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 overflow-hidden">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${activeSessionId === s.id ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-slate-500 group-hover:text-red-400 group-hover:bg-red-500/10 transition-colors'}`}>
                                  <MessageSquare size={16} />
                                </div>
                                <span className={`text-xs font-bold truncate ${activeSessionId === s.id ? 'text-white' : 'text-slate-300'}`}>
                                  {s.name}
                                </span>
                              </div>
                              <button 
                                onClick={(e) => deleteSession(e, s.id)}
                                className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 rounded-lg transition-all text-red-500"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="flex items-center justify-between mt-2 pt-3 border-t border-white/5">
                              <span className="text-[9px] font-mono text-slate-600">
                                {new Date(s.timestamp).toLocaleDateString()}
                              </span>
                              <span className="text-[9px] font-mono text-slate-600">
                                {new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                ) : activeTab === 'persona' ? (
                  <motion.div 
                    key="persona"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 flex-1 overflow-y-auto custom-scrollbar"
                  >
                    <div className="space-y-6">
                      <div className="group">
                        <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2 group-focus-within:text-red-400 transition-colors">{t('label_model_name')}</label>
                        <input 
                          type="text" 
                          value={persona.name}
                          onChange={(e) => setPersona({...persona, name: e.target.value})}
                          className="w-full bg-[#050510] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-red-500/50 transition-all font-mono text-white placeholder-slate-700"
                          placeholder={t('placeholder_model_name')}
                        />
                      </div>
                      <div className="group">
                        <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2 group-focus-within:text-red-400 transition-colors">{t('label_persona_traits')}</label>
                        <textarea 
                          rows={3}
                          value={persona.description}
                          onChange={(e) => setPersona({...persona, description: e.target.value})}
                          className="w-full bg-[#050510] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-red-500/50 transition-all text-sm leading-relaxed text-slate-300"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-4">{t('label_entropy')}</label>
                        <div className="flex items-center gap-6 p-4 bg-black/20 rounded-xl border border-white/5">
                          <input 
                            type="range" 
                            min="0" 
                            max="1" 
                            step="0.1"
                            value={persona.temperature}
                            onChange={(e) => setPersona({...persona, temperature: parseFloat(e.target.value)})}
                            className="flex-1 accent-red-500"
                          />
                          <span className="w-10 text-red-400 font-mono text-sm border border-red-500/30 px-2 py-1 rounded bg-red-500/5 text-center">{persona.temperature}</span>
                        </div>
                      </div>

                      <div className="group">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 group-focus-within:text-red-400 transition-colors">AI Processing Engine</label>
                          {localAiAvailable && (
                            <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
                              <button 
                                onClick={() => setAiSource('server')}
                                className={`px-2 py-1 text-[9px] rounded-md transition-all ${aiSource === 'server' ? 'bg-red-500/20 text-red-500' : 'text-slate-500'}`}
                              >
                                Server
                              </button>
                              <button 
                                onClick={() => setAiSource('local')}
                                className={`px-2 py-1 text-[9px] rounded-md transition-all ${aiSource === 'local' ? 'bg-emerald-500/20 text-emerald-500' : 'text-slate-500'}`}
                              >
                                Local (Unlimited)
                              </button>
                            </div>
                          )}
                        </div>
                        {aiSource === 'local' ? (
                          <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
                            <p className="text-[10px] text-emerald-400 font-mono italic">
                              Cihaz içi yapay zeka aktif. Kotasız ve tamamen güvenli. (Chrome Gemini Nano)
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="group">
                              <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2 group-focus-within:text-red-400 transition-colors">Personal Gemini API Key (Optional)</label>
                              <input 
                                type="password" 
                                value={userApiKey}
                                onChange={(e) => setUserApiKey(e.target.value)}
                                className="w-full bg-[#050510] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-red-500/50 transition-all font-mono text-white placeholder-slate-700"
                                placeholder="Your API Key"
                              />
                            </div>
                          </div>
                        )}
                        <button 
                          onClick={() => setShowPaidModelPrompt(true)}
                          className="w-full mt-4 bg-gradient-to-r from-red-500/10 to-amber-500/10 hover:from-red-500/20 hover:to-amber-500/20 border border-white/5 py-4 rounded-xl flex items-center justify-center gap-3 transition-all group/btn"
                        >
                          <Sparkles size={16} className="text-amber-400 group-hover/btn:scale-110 transition-transform" />
                          <span className="text-xs font-bold uppercase tracking-widest text-white/80">Upgrade for Unlimited AI</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="group">
                        <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2 flex items-center gap-2 group-focus-within:text-red-400 transition-colors">
                          <ShieldCheck size={14} className="text-red-500" /> {t('label_system_instruction')}
                        </label>
                        <textarea 
                          rows={8}
                          value={persona.systemInstruction}
                          onChange={(e) => setPersona({...persona, systemInstruction: e.target.value})}
                          className="w-full bg-[#050510] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-red-500/50 transition-all text-[11px] leading-relaxed font-mono text-slate-300"
                        />
                        <div className="mt-3 p-3 border-l-2 border-red-500 bg-red-500/5 rounded-r">
                           <p className="text-[10px] text-slate-500 italic leading-relaxed">
                             "{t('system_instruction_hint')}"
                           </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : activeTab === 'dataset' ? (
                  <motion.div 
                    key="dataset"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-4 md:p-8 flex-1 flex flex-col overflow-hidden"
                  >
                    <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-6">
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={generateDataset}
                          disabled={isGeneratingDataset}
                          className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-br from-red-600 to-rose-600 hover:neon-glow disabled:from-slate-800 disabled:to-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95"
                        >
                          {isGeneratingDataset ? <RefreshCw className="animate-spin" size={16} /> : <Sparkles size={16} />}
                          {t('btn_generate_data')}
                        </button>
                        <button 
                          onClick={downloadDataset}
                          disabled={dataset.length === 0}
                          className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-30 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all"
                        >
                          <Download size={16} /> {t('btn_export')}
                        </button>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-[9px] uppercase tracking-widest text-slate-500 font-bold">{t('label_sample_count')}</p>
                          <p className="text-sm font-mono text-red-400">{dataset.length}</p>
                        </div>
                        <button onClick={clearDataset} className="p-2.5 bg-white/5 rounded-xl text-slate-600 hover:text-red-400 hover:bg-red-500/5 transition-all">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4 flex-1 overflow-y-auto pr-4 custom-scrollbar min-h-0">
                      {dataset.length === 0 ? (
                        <div className="h-48 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-2xl bg-black/20">
                          <Database size={40} className="mb-3 text-slate-700 animate-pulse" />
                          <p className="text-xs uppercase tracking-widest font-bold text-slate-600">{t('no_dataset')}</p>
                        </div>
                      ) : (
                        dataset.map((item, idx) => (
                          <div key={idx} className="bg-[#050510] border border-white/5 rounded-2xl p-5 group hover:border-red-500/20 transition-all">
                            <div className="mb-4">
                              <span className="text-[9px] font-bold text-red-500/60 uppercase tracking-[0.2em] mb-2 block font-mono flex items-center gap-2">
                                <div className="w-1 h-1 bg-red-500 rounded-full"></div> {t('vector_input')}
                              </span>
                              <p className="text-xs text-slate-400 italic font-mono pl-3 border-l border-white/10">"{item.user}"</p>
                            </div>
                            <div>
                              <span className="text-[9px] font-bold text-emerald-500/60 uppercase tracking-[0.2em] mb-2 block font-mono flex items-center gap-2">
                                <div className="w-1 h-1 bg-emerald-500 rounded-full"></div> {t('vector_output')}
                              </span>
                              <p className="text-sm text-slate-100 font-medium pl-3 border-l-2 border-emerald-500/20">{item.assistant}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                ) : activeTab === 'chat' ? (
                  <motion.div 
                    key="chat"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    className="flex flex-col flex-1 min-h-[400px]"
                  >
                    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6 custom-scrollbar bg-black/10">
                      {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center px-12 opacity-50">
                          <div className="w-20 h-20 bg-red-500/5 rounded-full flex items-center justify-center mb-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.1)]">
                            <Sparkles className="text-red-400" size={32} />
                          </div>
                          <h3 className="text-xl font-bold tracking-tight mb-2 text-white uppercase tracking-widest">
                            <AnimatePresence mode="wait">
                              <motion.span
                                key={welcomeMessageIndex}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.5 }}
                              >
                                {welcomeMessages[welcomeMessageIndex]}
                              </motion.span>
                            </AnimatePresence>
                          </h3>
                          <p className="text-slate-500 text-[11px] max-w-sm font-mono leading-relaxed uppercase tracking-tighter">
                            {t('awaiting_prompt', { name: persona.name, temp: persona.temperature })}
                          </p>
                        </div>
                      ) : (
                        messages.map((msg, i) => (
                          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[85%] group ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                              <span className="text-[8px] font-mono text-slate-600 block mb-2 uppercase tracking-widest">
                                {msg.role === 'user' ? t('local_host') : t('remote_node', { name: persona.name.toUpperCase() })}
                              </span>
                              <div className={`inline-block px-5 py-4 rounded-xl font-sans leading-relaxed ${
                                msg.role === 'user' 
                                  ? 'bg-red-600 text-white rounded-tr-none shadow-[0_4px_15px_rgba(239,68,68,0.3)]' 
                                  : 'bg-[#050510] border border-white/5 text-slate-200 rounded-tl-none shadow-xl'
                              }`}>
                                <p className={msg.role === 'user' ? 'text-sm font-medium' : 'text-[13px] text-[#e0e0f0]'}>{msg.content}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                      {isChatLoading && !errorMessage && (
                        <div className="flex justify-start">
                          <div className="flex flex-col gap-2">
                             <div className="flex items-center gap-3">
                               <span className="text-[8px] font-mono text-red-500 uppercase tracking-widest animate-pulse">{t('status_processing')}...</span>
                               <button 
                                 onClick={stopThinking}
                                 className="flex items-center gap-1.5 px-2 py-0.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded border border-red-500/20 text-[8px] font-bold uppercase tracking-widest transition-all"
                               >
                                 <Square size={8} fill="currentColor" /> {t('stop_thinking')}
                               </button>
                             </div>
                             <div className="bg-[#050510] border border-white/5 px-6 py-4 rounded-xl rounded-tl-none flex items-center gap-2">
                              <div className="w-1 h-1 bg-red-400 rounded-full animate-bounce shadow-[0_0_5px_red]" style={{ animationDelay: '0ms' }} />
                              <div className="w-1 h-1 bg-red-400 rounded-full animate-bounce shadow-[0_0_5px_red]" style={{ animationDelay: '150ms' }} />
                              <div className="w-1 h-1 bg-red-400 rounded-full animate-bounce shadow-[0_0_5px_red]" style={{ animationDelay: '300ms' }} />
                            </div>
                          </div>
                        </div>
                      )}

                      {errorMessage && (
                        <div className="flex justify-center">
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-red-500/10 border border-red-500/30 p-4 rounded-2xl flex flex-col items-center gap-2 max-w-sm text-center"
                          >
                            <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center text-red-500">
                              <ShieldAlert size={18} />
                            </div>
                            <p className="text-xs font-mono text-red-500 tracking-tight leading-relaxed">
                              {(errorMessage.includes('quota') || errorMessage.includes('RESOURCE_EXHAUSTED') || errorMessage.includes('yoğun talepleri')) ? t('error_quota_exceeded') : errorMessage}
                            </p>
                            
                            {(errorMessage.includes('kotas') || errorMessage.includes('quota') || errorMessage.includes('RESOURCE_EXHAUSTED') || errorMessage.includes('zorluk çekiyor') || errorMessage.includes('yoğun talepleri')) && (
                              <div className="w-full mt-2 mb-2">
                                <input 
                                  type="password"
                                  value={userApiKey}
                                  onChange={(e) => setUserApiKey(e.target.value)}
                                  placeholder={`Gemini API Key (${language === 'tr' ? 'Opsiyonel' : 'Optional'})`}
                                  className="w-full bg-black/40 border border-red-500/20 rounded-lg px-3 py-2 text-[10px] font-mono text-white placeholder-slate-600 focus:outline-none focus:border-red-500/50"
                                />
                              </div>
                            )}

                            <button 
                              onClick={() => {
                                setErrorMessage(null);
                                handleSendMessage();
                              }}
                              className="w-full py-2 bg-red-600 text-white rounded-xl font-bold text-[9px] uppercase tracking-widest hover:neon-glow transition-all mb-2"
                            >
                              {t('btn_retry')}
                            </button>
                            <button 
                              onClick={() => setShowModelModal(true)}
                              className="text-[9px] font-bold text-slate-400 uppercase tracking-widest hover:text-red-400 transition-colors"
                            >
                              {t('btn_change_model')}
                            </button>
                          </motion.div>
                        </div>
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    <div className="p-4 md:p-6 border-t border-white/5 bg-[#080812]">
                      <div className="relative group">
                        <div className="absolute inset-0 bg-red-500/10 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none"></div>
                        <input 
                          type="text"
                          placeholder={t('chat_placeholder', { name: persona.name })}
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                          className="w-full bg-[#020205] border border-white/10 rounded-xl py-4 pl-6 pr-32 focus:outline-none focus:border-red-500 transition-all font-mono text-sm text-white placeholder-slate-700"
                        />
                        <button 
                          onClick={handleSendMessage}
                          disabled={!input.trim() || isChatLoading}
                          className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-gradient-to-br from-red-600 to-rose-600 hover:neon-glow disabled:opacity-20 text-white rounded-lg transition-all shadow-md active:scale-95 flex items-center gap-2 font-bold text-[10px] uppercase tracking-widest"
                        >
                          <span>{t('btn_send')}</span>
                          <Send size={14} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </main>
      </div>

      {/* Status Modal */}
      <AnimatePresence>
        {showModelModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="max-w-2xl w-full glass-panel rounded-3xl overflow-hidden border border-red-500/20 shadow-[0_0_50px_rgba(239,68,68,0.15)]"
            >
              <div className="p-8 border-b border-white/5 bg-gradient-to-br from-red-500/10 to-transparent">
                <div className="flex items-center gap-4 mb-2">
                  <div className="w-12 h-12 bg-red-400/10 rounded-xl flex items-center justify-center border border-red-400/20 text-red-400">
                    <Cpu size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white uppercase tracking-widest">{t('label_select_model')}</h2>
                    <p className="text-[10px] text-slate-500 font-mono tracking-tighter uppercase italic">ENGINE_CONFIGURATION_INTERFACE</p>
                  </div>
                </div>
              </div>
              
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto custom-scrollbar">
                {[
                  { id: 'gemini-1.5-flash-8b', label: t('model_31lite'), desc: t('model_31lite_desc'), icon: <Cpu size={20} className="text-blue-400" />, badge: 'LITE-3.1', recommended: true },
                  { id: 'gemini-2.0-flash', label: t('model_2flash'), desc: t('model_2flash_desc'), icon: <Sparkles size={20} className="text-pink-400" />, badge: 'NEXT-GEN' },
                  { id: 'gemini-1.5-pro', label: t('model_31pro'), desc: t('model_31pro_desc'), icon: <Rocket size={20} className="text-purple-400" />, badge: 'ELITE-3.1' },
                  { id: 'gemini-1.5-flash', label: t('model_31flash'), desc: t('model_31flash_desc'), icon: <Zap size={20} className="text-amber-400" />, badge: 'SMART-3.1' }
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setSelectedModel(m.id as any);
                      setShowModelModal(false);
                    }}
                    className={`group w-full flex items-start gap-4 p-4 rounded-xl border transition-all text-left relative ${
                      selectedModel === m.id 
                        ? 'bg-red-500/10 border-red-500/40 shadow-[inset_0_0_20px_rgba(239,68,68,0.05)]' 
                        : 'bg-white/5 border-white/10 hover:border-red-500/20 hover:bg-red-500/5'
                    }`}
                  >
                    {m.recommended && (
                      <div className="absolute -top-2 -right-1 bg-emerald-500 text-white text-[7px] font-bold px-2 py-0.5 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)] border border-emerald-400/50 animate-pulse uppercase tracking-widest">
                        {t('model_recommended')}
                      </div>
                    )}
                    <div className={`p-2.5 rounded-lg transition-all ${selectedModel === m.id ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-slate-500 group-hover:text-red-400 group-hover:bg-red-500/10'}`}>
                      {m.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <h4 className={`font-bold tracking-widest uppercase text-[11px] truncate ${selectedModel === m.id ? 'text-red-400' : 'text-white transition-colors group-hover:text-red-400'}`}>
                          {m.label}
                        </h4>
                        <span className={`text-[7px] font-mono px-1.5 py-0.5 rounded border flex-shrink-0 ${selectedModel === m.id ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-white/5 border-white/10 text-slate-500'}`}>
                          {m.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight font-medium transition-colors group-hover:text-slate-400 line-clamp-2">
                        {m.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="p-6 border-t border-white/5 bg-black/40 flex justify-end">
                <button 
                  onClick={() => setShowModelModal(false)}
                  className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold text-[10px] uppercase tracking-[0.2em] border border-white/5 transition-all flex items-center gap-2"
                >
                  <Square size={12} fill="currentColor" className="text-red-500" />
                  {t('btn_close')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showStatusModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="max-w-lg w-full bg-[#080812] border border-red-500/20 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.15)] flex flex-col"
            >
              <div className="p-6 border-b border-white/5 bg-red-400/5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Terminal className="text-emerald-400" size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-[0.2em]">{t('server_status')}</h3>
                  <p className="text-[10px] text-emerald-400 font-mono italic">SYSTEM_IDENTIFIED_OPERATIONAL</p>
                </div>
              </div>
              
              <div className="p-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { label: t('keroxea_servers'), value: t('footer_active'), color: 'text-emerald-400' },
                  { label: t('firewall_protocol'), value: t('status_maximum'), color: 'text-red-400' },
                  { label: t('storage_layers'), value: t('status_encrypted'), color: 'text-blue-400' },
                  { label: t('neural_bridge'), value: t('status_synchronized'), color: 'text-purple-400' },
                  { label: t('network_latency'), value: latency, color: 'text-slate-400' },
                  { label: t('cognitive_load'), value: t('status_low'), color: 'text-emerald-400' }
                ].map((stat, i) => (
                  <div key={i} className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{stat.label}</p>
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full bg-current ${stat.color} animate-pulse`}></div>
                      <p className={`text-xs font-mono font-bold ${stat.color}`}>{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 border-t border-white/5 bg-black/40 flex justify-end">
                <button 
                  onClick={() => setShowStatusModal(false)}
                  className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold text-[10px] uppercase tracking-[0.2em] border border-white/5 transition-all flex items-center gap-2"
                >
                  <Square size={12} fill="currentColor" className="text-red-500" />
                  {t('btn_close')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Immersive Footer */}
      <footer className="h-10 bg-[#050510] border-t border-white/5 px-8 flex items-center justify-between text-[9px] text-slate-500 font-mono tracking-widest uppercase">
        <div className="flex gap-8">
          <span className="flex items-center gap-2">{t('footer_engine')}: <span className="text-white">{selectedModel.split('-').slice(1).join('-').toUpperCase()}</span></span>
          <span className="flex items-center gap-2">{t('footer_location')}: <span className="text-white">TURKEY-IST-BETA</span></span>
        </div>
        <div className="flex gap-8">
          <span className="flex items-center gap-2">{t('footer_creator')}: <span className="text-red-400">KEROXEA</span></span>
          <span className="flex items-center gap-2">{t('footer_status')}: <span className="text-emerald-400 animate-pulse">{t('footer_active')}</span></span>
        </div>
      </footer>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`group relative p-3 rounded-xl transition-all duration-300 ${
        active 
          ? 'bg-gradient-to-br from-red-600 to-rose-600 text-white shadow-lg shadow-red-500/40 neon-glow' 
          : 'bg-white/5 text-slate-500 hover:text-slate-300 hover:bg-white/10'
      }`}
    >
      {icon}
      <span className="absolute left-16 bg-[#080812] text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all border border-white/10 shadow-2xl whitespace-nowrap z-[60]">
        {label}
      </span>
      {active && (
        <motion.div 
          layoutId="activeNav"
          className="absolute inset-0 bg-gradient-to-br from-red-600 to-rose-600 rounded-xl -z-10"
        />
      )}
    </button>
  );
}

