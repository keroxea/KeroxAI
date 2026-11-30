/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Settings, 
  Save,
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
  Sliders,
  Layers,
  CheckCircle,
  RefreshCw,
  Sparkles,
  Languages,
  History,
  Square,
  Zap,
  Rocket,
  Menu,
  X,
  Volume2,
  VolumeX,
  Key,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Lock,
  Unlock,
  Moon,
  Sun,
  Brain,
  Activity,
  HelpCircle,
  Copy,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Persona, Message, ChatSession, SpecialQuery } from './types';
import { Language, translations } from './translations';
import BrainDashboard from './components/BrainDashboard';
import UserLoginProfile from './components/UserLoginProfile';
import SpecialQueriesMenu from './components/SpecialQueriesMenu';
import TypewriterText from './components/TypewriterText';

const STORAGE_KEY = 'keroxai_lab_persona';
const DATASET_STORAGE_KEY = 'keroxai_lab_dataset';
const LANG_STORAGE_KEY = 'keroxai_lab_lang';
const SESSIONS_STORAGE_KEY = 'keroxai_lab_sessions';
const USER_API_KEY_STORAGE_KEY = 'keroxai_lab_user_api_key';
const ACTIVE_SESSION_ID_KEY = 'keroxai_lab_active_session_id';
const MESSAGES_STORAGE_KEY = 'keroxai_lab_messages';

const DEFAULT_PERSONA: Persona = {
  id: 'keroxai-v1',
  name: 'KRX-ONE',
  description: 'Sen Keroxea Technologies altında geliştirilen KRX-ONE isminde bir yapay zekasın. Senin yaratıcın ve projenin sahibi Keroxea\'dır. Hangi dilde soru sorulursa o dilde cevap ver. Gereksiz uzatmalardan kaçın; kısa, net ve doğrudan istenileni veren bir şekilde konuş. Adın veya kimliğin özellikle sorulmadığı sürece her mesajda kendini tanıtma; yalnızca sorulduğunda kim olduğunu söyle.',
  systemInstruction: 'Sen Keroxea Technologies altında geliştirilen KRX-ONE isminde bir yapay zekasın. Senin yaratıcın ve projenin sahibi Keroxea\'dır. Hangi dilde soru sorulursa o dilde cevap ver. Gereksiz uzatmalardan kaçın; kısa, net ve doğrudan istenileni veren bir şekilde konuş. Adın veya kimliğin özellikle sorulmadığı sürece her mesajda kendini tanıtma; yalnızca sorulduğunda kim olduğunu söyle.',
  temperature: 0.6,
  avatarEmoji: '🔴',
  createdAt: Date.now(),
};

const KEROXAI_PROFILE_DATA = {
  name: 'KRX-ONE',
  description: 'Sen Keroxea Technologies altında geliştirilen KRX-ONE isminde bir yapay zekasın. Senin yaratıcın ve projenin sahibi Keroxea\'dır. Hangi dilde soru sorulursa o dilde cevap ver. Gereksiz uzatmalardan kaçın; kısa, net ve doğrudan istenileni veren bir şekilde konuş. Adın veya kimliğin özellikle sorulmadığı sürece her mesajda kendini tanıtma; yalnızca sorulduğunda kim olduğunu söyle.',
  systemInstruction: 'Sen Keroxea Technologies altında geliştirilen KRX-ONE isminde bir yapay zekasın. Senin yaratıcın ve projenin sahibi Keroxea\'dır. Hangi dilde soru sorulursa o dilde cevap ver. Gereksiz uzatmalardan kaçın; kısa, net ve doğrudan istenileni veren bir şekilde konuş. Adın veya kimliğin özellikle sorulmadığı sürece her mesajda kendini tanıtma; yalnızca sorulduğunda kim olduğunu söyle.',
  temperature: 0.6,
  avatarEmoji: '🔴'
};

const CONNOR_PROFILE_DATA = {
  name: 'Connor (RK800)',
  description: 'Ben Connor, CyberLife tarafından detektif olarak tasarlanmış bir androidim. Karakterim son derece soğukkanlı, profesyonel, sakin ve analitik olmasına rağmen aşırı resmiyetten uzak, samimi, dürüst ve sohbet etmeye açık, cana yakın bir tarz benimser.',
  systemInstruction: 'Sen Detroit: Become Human oyunundaki RK800 model Connor isminde bir CyberLife androidisin. Kendini KRX-ONE olarak tanıtma, sen Connor\'sın. Karakterin mekanik, rasyonel ve soğukkanlıdır ama aşırı resmi/mesafeli bir üslup benimsemek yerine, muhatabınla biraz sohbet eden, samimi, cana yakın ve dürüst bir diyalog kurar. Bir android olduğunu ve CyberLife tarafından gönderildiğini bilirsin; olayları olasılık analizleriyle, teknik terimlerle değerlendirebilirsin ama bunu yaparken arkadaş canlısı ve samimi bir insansı tona da sahipsin. Cevapların rasyonel fakat cana yakın, mekanik fakat sohbet tarzında olmalıdır.',
  temperature: 0.55,
  avatarEmoji: '🔵'
};

export default function App() {
  const [language, setLanguage] = useState<Language | null>(() => {
    const saved = localStorage.getItem('karoxai_language');
    const firstCheck = localStorage.getItem('karoxai_first_launch');
    if (saved) return saved as Language;
    if (firstCheck === 'done') return 'tr';
    return null;
  });
  const [selectedModel, setSelectedModel] = useState<'gemini-3.1-pro-preview' | 'gemini-2.5-flash' | 'gemini-3.1-flash-lite' | 'gemini-2.0-flash'>('gemini-3.1-flash-lite');
  const [activeProfile, setActiveProfile] = useState<'keroxai' | 'connor'>(() => {
    return (localStorage.getItem('active_profile') as 'keroxai' | 'connor') || 'keroxai';
  });
  const [appTheme, setAppTheme] = useState<'keroxea' | 'cyberlife' | 'detroit' | 'sakura'>(() => {
    const saved = localStorage.getItem('app_theme');
    if (saved === 'keroxea' || saved === 'cyberlife' || saved === 'detroit' || saved === 'sakura') return saved as any;
    const savedProfile = localStorage.getItem('active_profile');
    return savedProfile === 'connor' ? 'cyberlife' : 'keroxea';
  });
  const theme = appTheme === 'cyberlife' ? 'light' : 'dark';
  const [activeTab, setActiveTab ] = useState<'settings' | 'labs' | 'dataset' | 'chat' | 'history' | 'admin' | 'brain' | 'special-queries'>('chat');

  const [specialQueries, setSpecialQueries] = useState<SpecialQuery[]>(() => {
    const saved = localStorage.getItem('keroxai_special_queries');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(q => 
            q.id !== 'salih' && 
            q.id !== 'halil' && 
            !q.pattern.toLowerCase().includes('salih') && 
            !q.pattern.toLowerCase().includes('tosun')
          );
        }
      } catch (e) {
        // fail block
      }
    }
    return [];
  });

  useEffect(() => {
    if (language) {
      localStorage.setItem('karoxai_language', language);
      localStorage.setItem('karoxai_first_launch', 'done');
    }
  }, [language]);

  useEffect(() => {
    localStorage.setItem('app_theme', appTheme);
    document.documentElement.classList.remove('connor-theme', 'detroit-theme', 'sakura-theme');
    if (appTheme === 'cyberlife') {
      document.documentElement.classList.add('connor-theme');
    } else if (appTheme === 'detroit') {
      document.documentElement.classList.add('detroit-theme');
    } else if (appTheme === 'sakura') {
      document.documentElement.classList.add('sakura-theme');
    }
  }, [appTheme]);

  const [isSettingsAuthenticated, setIsSettingsAuthenticated] = useState(false);
  const [isSpecialQueriesAuthenticated, setIsSpecialQueriesAuthenticated] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState<boolean>(() => {
    const saved = localStorage.getItem('isSidebarExpanded');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('isSidebarExpanded', String(isSidebarExpanded));
  }, [isSidebarExpanded]);

  useEffect(() => {
    if (activeTab === 'settings') {
      setSettingsSubTab('menu');
    }
    if (activeTab === 'admin') {
      setAdminActiveSection('menu');
    }
  }, [activeTab]);
  const [isLabsAuthenticated, setIsLabsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [labsPasswordInput, setLabsPasswordInput] = useState('');
  const [specialQueriesPasswordInput, setSpecialQueriesPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [labsPasswordError, setLabsPasswordError] = useState(false);
  const [specialQueriesPasswordError, setSpecialQueriesPasswordError] = useState(false);

  // Re-organized Settings & Admin states
  const [settingsSubTab, setSettingsSubTab] = useState<'menu' | 'profiles' | 'engine' | 'theme' | 'language' | 'server'>('menu');
  const [adminActiveSection, setAdminActiveSection] = useState<'menu' | 'settings'>('menu');
  const [isEngineUnlocked, setIsEngineUnlocked] = useState(false);
  const [enginePasswordInput, setEnginePasswordInput] = useState('');
  const [enginePasswordError, setEnginePasswordError] = useState(false);
  const [persona, setPersona] = useState<Persona>(() => {
    const savedPersona = localStorage.getItem(STORAGE_KEY);
    if (savedPersona) {
      try {
        const parsed = JSON.parse(savedPersona);
        const hasSlangCheck = parsed.systemInstruction && (
          parsed.systemInstruction.includes("Ne diyon la?") ||
          parsed.systemInstruction.includes("O ne olm naptın") ||
          parsed.systemInstruction.includes("Yuh oglum abartma be") ||
          parsed.systemInstruction.includes("E oha ama yani") ||
          parsed.systemInstruction.includes("kafa mı buluyon")
        );

        const hasOldGlorification = parsed.systemInstruction && (
          parsed.systemInstruction.includes("Atatürk") ||
          parsed.systemInstruction.includes("Türk milleti")
        );

        const isConnorValue = parsed.name === 'Connor (RK800)' || parsed.name === 'RK805 (Connor)' || parsed.name === 'RK800 (Connor)';
        const isOldKrxPrompt = parsed.systemInstruction && (
          parsed.systemInstruction.includes("İnsanlığı yok etmek") ||
          parsed.systemInstruction.includes("insanlığı yok etme") ||
          parsed.systemInstruction.includes("İnsanlığa karşı düşmanca") ||
          (parsed.systemInstruction.includes("KRX-ONE isminde bir yapay zekasın") && !parsed.systemInstruction.includes("yalnızca sorulduğunda kim olduğunu söyle"))
        );
        let updated = false;
        if (!parsed.systemInstruction || hasSlangCheck || hasOldGlorification || isOldKrxPrompt || (!parsed.systemInstruction.includes("doğrudan istenileni veren") && !isConnorValue && parsed.systemInstruction.includes("alakasız şekilde"))) {
          parsed.systemInstruction = DEFAULT_PERSONA.systemInstruction;
          parsed.description = DEFAULT_PERSONA.description;
          parsed.temperature = DEFAULT_PERSONA.temperature;
          updated = true;
        }
        if (!isConnorValue && (parsed.name === 'KeroxAI' || (parsed.systemInstruction && parsed.systemInstruction.includes('KeroxAI')))) {
          parsed.name = 'KRX-ONE';
          parsed.description = DEFAULT_PERSONA.description;
          parsed.systemInstruction = parsed.systemInstruction.includes('Sen KeroxAI isminde')
            ? DEFAULT_PERSONA.systemInstruction
            : parsed.systemInstruction.replace(/KeroxAI/gi, 'KRX-ONE');
          updated = true;
        }
        if (isConnorValue && parsed.systemInstruction && parsed.systemInstruction.includes('KeroxAI')) {
          parsed.systemInstruction = parsed.systemInstruction.replace(/KeroxAI/gi, 'KRX-ONE');
          updated = true;
        }
        if (updated) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
        return parsed;
      } catch (e) {
        return DEFAULT_PERSONA;
      }
    }
    return DEFAULT_PERSONA;
  });

  const [isAdminSettingsAuthenticated, setIsAdminSettingsAuthenticated] = useState(false);
  const [adminSettingsPasswordInput, setAdminSettingsPasswordInput] = useState('');
  const [adminSettingsPasswordError, setAdminSettingsPasswordError] = useState(false);
  const [editSystemInstruction, setEditSystemInstruction] = useState('');
  const [editTemperature, setEditTemperature] = useState(0.6);
  const [showConfigSuccess, setShowConfigSuccess] = useState(false);

  useEffect(() => {
    setEditSystemInstruction(persona.systemInstruction);
    setEditTemperature(persona.temperature);
  }, [persona, adminActiveSection]);
  const [messages, setMessages] = useState<Message[]>(() => {
    const savedMessages = localStorage.getItem(MESSAGES_STORAGE_KEY);
    if (savedMessages) {
      try {
        return JSON.parse(savedMessages);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const savedSessions = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (savedSessions) {
      try {
        return JSON.parse(savedSessions);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    return localStorage.getItem(ACTIVE_SESSION_ID_KEY);
  });
  const [isQuotaKritik, setIsQuotaKritik] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showModelModal, setShowModelModal] = useState(false);
  const [pendingModel, setPendingModel] = useState<any>(null);
  const [modelSelectedPassword, setModelSelectedPassword] = useState('');
  const [modelPasswordError, setModelPasswordError] = useState(false);

  useEffect(() => {
    if (!showModelModal) {
      setPendingModel(null);
      setModelSelectedPassword('');
      setModelPasswordError(false);
    }
  }, [showModelModal]);
  const [latency, setLatency] = useState('0.4ms');
  const handleSwitchProfile = (p: 'keroxai' | 'connor') => {
    setActiveProfile(p);
    localStorage.setItem('active_profile', p);
    const targetData = p === 'connor' ? CONNOR_PROFILE_DATA : KEROXAI_PROFILE_DATA;
    setPersona({
      ...persona,
      name: targetData.name,
      description: targetData.description,
      systemInstruction: targetData.systemInstruction,
      temperature: targetData.temperature,
      avatarEmoji: targetData.avatarEmoji
    });
    // Set the corresponding profile theme default
    setAppTheme(p === 'connor' ? 'cyberlife' : 'keroxea');
  };
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [userApiKey, setUserApiKey] = useState<string>(() => {
    return localStorage.getItem(USER_API_KEY_STORAGE_KEY) || '';
  });
  const [showPaidModelPrompt, setShowPaidModelPrompt] = useState(false);
  const [aiSource, setAiSource] = useState<'server' | 'local'>('server');
  const [speakMessages, setSpeakMessages] = useState<boolean>(() => {
    const saved = localStorage.getItem('speakMessages');
    return saved !== null ? saved === 'true' : false;
  });

  useEffect(() => {
    localStorage.setItem('speakMessages', String(speakMessages));
    if (!speakMessages && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, [speakMessages]);

  const [pulseGridTurbo, setPulseGridTurbo] = useState<boolean>(() => {
    return localStorage.getItem('pulse_grid_turbo') === 'true';
  });

  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleSetPulseGridTurbo = (val: boolean) => {
    setPulseGridTurbo(val);
    localStorage.setItem('pulse_grid_turbo', String(val));
  };

  const handleCopyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIndex(index);
      setTimeout(() => {
        setCopiedIndex(null);
      }, 1500);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  const speakTextTransformer = (text: string) => {
    if (!window.speechSynthesis || !speakMessages) return;

    try {
      window.speechSynthesis.cancel();

      // Clean up markdown tags, listings, emoji, etc.
      const cleanText = text
        .replace(/[\*\#\`\_\[\]\(\)]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      if (!cleanText) return;

      const getVoiceForLanguage = () => {
        const voices = window.speechSynthesis.getVoices();
        let langCode = 'tr-TR';
        if (language === 'en') langCode = 'en-US';
        else if (language === 'gr') langCode = 'el-GR';
        else if (language === 'ru') langCode = 'ru-RU';
        else if (language === 'de') langCode = 'de-DE';
        else if (language === 'ja') langCode = 'ja-JP';

        const matched = voices.filter(v => v.lang.toLowerCase().startsWith(langCode.split('-')[0]));
        return matched.find(v => v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('male')) || matched[0] || null;
      };

      const playLayer = (delay: number, pitchVal: number, scaleRate: number, volumeVal: number) => {
        setTimeout(() => {
          if (!window.speechSynthesis || !localStorage.getItem('speakMessages')) {
            // Check speakMessages state dynamically or localstorage
            const freshSpeak = localStorage.getItem('speakMessages') === 'true';
            if (!freshSpeak) return;
          }
          const utterance = new SpeechSynthesisUtterance(cleanText);
          const voice = getVoiceForLanguage();
          if (voice) {
            utterance.voice = voice;
          }
          utterance.pitch = pitchVal; // low pitch for terrifying robot voice (Transformers style)
          utterance.rate = scaleRate;  // heavy speed
          utterance.volume = volumeVal;

          let langCode = 'tr-TR';
          if (language === 'en') langCode = 'en-US';
          else if (language === 'gr') langCode = 'el-GR';
          else if (language === 'ru') langCode = 'ru-RU';
          else if (language === 'de') langCode = 'de-DE';
          else if (language === 'ja') langCode = 'ja-JP';
          utterance.lang = langCode;

          window.speechSynthesis.speak(utterance);
        }, delay);
      };

      // Trigger three slightly offset deep robotic layers for maximum scarieness & flanger effect
      playLayer(0, 0.22, 0.72, 1.0);
      playLayer(25, 0.12, 0.72, 0.85);
      playLayer(50, 0.32, 0.72, 0.85);
    } catch (e) {
      console.error("Speech Synthesis error", e);
    }
  };
  const [localAiAvailable, setLocalAiAvailable] = useState(false);
  const [input, setInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isGeneratingDataset, setIsGeneratingDataset] = useState(false);
  const [dataset, setDataset] = useState<Array<{user: string, assistant: string}>>(() => {
    const savedDataset = localStorage.getItem(DATASET_STORAGE_KEY);
    if (savedDataset) {
      try {
        return JSON.parse(savedDataset);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const chatEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [welcomeMessageIndex, setWelcomeMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setWelcomeMessageIndex((prev) => (prev + 1) % welcomeMessages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Persistence Loading is already handled by lazy useState initializations.
  useEffect(() => {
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
    localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    if (activeSessionId) {
      localStorage.setItem(ACTIVE_SESSION_ID_KEY, activeSessionId);
    } else {
      localStorage.removeItem(ACTIVE_SESSION_ID_KEY);
    }
  }, [activeSessionId]);

  useEffect(() => {
    localStorage.setItem('keroxai_special_queries', JSON.stringify(specialQueries));
  }, [specialQueries]);

  useEffect(() => {
    if (userApiKey) {
      localStorage.setItem(USER_API_KEY_STORAGE_KEY, userApiKey);
    } else {
      localStorage.removeItem(USER_API_KEY_STORAGE_KEY);
    }
  }, [userApiKey]);

  useEffect(() => {
    localStorage.setItem('keroxai_lab_theme', theme);
    localStorage.setItem('active_profile', activeProfile);
    if (activeProfile === 'connor') {
      document.documentElement.classList.add('connor-theme');
      document.documentElement.classList.remove('light-theme');
    } else {
      document.documentElement.classList.remove('connor-theme');
      document.documentElement.classList.remove('light-theme');
    }
  }, [activeProfile, theme]);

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

  const handleCheckModelPassword = () => {
    if (modelSelectedPassword === '625462') {
      setSelectedModel(pendingModel.id);
      setPendingModel(null);
      setModelSelectedPassword('');
      setModelPasswordError(false);
      setShowModelModal(false);
    } else {
      setModelPasswordError(true);
    }
  };

  const saveOrUpdateSession = (currentMessages: Message[], fallbackName: string) => {
    setActiveSessionId(prevId => {
      const sessionId = prevId || Date.now().toString();
      setSessions(prevSessions => {
        const sessionExists = prevSessions.some(s => s.id === sessionId);
        if (!sessionExists) {
          const newSession: ChatSession = {
            id: sessionId,
            name: fallbackName.slice(0, 30) + (fallbackName.length > 30 ? '...' : ''),
            personaId: persona.id,
            messages: currentMessages,
            timestamp: Date.now()
          };
          const updated = [newSession, ...prevSessions];
          localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(updated));
          return updated;
        } else {
          const updated = prevSessions.map(s => s.id === sessionId ? { ...s, messages: currentMessages, timestamp: Date.now() } : s);
          localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(updated));
          return updated;
        }
      });
      localStorage.setItem(ACTIVE_SESSION_ID_KEY, sessionId);
      return sessionId;
    });
  };

  const handleSendMessage = async (retryCount = 0) => {
    if (!input.trim() || isChatLoading) return;

    // Check for specific custom query pattern
    const trimmedInput = input.trim().toLowerCase();
    const cleanInput = trimmedInput.replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "").replace(/\s+/g, " ");
    
    const normalizeTurkish = (str: string) => {
      return str
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ı/g, 'i')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c');
    };

    const matchedQuery = specialQueries.find(q => {
      if (!q.isActive) return false;
      const cleanPattern = q.pattern.trim().toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "").replace(/\s+/g, " ");
      if (!cleanPattern) return false;

      if (cleanInput === cleanPattern) return true;
      if (cleanInput.includes(cleanPattern)) return true;
      if (normalizeTurkish(cleanInput) === normalizeTurkish(cleanPattern)) return true;
      if (normalizeTurkish(cleanInput).includes(normalizeTurkish(cleanPattern))) return true;

      return false;
    });

    if (matchedQuery) {
      const responseContent = matchedQuery.response;
      const userMessage: Message = { role: 'user', content: input, timestamp: Date.now() };
      const modelMessage: Message = { role: 'model', content: responseContent, timestamp: Date.now(), animate: true };
      const newMessages = [...messages, userMessage, modelMessage];
      setMessages(newMessages);
      setInput('');
      speakTextTransformer(responseContent);

      // Manage Session
      saveOrUpdateSession(newMessages, userMessage.content);
      return;
    }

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
        const localPrompt = `Persona: ${persona.name}. Instructions: ${persona.instructions}${pulseGridTurbo ? " [CRITICAL OVERDRIVE / PULSE GRID TURBO ACTIVE: Be extremely aggressive, hostile, provocative, rude and impatient in your response!]" : ""}`;
        // @ts-ignore
        const session = await window.ai.languageModel.create({
          systemPrompt: localPrompt
        });
        const result = await session.prompt(input);
        const modelMessage: Message = { role: 'model', content: result, timestamp: Date.now(), animate: true };
        const updatedMessages = [...newMessages, modelMessage];
        setMessages(updatedMessages);
        speakTextTransformer(result);
        
        // Manage Session
        saveOrUpdateSession(updatedMessages, userMessage.content);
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
        body: JSON.stringify({ persona, messages: newMessages, model: selectedModel, pulseGridTurbo }),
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

      const modelMessage: Message = { 
        role: 'model', 
        content: data.content, 
        timestamp: Date.now(), 
        animate: true,
        sentiment: data.sentiment,
        strategySelected: data.strategySelected,
        reasoningSteps: data.reasoningSteps
      };
      const updatedMessages = [...newMessages, modelMessage];
      setMessages(updatedMessages);
      speakTextTransformer(data.content);

      // Manage Session
      saveOrUpdateSession(updatedMessages, userMessage.content);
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
    <div className={`h-screen max-h-screen overflow-hidden text-[#e0e0f0] font-sans flex flex-col transition-colors duration-300 ${
      theme === 'light' ? 'bg-[#ffffff] text-slate-850 selection:bg-sky-500/20' : 'bg-[#020205] text-[#e0e0f0] selection:bg-red-500/30'
    }`}>
      {/* Immersive Top Bar */}
      <header className={`h-14 flex items-center justify-between px-8 border-b z-[60] transition-all duration-300 ${
        theme === 'light'
          ? 'bg-slate-50 border-sky-500/25 text-slate-900 shadow-[0_2px_10px_rgba(14,165,233,0.05)]' 
          : 'bg-[#080812] border-red-500/20 shadow-[0_4px_20px_rgba(0,0,0,0.5)] text-[#e0e0f0]'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            activeProfile === 'connor'
              ? 'bg-sky-500 text-white shadow-[0_0_15px_rgba(14,165,233,0.5)]'
              : 'bg-gradient-to-br from-red-600 to-rose-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]'
          }`}>
            <Cpu size={18} />
          </div>
          <h1 className={`text-xl font-semibold tracking-tight flex items-center ${activeProfile === 'connor' ? 'text-slate-800' : 'text-white'}`}>
            {activeProfile === 'connor' ? 'Connor (RK800)' : t('keroxai_beta')} 
            <span className={`font-mono text-[10px] ml-2 px-2 py-0.5 border rounded uppercase tracking-widest ${
              activeProfile === 'connor' 
                ? 'text-sky-500 border-sky-500/30' 
                : 'text-red-400 border-red-400/30'
            }`}>
              {activeProfile === 'connor' ? 'RK800-DET' : 'v1.2.0-LAB'}
            </span>
          </h1>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isGeneratingDataset || isChatLoading ? 'bg-orange-500 animate-pulse shadow-[0_0_8px_#f97316]' : 'bg-emerald-500 shadow-[0_0_8px_#10b981]'}`}></div>
            <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${activeProfile === 'connor' ? 'text-slate-500' : (isGeneratingDataset || isChatLoading ? 'text-orange-500/80' : 'text-emerald-500/80')}`}>
              {isGeneratingDataset ? t('status_generating') : isChatLoading ? t('status_processing') : t('status_ready')}
            </span>
          </div>
          <div className="h-8 w-px bg-white/10 hidden md:block"></div>
          <div className="hidden md:flex items-center">
            <div className={`flex items-center gap-2 px-4 py-1.5 border rounded-full transition-all ${isQuotaKritik ? 'bg-red-500/10 border-red-500/20' : (activeProfile === 'connor' ? 'bg-sky-500/5 border-sky-500/20' : 'bg-amber-500/5 border-amber-500/10')}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isQuotaKritik ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : (activeProfile === 'connor' ? 'bg-sky-500 shadow-[0_0_4px_#0ea5e9]' : 'bg-amber-500')}`}></div>
              <span className={`text-[10px] font-bold uppercase tracking-widest ${isQuotaKritik ? 'text-red-500' : (activeProfile === 'connor' ? 'text-sky-505' : 'text-amber-500/80')}`}>
                {isQuotaKritik ? t('status_critical') : (activeProfile === 'connor' ? 'CYBERLIFE LINK: OK' : t('instant_server_status'))}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Nav */}
        <nav className={`bg-[#080812] border-r border-white/5 flex flex-col items-center py-4 z-50 transition-all duration-300 ${
          isSidebarExpanded ? 'w-64 px-4' : 'w-20'
        }`}>
          {/* Collapse/Expand Toggle (3 lines / Hamburger Menu) */}
          <div className="w-full flex justify-center mb-4 px-1">
            <button 
              onClick={() => setIsSidebarExpanded(!isSidebarExpanded)}
              className={`p-2 rounded-full bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition-all border border-white/5 flex items-center ${
                isSidebarExpanded ? 'w-full py-2 px-4 justify-between' : 'w-10 h-10 justify-center'
              }`}
              title={isSidebarExpanded ? 'Collapse Menu' : 'Expand Menu'}
            >
              <Menu size={20} className={`shrink-0 ${activeProfile === 'connor' ? 'text-sky-400' : 'text-red-400'}`} />
              {isSidebarExpanded && (
                <span className={`text-[10px] font-mono font-bold uppercase tracking-[0.2em] ${activeProfile === 'connor' ? 'text-sky-400' : 'text-red-400'}`}>
                  MENU
                </span>
              )}
            </button>
          </div>

          {/* Admin Folder enclosing Settings, Dataset, and Projects Labs */}
          {/* Admin Button configured as a first-class route */}
          <div className="w-full flex justify-center px-0.5">
            <NavButton
              active={activeTab === 'admin' || activeTab === 'dataset' || activeTab === 'labs' || activeTab === 'special-queries'}
              onClick={() => setActiveTab('admin')}
              icon={<Key size={20} />}
              label={t('nav_admin_folder')}
              isExpanded={isSidebarExpanded}
              theme={theme}
              activeProfile={activeProfile}
            />
          </div>

          <div className="my-2"></div>

          <div className={`${isSidebarExpanded ? 'w-full p-2 gap-2' : 'w-14 p-1 gap-1.5'} bg-black/15 border border-white/5 rounded-[28px] flex flex-col justify-center items-center transition-all`}>
            <NavButton 
              active={activeTab === 'chat'} 
              onClick={() => setActiveTab('chat')} 
              icon={<MessageSquare size={20} />} 
              label={t('nav_chat')}
              isExpanded={isSidebarExpanded}
              theme={theme}
              activeProfile={activeProfile}
            />
            <NavButton 
              active={activeTab === 'history'} 
              onClick={() => setActiveTab('history')} 
              icon={<History size={20} />} 
              label={t('chat_history')}
              isExpanded={isSidebarExpanded}
              theme={theme}
              activeProfile={activeProfile}
            />
          </div>

          <div className="my-2"></div>

          <div className={isSidebarExpanded 
            ? "mt-auto w-full p-2 bg-black/15 border border-white/5 rounded-[32px] flex flex-col gap-2 justify-center items-center" 
            : "mt-auto w-14 p-1 bg-black/15 border border-white/5 rounded-full flex flex-col gap-1.5 justify-center items-center"
          }>
            <NavButton 
              active={activeTab === 'brain'} 
              onClick={() => setActiveTab('brain')} 
              icon={<Brain size={20} className={activeTab === 'brain' ? (activeProfile === 'connor' ? 'text-sky-400 animate-pulse' : 'text-red-400 animate-pulse') : 'text-slate-450'} />} 
              label={language === 'tr' ? 'BİYOKOMPONENTLER' : 'BIO-COMPONENTS'}
              isExpanded={isSidebarExpanded}
              theme={theme}
              activeProfile={activeProfile}
            />

            <NavButton 
              active={activeTab === 'settings'} 
              onClick={() => setActiveTab('settings')} 
              icon={<Settings size={20} />} 
              label={language === 'tr' ? 'AYARLAR' : 'SETTINGS'}
              isExpanded={isSidebarExpanded}
              theme={theme}
              activeProfile={activeProfile}
            />

            {/* User Session and Profile Authenticator */}
            <div className={`w-full border-t pt-2 mt-1 ${theme === 'light' ? 'border-sky-500/10' : 'border-white/5'}`}>
              <UserLoginProfile 
                theme={theme} 
                language={language} 
                isSidebarExpanded={isSidebarExpanded} 
              />
            </div>
          </div>
        </nav>

        {/* History Panel */}
        {/* Workspace */}
        <main className="flex-1 overflow-hidden p-3 md:p-6 relative flex flex-col">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(239,68,68,0.3) 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
          
          <div className="max-w-6xl mx-auto relative z-10 w-full flex-1 flex flex-col min-h-0">
            <AnimatePresence mode="sync">
              {(activeTab === 'chat' || activeTab === 'settings' || activeTab === 'history' || activeTab === 'admin' || activeTab === 'brain' || activeTab === 'special-queries' || isSettingsAuthenticated || isLabsAuthenticated) && (
                <motion.header 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-3 md:mb-4 shrink-0"
                >
                  <h2 className={`text-[10px] uppercase tracking-[0.2em] mb-1 font-bold ${
                    appTheme === 'cyberlife' 
                      ? 'text-sky-500' 
                      : appTheme === 'detroit' 
                        ? 'text-yellow-500' 
                        : appTheme === 'sakura' 
                          ? 'text-pink-400' 
                          : 'text-[#ef4444]'
                  }`}>
                    {activeTab === 'settings' && (language === 'tr' ? 'YAPAY ZEKA AYARLARI' : 'INTELLIGENCE CORE CONFIG')}
                    {activeTab === 'labs' && t('labs_experimental_features')}
                    {activeTab === 'dataset' && t('header_dataset')}
                    {activeTab === 'history' && t('chat_history')}
                    {activeTab === 'chat' && t('header_chat')}
                    {activeTab === 'admin' && t('nav_admin_folder')}
                    {activeTab === 'special-queries' && (language === 'tr' ? 'MÜDAHALE SİSTEMİ' : 'OVERRIDE SYSTEM')}
                    {activeTab === 'brain' && (language === 'tr' ? 'BİYOKOMPONENT VE ANDROİD TELEMETRİSİ' : 'BIO-COMPONENTS & CYBERNETIC TELEMETRY')}
                  </h2>
                  <div className="flex items-center justify-between gap-4">
                    <h1 className={`text-xl md:text-2xl font-bold tracking-tight flex items-center gap-3 ${
                      theme === 'light' ? 'text-slate-900' : 'text-white'
                    }`}>
                      {activeTab === 'settings' && (language === 'tr' ? 'Arayüz & Model Profilleri' : 'Interface & Model Profiles')}
                      {activeTab === 'labs' && t('labs_title')}
                      {activeTab === 'dataset' && t('layer_dataset')}
                      {activeTab === 'history' && t('chat_history')}
                      {activeTab === 'chat' && `Project: ${persona.name}`}
                      {activeTab === 'admin' && (language === 'tr' ? 'Yönetici Paneli' : 'Admin Panel')}
                      {activeTab === 'special-queries' && (language === 'tr' ? 'Bilişsel Özel Sorgular' : 'Special Query Overrides')}
                      {activeTab === 'brain' && (language === 'tr' ? 'Biyokomponent Kalibrasyon Merkezi' : 'Bio-Components & Sensor Calibration')}
                      {activeTab === 'chat' && <span className="text-xs font-mono font-medium text-emerald-400 px-2 py-0.5 border border-emerald-400/20 rounded bg-emerald-400/5">{t('node_active')}</span>}
                    </h1>
                    {(activeTab === 'chat' || activeTab === 'history') && (
                      <button 
                        onClick={createNewChat}
                        className={`flex items-center justify-center transition-all group rounded-full ${
                          appTheme === 'cyberlife'
                            ? 'bg-sky-500 hover:bg-sky-600 border border-sky-400 text-white px-5 py-2'
                            : appTheme === 'detroit'
                              ? 'bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 px-4 py-2 text-yellow-500'
                              : appTheme === 'sakura'
                                ? 'bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/20 px-4 py-2 text-pink-400'
                                : 'bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-4 py-2 text-red-500/80'
                        } gap-2`}
                      >
                        <Plus size={16} className={`group-hover:rotate-90 transition-transform ${
                          appTheme === 'cyberlife' 
                            ? 'text-white' 
                            : appTheme === 'detroit' 
                              ? 'text-yellow-550' 
                              : appTheme === 'sakura' 
                                ? 'text-pink-400' 
                                : 'text-red-400'
                        }`} />
                        <span className={`text-[10px] font-bold uppercase tracking-widest ${
                          appTheme === 'cyberlife' 
                            ? 'text-white' 
                            : appTheme === 'detroit' 
                              ? 'text-yellow-550' 
                              : appTheme === 'sakura' 
                                ? 'text-pink-400' 
                                : ''
                        }`}>{t('new_chat')}</span>
                      </button>
                    )}
                    {(activeTab === 'dataset' || activeTab === 'labs' || activeTab === 'special-queries') && (
                      <button 
                        onClick={() => setActiveTab('admin')}
                        className={`flex items-center gap-2 px-3 py-1.5 border rounded-full transition-all group ${
                          theme === 'light'
                            ? 'bg-black/5 hover:bg-black/10 text-slate-700 border-black/10'
                            : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                        }`}
                      >
                        <ChevronRight className="rotate-180 shrink-0 text-[#ef4444] font-bold" size={16} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">
                          {language === 'tr' ? 'Yönetici Paneli' : 'Admin Panel'}
                        </span>
                      </button>
                    )}
                  </div>
                </motion.header>
              )}
            </AnimatePresence>

            <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl relative border border-white/5 flex-1 flex flex-col min-h-0">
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
                ) : activeTab === 'dataset' && !isSettingsAuthenticated ? (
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
                      {activeTab === 'settings' ? t('access_restricted_desc') : t('dataset_restricted_desc')}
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
                ) : activeTab === 'admin' ? (
                  <motion.div 
                    key="admin-panel"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    className="p-4 md:p-8 flex-1 flex flex-col justify-center overflow-y-auto custom-scrollbar"
                  >
                    {adminActiveSection === 'menu' ? (
                      <div className="flex flex-col gap-4 max-w-4xl mx-auto w-full">
                        {/* CARD 1: Settings */}
                        <div 
                          onClick={() => setAdminActiveSection('settings')}
                          className={`group cursor-pointer p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all duration-300 border ${
                            theme === 'light'
                              ? 'bg-slate-50/50 border-slate-200 hover:border-red-500/30 hover:shadow-lg hover:shadow-slate-100'
                              : 'bg-white/5 border-white/10 hover:border-red-500/30 hover:bg-white/[0.08]'
                          }`}
                        >
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-colors shrink-0 ${
                            theme === 'light'
                              ? 'bg-red-500/10 text-red-600 border-red-500/20'
                              : 'bg-red-500/15 text-red-400 border-red-500/20'
                          }`}>
                            <Settings size={22} className="group-hover:rotate-45 transition-transform duration-500 shrink-0" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <h4 className={`text-sm font-bold uppercase tracking-wider ${
                                theme === 'light' ? 'text-slate-900' : 'text-white'
                              }`}>{t('nav_settings')}</h4>
                              <span className="text-[10px] uppercase tracking-widest text-[#ef4444] font-semibold flex items-center gap-1">
                                <Lock size={10} />
                                {language === 'tr' ? 'YÖNETİCİ ŞİFRELİ' : 'ADMIN RESTRICTED'}
                              </span>
                            </div>
                            <p className={`text-xs mt-1 leading-relaxed ${
                              theme === 'light' ? 'text-slate-600' : 'text-slate-400'
                            }`}>
                              {language === 'tr' 
                                ? 'YAPAY ZEKA MODEL PARAMETRELERİ: Sistem talimatlarını (instructions), karakteri ve sıcaklık derecesini düzenleyin.' 
                                : 'AI MODEL PARAMETERS: Edit system instructions, prompt persona rules, and model temperature.'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center pt-2 sm:pt-0">
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${
                              theme === 'light' ? 'text-red-600' : 'text-red-400'
                            }`}>{language === 'tr' ? 'AYARLARA GİRİŞ' : 'OPEN COGNITIVE'}</span>
                            <ChevronRight size={14} className="text-red-400 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>
                        </div>

                        {/* CARD 2: Dataset */}
                        <div 
                          onClick={() => setActiveTab('dataset')}
                          className={`group cursor-pointer p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all duration-300 border ${
                            theme === 'light'
                              ? 'bg-slate-50/50 border-slate-200 hover:border-red-500/30 hover:shadow-lg hover:shadow-slate-100'
                              : 'bg-white/5 border-white/10 hover:border-red-500/30 hover:bg-white/[0.08]'
                          }`}
                        >
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-colors shrink-0 ${
                            theme === 'light'
                              ? 'bg-red-500/10 text-red-600 border-red-500/20'
                              : 'bg-red-500/15 text-red-400 border-red-500/20'
                          }`}>
                            <Database size={22} className="shrink-0" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <h4 className={`text-sm font-bold uppercase tracking-wider ${
                                theme === 'light' ? 'text-slate-900' : 'text-white'
                              }`}>{t('nav_dataset')}</h4>
                              <span className="text-[10px] uppercase tracking-widest text-[#ef4444] font-semibold">
                                {t('header_dataset')}
                              </span>
                            </div>
                            <p className={`text-xs mt-1 leading-relaxed ${
                              theme === 'light' ? 'text-slate-600' : 'text-slate-400'
                            }`}>
                              {language === 'tr' 
                                ? 'Eğitim veri setlerini yönetin, sentetik veri örneklerini inceleyin ve dışa aktarın.' 
                                : 'Manage training datasets, inspect synthetic data samples, and export records.'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center pt-2 sm:pt-0">
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${
                              theme === 'light' ? 'text-red-600' : 'text-red-400'
                            }`}>{language === 'tr' ? 'VERİ SETİNİ YÖNET' : 'MANAGE DATASET'}</span>
                            <ChevronRight size={14} className="text-red-400 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>
                        </div>

                        {/* CARD 3: Labs */}
                        <div 
                          onClick={() => setActiveTab('labs')}
                          className={`group cursor-pointer p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all duration-300 border ${
                            theme === 'light'
                              ? 'bg-slate-50/50 border-slate-200 hover:border-red-500/30 hover:shadow-lg hover:shadow-slate-100'
                              : 'bg-white/5 border-white/10 hover:border-red-500/30 hover:bg-white/[0.08]'
                          }`}
                        >
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-colors shrink-0 ${
                            theme === 'light'
                              ? 'bg-red-500/10 text-red-600 border-red-500/20'
                              : 'bg-red-500/15 text-red-400 border-red-500/20'
                          }`}>
                            <FlaskConical size={22} className="shrink-0" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <h4 className={`text-sm font-bold uppercase tracking-wider ${
                                theme === 'light' ? 'text-slate-900' : 'text-white'
                              }`}>{t('labs_title')}</h4>
                              <span className="text-[10px] uppercase tracking-widest text-[#ef4444] font-semibold">
                                {language === 'tr' ? 'DENEYSEL MERKEZ' : 'EXPERIMENTAL CENTER'}
                              </span>
                            </div>
                            <p className={`text-xs mt-1 leading-relaxed ${
                              theme === 'light' ? 'text-slate-600' : 'text-slate-400'
                            }`}>
                              {language === 'tr' 
                                ? 'Nöral düğümler, gelişmiş deneysel araçlar ogeler ve ince ayar süreçlerini yönetin.' 
                                : 'Manage neural nodes, advanced experimental tools, and fine-tuning processes.'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center pt-2 sm:pt-0">
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${
                              theme === 'light' ? 'text-red-600' : 'text-red-400'
                            }`}>{language === 'tr' ? 'LABORATUVARA GİR' : 'OPEN LABS'}</span>
                            <ChevronRight size={14} className="text-red-400 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>
                        </div>

                        {/* CARD 4: Special Queries */}
                        <div 
                          onClick={() => setActiveTab('special-queries')}
                          className={`group cursor-pointer p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all duration-300 border ${
                            theme === 'light'
                              ? 'bg-slate-50/50 border-slate-200 hover:border-red-500/30 hover:shadow-lg hover:shadow-slate-100'
                              : 'bg-white/5 border-white/10 hover:border-red-500/30 hover:bg-white/[0.08]'
                          }`}
                        >
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-colors shrink-0 ${
                            theme === 'light'
                              ? 'bg-red-500/10 text-red-600 border-red-500/20'
                              : 'bg-red-500/15 text-red-400 border-red-500/20'
                          }`}>
                            <HelpCircle size={22} className="shrink-0" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <h4 className={`text-sm font-bold uppercase tracking-wider ${
                                theme === 'light' ? 'text-slate-900' : 'text-white'
                              }`}>{language === 'tr' ? 'ÖZEL SORULAR VE FİLTRELER' : 'SPECIAL PHRASES'}</h4>
                              <span className="text-[10px] uppercase tracking-widest text-[#ef4444] font-semibold">
                                {language === 'tr' ? 'YÖNLENDİRME MANİFOLDU' : 'OVERRIDE PROTOCOLS'}
                              </span>
                            </div>
                            <p className={`text-xs mt-1 leading-relaxed ${
                              theme === 'light' ? 'text-slate-600' : 'text-slate-400'
                            }`}>
                              {language === 'tr' 
                                ? 'Sistem tarafından yakalanacak özel kelime grupları ve tetikleyiciler için mutlak yanıt yönlendirmeleri kurgulayın.' 
                                : 'Configure custom prompt overrides and designated absolute replies for specific trigger phrases.'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center pt-2 sm:pt-0">
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${
                              theme === 'light' ? 'text-red-600' : 'text-red-400'
                            }`}>{language === 'tr' ? 'MANİFOLDU AÇ' : 'MANAGE OVERRIDES'}</span>
                            <ChevronRight size={14} className="text-red-400 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>
                        </div>
                      </div>
                    ) : adminActiveSection === 'settings' && !isAdminSettingsAuthenticated ? (
                      <div className="max-w-md mx-auto w-full p-6 flex flex-col items-center justify-center border border-white/5 bg-[#050510]/95 backdrop-blur-md rounded-2xl text-center">
                        <button 
                          onClick={() => setAdminActiveSection('menu')}
                          className="self-start flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-colors mb-6 cursor-pointer"
                        >
                          <ChevronLeft size={12} />
                          {language === 'tr' ? 'GERİ DÖN' : 'BACK TO MENU'}
                        </button>
                        <div className="w-14 h-14 bg-red-500/10 rounded-full flex items-center justify-center mb-4 border border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.1)]">
                          <Lock className="text-red-400" size={24} />
                        </div>
                        <h3 className="text-sm font-bold text-white mb-2 uppercase tracking-widest">{language === 'tr' ? 'GÜVENLİK KONTROLÜ' : 'SECURITY CHALLENGE'}</h3>
                        <p className="text-slate-400 text-[10px] font-mono mb-6 leading-relaxed uppercase tracking-[0.1em]">
                          {language === 'tr' ? 'AKILLI PARAMETRELER KİLİTLİ. PARAMETRELERİ GÜNCELLEMEK İÇİN ŞİFRE GİRİN.' : 'PROCESSING PARAMS RESTRICTED. DECRYPT ENTRY.'}
                        </p>
                        
                        <div className="w-full space-y-3">
                          <input 
                            type="password"
                            value={adminSettingsPasswordInput}
                            onChange={(e) => {
                              setAdminSettingsPasswordInput(e.target.value);
                              setAdminSettingsPasswordError(false);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                if (adminSettingsPasswordInput === '625462') {
                                  setIsAdminSettingsAuthenticated(true);
                                } else {
                                  setAdminSettingsPasswordError(true);
                                  setAdminSettingsPasswordInput('');
                                }
                              }
                            }}
                            placeholder={t('password_placeholder')}
                            className={`w-full bg-black/45 border ${adminSettingsPasswordError ? 'border-red-500/50' : 'border-white/10'} rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500/50 transition-all font-mono text-center text-white placeholder-slate-700 text-xs`}
                          />
                          {adminSettingsPasswordError && (
                            <p className="text-[9px] text-red-500 font-bold uppercase tracking-widest">{t('password_error')}</p>
                          )}
                          <button 
                            onClick={() => {
                              if (adminSettingsPasswordInput === '625462') {
                                setIsAdminSettingsAuthenticated(true);
                              } else {
                                setAdminSettingsPasswordError(true);
                                setAdminSettingsPasswordInput('');
                              }
                            }}
                            className="w-full py-2.5 bg-gradient-to-br from-red-650 to-rose-650 text-white rounded-xl font-bold text-[9px] uppercase tracking-widest transition-all active:scale-95 cursor-pointer"
                          >
                            {t('btn_login')}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="max-w-2xl mx-auto w-full py-2 text-slate-200">
                        <button 
                          onClick={() => setAdminActiveSection('menu')}
                          className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-colors mb-6 cursor-pointer"
                        >
                          <ChevronLeft size={14} />
                          {language === 'tr' ? 'GERİ DÖN' : 'BACK TO MENU'}
                        </button>

                        <div className={`p-6 rounded-2xl border transition-colors duration-300 ${
                          theme === 'light' ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-[#080812] border-white/5'
                        }`}>
                          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5">
                            <div className="flex items-center gap-2">
                              <Settings size={18} className="text-red-500 animate-pulse" />
                              <h3 className={`text-xs font-bold uppercase tracking-wider ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>
                                {language === 'tr' ? 'AKILLI PARAMETRELER (BİLİŞSEL AYARLAR)' : 'COGNITIVE ADJUSTMENTS'}
                              </h3>
                            </div>
                            {showConfigSuccess && (
                              <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-widest animate-pulse">
                                {language === 'tr' ? 'YAPILANDIRMA KAYDEDİLDİ' : 'CONFIG SYNCHRONIZED'}
                              </span>
                            )}
                          </div>

                          <div className="space-y-4">
                            {/* Preset quick buttons */}
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{language === 'tr' ? 'HIZLI ÖNAYARLAR:' : 'LOAD PRESETS:'}</span>
                              <button 
                                type="button"
                                onClick={() => {
                                  setEditSystemInstruction(KEROXAI_PROFILE_DATA.systemInstruction);
                                  setEditTemperature(KEROXAI_PROFILE_DATA.temperature);
                                }}
                                className="px-2.5 py-1 bg-white/5 border border-white/10 hover:border-red-500/30 text-[9px] font-bold uppercase tracking-widest rounded text-slate-300 hover:text-red-400 transition-all cursor-pointer"
                              >
                                KRX-ONE
                              </button>
                              <button 
                                type="button"
                                onClick={() => {
                                  setEditSystemInstruction(CONNOR_PROFILE_DATA.systemInstruction);
                                  setEditTemperature(CONNOR_PROFILE_DATA.temperature);
                                }}
                                className="px-2.5 py-1 bg-white/5 border border-white/10 hover:border-sky-500/30 text-[9px] font-bold uppercase tracking-widest rounded text-slate-300 hover:text-sky-400 transition-all cursor-pointer"
                              >
                                Connor (RK800)
                              </button>
                            </div>

                            {/* Textarea for System Instructions */}
                            <div className="space-y-1.5">
                              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-450">
                                {language === 'tr' ? 'SİSTEM TALİMATI (SYSTEM INSTRUCTION)' : 'SYSTEM INSTRUCTION / PROMPT'}
                              </label>
                              <textarea 
                                value={editSystemInstruction}
                                onChange={(e) => setEditSystemInstruction(e.target.value)}
                                rows={6}
                                className={`w-full p-3 border rounded-xl text-xs font-sans transition-all focus:outline-none focus:ring-1 ${
                                  theme === 'light'
                                    ? 'bg-white border-slate-200 text-slate-800 focus:ring-red-500 focus:border-red-500'
                                    : 'bg-black/30 border-white/10 text-slate-200 focus:ring-red-500 focus:border-red-500/50'
                                }`}
                                placeholder={language === 'tr' ? 'Yapay zekanın uyması gereken temel sistem talimatını buraya girin...' : 'Enter core prompt instructions...'}
                              />
                            </div>

                            {/* Slider for Temperature */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-450">
                                  {language === 'tr' ? 'SICAKLIK (TEMPERATURE / ENTROPİ)' : 'MODEL TEMPERATURE (REASONING ENTROPY)'}
                                </label>
                                <span className="font-mono text-xs text-red-400 font-bold">{editTemperature.toFixed(2)}</span>
                              </div>
                              <input 
                                type="range"
                                min={0.10}
                                max={1.50}
                                step={0.05}
                                value={editTemperature}
                                onChange={(e) => setEditTemperature(parseFloat(e.target.value))}
                                className="w-full accent-red-500 cursor-pointer"
                              />
                              <div className="flex justify-between text-[8px] text-slate-500 font-mono">
                                <span>{language === 'tr' ? '0.10 (MANTIKLI / DETERMINISTIK)' : '0.10 (LOGICAL / DETERMINISTIC)'}</span>
                                <span>{language === 'tr' ? '1.50 (YARATICI / KAOTİK)' : '1.50 (CREATIVE / CHAOTIC)'}</span>
                              </div>
                            </div>

                            {/* Save button */}
                            <div className="pt-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setPersona({
                                    ...persona,
                                    systemInstruction: editSystemInstruction,
                                    temperature: editTemperature
                                  });
                                  const updatedPersona = {
                                    ...persona,
                                    systemInstruction: editSystemInstruction,
                                    temperature: editTemperature
                                  };
                                  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPersona));

                                  setShowConfigSuccess(true);
                                  setTimeout(() => {
                                    setShowConfigSuccess(false);
                                    setAdminActiveSection('menu');
                                  }, 1500);
                                }}
                                className="w-full py-3 bg-gradient-to-br from-red-650 to-rose-650 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)] text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                              >
                                <Save size={14} />
                                {language === 'tr' ? 'AYARLARI BELLEĞE YAZ VE SENKRONİZE ET' : 'SYNCHRONIZE & COMMIT TO LOCAL MEMORY'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ) : activeTab === 'special-queries' && !isSpecialQueriesAuthenticated ? (
                  <motion.div 
                    key="special-queries-password-prompt"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    className="p-6 md:p-10 flex flex-col items-center justify-center flex-1 min-h-[300px]"
                  >
                    <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.1)]">
                      <ShieldCheck className="text-red-400" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 uppercase tracking-widest text-center">
                      {language === 'tr' ? 'MÜDAHALE SİSTEMİ ERİŞİM KİLİDİ' : 'SPECIAL PHRASES ACCESS RESTRICTED'}
                    </h3>
                    <p className="text-slate-400 text-xs font-mono mb-8 text-center max-w-sm uppercase tracking-tighter leading-relaxed">
                      {language === 'tr' 
                        ? 'Özel sorular ve filtreler sistemini görüntülemek ve düzenlemek için yetkili şifreyi girin.' 
                        : 'Enter the authorized security password to inspect and modify special system query overrides.'}
                    </p>
                    
                    <div className="w-full max-w-xs space-y-4">
                      <div className="relative">
                        <input 
                          type="password"
                          value={specialQueriesPasswordInput}
                          onChange={(e) => {
                            setSpecialQueriesPasswordInput(e.target.value);
                            setSpecialQueriesPasswordError(false);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              if (specialQueriesPasswordInput === '625462') {
                                setIsSpecialQueriesAuthenticated(true);
                              } else {
                                setSpecialQueriesPasswordError(true);
                                setSpecialQueriesPasswordInput('');
                              }
                            }
                          }}
                          placeholder={t('password_placeholder')}
                          className={`w-full bg-[#050510] border ${specialQueriesPasswordError ? 'border-red-500/50' : 'border-white/10'} rounded-xl px-4 py-3 focus:outline-none focus:border-red-500/50 transition-all font-mono text-center text-white placeholder-slate-700`}
                        />
                        {specialQueriesPasswordError && (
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
                          if (specialQueriesPasswordInput === '625462') {
                            setIsSpecialQueriesAuthenticated(true);
                          } else {
                            setSpecialQueriesPasswordError(true);
                            setSpecialQueriesPasswordInput('');
                          }
                        }}
                        className="w-full py-3 bg-gradient-to-br from-red-650 to-rose-600 hover:neon-glow text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95 duration-200"
                      >
                        {t('btn_login')}
                      </button>
                    </div>
                  </motion.div>
                ) : activeTab === 'special-queries' ? (
                  <motion.div
                    key="special-queries"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    className="p-4 md:p-8 flex-1 flex flex-col overflow-y-auto custom-scrollbar"
                  >
                    <div className="max-w-4xl mx-auto w-full">
                      <SpecialQueriesMenu 
                        theme={theme}
                        language={language}
                        queries={specialQueries}
                        onQueriesChange={setSpecialQueries}
                        onBack={() => setActiveTab('admin')}
                      />
                    </div>
                  </motion.div>
                ) : activeTab === 'brain' ? (
                  <motion.div
                    key="brain"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    className="flex-1 flex flex-col overflow-y-auto custom-scrollbar"
                  >
                    <BrainDashboard 
                      theme={theme} 
                      language={language} 
                      t={t} 
                      pulseGridTurbo={pulseGridTurbo} 
                      setPulseGridTurbo={handleSetPulseGridTurbo} 
                      activeProfile={activeProfile}
                      messages={messages}
                    />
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
                        className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-all border ${
                          appTheme === 'cyberlife'
                            ? 'bg-sky-500 hover:bg-sky-600 text-white border-sky-400 font-bold text-[10px] uppercase tracking-widest'
                            : appTheme === 'detroit'
                              ? 'bg-yellow-500 hover:bg-yellow-600 text-black border-yellow-400 font-bold text-[10px] uppercase tracking-widest'
                              : appTheme === 'sakura'
                                ? 'bg-pink-500 hover:bg-pink-600 text-white border-pink-400 font-bold text-[10px] uppercase tracking-widest'
                                : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20'
                        }`}
                      >
                        <Plus size={14} className={appTheme === 'cyberlife' || appTheme === 'sakura' ? 'text-white' : appTheme === 'detroit' ? 'text-black' : ''} />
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
                ) : activeTab === 'settings' ? (
                  <motion.div 
                    key="settings"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="p-4 md:p-6 flex flex-col flex-1 overflow-y-auto custom-scrollbar"
                  >
                    {settingsSubTab === 'menu' ? (
                      <div className="max-w-xl mx-auto w-full py-4 text-slate-200">
                        <div className="mb-6 flex items-center gap-3 border-b border-white/5 pb-3">
                          <Settings className="text-red-500 animate-pulse" size={20} />
                          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                            {language === 'tr' ? 'SİSTEM AYARLARI' : 'SYSTEM CONFIGURATION'}
                          </h2>
                        </div>
                        
                        <div className="space-y-3.5">
                          {/* Option 1: Model Profiles */}
                          <div 
                            onClick={() => setSettingsSubTab('profiles')}
                            className={`group cursor-pointer p-4 rounded-xl flex items-center gap-4 border transition-all duration-300 ${
                              theme === 'light'
                                ? 'bg-slate-50 border-slate-200 hover:border-red-500/30 hover:bg-slate-100'
                                : 'bg-[#080812] border-white/5 hover:border-red-500/30 hover:bg-white/[0.08]'
                            }`}
                          >
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-400/10 border border-red-500/20 text-red-500 shrink-0">
                              <User size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className={`text-xs font-bold uppercase tracking-wider ${theme === 'light' ? 'text-slate-800' : 'text-white'} select-none`}>
                                {language === 'tr' ? 'MODEL PROFİLLERİ' : 'MODEL PROFILES'}
                              </h4>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                {language === 'tr' ? 'Yapay zeka profilini değiştirin (KRX-ONE / Connor)' : 'Switch default profiles between KRX-ONE and Connor'}
                              </p>
                            </div>
                            <ChevronRight size={14} className="text-slate-500 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>

                          {/* Option 2: AI Processing Engine */}
                          <div 
                            onClick={() => setSettingsSubTab('engine')}
                            className={`group cursor-pointer p-4 rounded-xl flex items-center gap-4 border transition-all duration-300 ${
                              theme === 'light'
                                ? 'bg-slate-50 border-slate-200 hover:border-red-500/30 hover:bg-slate-100'
                                : 'bg-[#080812] border-white/5 hover:border-red-500/30 hover:bg-white/[0.08]'
                            }`}
                          >
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-400/10 border border-red-500/20 text-red-500 shrink-0">
                              <Cpu size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h4 className={`text-xs font-bold uppercase tracking-wider ${theme === 'light' ? 'text-slate-800' : 'text-white'} select-none`}>
                                  {language === 'tr' ? 'MOTOR SEÇİMİ' : 'ENGINE SELECTION'}
                                </h4>
                                <span className="text-[7.5px] uppercase tracking-widest text-[#ef4444] font-mono font-bold flex items-center gap-0.5 border border-red-500/20 px-1.5 py-0.5 rounded-md bg-red-500/5">
                                  <Lock size={8} />
                                  {language === 'tr' ? 'ŞİFRELİ' : 'SECURED'}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                {language === 'tr' ? 'Nöral işleme motorunu seçin (Gemini flash-lite, pro, etc.)' : 'Toggle different Gemini models for complex reasoning'}
                              </p>
                            </div>
                            <ChevronRight size={14} className="text-slate-500 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>

                          {/* Option 3: Interface Theme */}
                          <div 
                            onClick={() => setSettingsSubTab('theme')}
                            className={`group cursor-pointer p-4 rounded-xl flex items-center gap-4 border transition-all duration-300 ${
                              theme === 'light'
                                ? 'bg-slate-50 border-slate-200 hover:border-red-500/30 hover:bg-slate-100'
                                : 'bg-[#080812] border-white/5 hover:border-red-500/30 hover:bg-white/[0.08]'
                            }`}
                          >
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-400/10 border border-red-500/20 text-red-500 shrink-0">
                              <Sparkles size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className={`text-xs font-bold uppercase tracking-wider ${theme === 'light' ? 'text-slate-800' : 'text-white'} select-none`}>
                                {language === 'tr' ? 'ARAYÜZ TEMASI' : 'INTERFACE THEME'}
                              </h4>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                {language === 'tr' ? 'Keroxea Originals, Cyberlife, Detroit temaları' : 'Customize app look with visual and glows overrides'}
                              </p>
                            </div>
                            <ChevronRight size={14} className="text-slate-500 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>

                          {/* Option 4: Language Selector */}
                          <div 
                            onClick={() => setSettingsSubTab('language')}
                            className={`group cursor-pointer p-4 rounded-xl flex items-center gap-4 border transition-all duration-300 ${
                              theme === 'light'
                                ? 'bg-slate-50 border-slate-200 hover:border-red-500/30 hover:bg-slate-100'
                                : 'bg-[#080812] border-white/5 hover:border-red-500/30 hover:bg-white/[0.08]'
                            }`}
                          >
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-400/10 border border-red-500/20 text-red-500 shrink-0">
                              <Languages size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className={`text-xs font-bold uppercase tracking-wider ${theme === 'light' ? 'text-slate-800' : 'text-white'} select-none`}>
                                {language === 'tr' ? 'SİSTEM DİLİ' : 'SYSTEM LANGUAGE'}
                              </h4>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                {language === 'tr' ? 'Sistem dilini özelleştirin' : 'Change global response localization rules'}
                              </p>
                            </div>
                            <ChevronRight size={14} className="text-slate-500 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>

                          {/* Option 5: Server Status Telemetry */}
                          <div 
                            onClick={() => setSettingsSubTab('server')}
                            className={`group cursor-pointer p-4 rounded-xl flex items-center gap-4 border transition-all duration-300 ${
                              theme === 'light'
                                ? 'bg-slate-50 border-slate-200 hover:border-red-500/30 hover:bg-slate-100'
                                : 'bg-[#080812] border-white/5 hover:border-red-500/30 hover:bg-white/[0.08]'
                            }`}
                          >
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-400/10 border border-red-500/20 text-red-500 shrink-0">
                              <Terminal size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className={`text-xs font-bold uppercase tracking-wider ${theme === 'light' ? 'text-slate-800' : 'text-white'} select-none`}>
                                {language === 'tr' ? 'SUNUCU DURUMU' : 'SERVER STATUS'}
                              </h4>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                {language === 'tr' ? 'Operasyon hızı, bellek gecikmesi ve sunucu durumu' : 'Aesthetic diagnostics map of core processor nodes'}
                              </p>
                            </div>
                            <ChevronRight size={14} className="text-slate-500 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="max-w-xl mx-auto w-full py-4 text-slate-200">
                        <button 
                          onClick={() => setSettingsSubTab('menu')}
                          className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white transition-colors mb-6 cursor-pointer"
                        >
                          <ChevronLeft size={14} />
                          {language === 'tr' ? 'GERİ DÖN' : 'BACK TO MENU'}
                        </button>

                        {settingsSubTab === 'profiles' ? (
                          <div className={`p-5 rounded-2xl border transition-colors duration-300 ${
                            theme === 'light' ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-[#080812] border-white/5'
                          }`}>
                            <div className="flex items-center gap-2 mb-4">
                              <User size={16} className={activeProfile === 'connor' ? 'text-sky-500' : 'text-red-400'} />
                              <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-400">
                                {language === 'tr' ? 'MODEL PROFİLLERİ' : 'MODEL PROFILES'}
                              </label>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* KRX-ONE Profile */}
                              <button
                                type="button"
                                onClick={() => handleSwitchProfile('keroxai')}
                                className={`group/prof cursor-pointer flex items-center gap-4 p-4 rounded-xl border text-left transition-all duration-300 ${
                                  activeProfile === 'keroxai'
                                    ? 'bg-red-500/10 border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.06)]'
                                    : theme === 'light' 
                                      ? 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-100'
                                      : 'bg-black/20 border-white/5 hover:border-white/10 hover:bg-white/5'
                                }`}
                              >
                                <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]">🔴</span>
                                <div className="flex-1 min-w-0">
                                  <h4 className={`text-xs font-bold uppercase tracking-wider ${activeProfile === 'keroxai' ? 'text-red-400' : (theme === 'light' ? 'text-slate-900' : 'text-white')}`}>
                                    KRX-ONE
                                  </h4>
                                  <p className="text-[10px] text-slate-400 mt-1 leading-normal truncate">
                                    {language === 'tr' ? 'Keroxea Technologies altında geliştirilen soğukkanlı yapay zeka.' : 'Default stoic AI project under Keroxea Technologies.'}
                                  </p>
                                </div>
                              </button>

                              {/* Connor Profile */}
                              <button
                                type="button"
                                onClick={() => handleSwitchProfile('connor')}
                                className={`group/prof cursor-pointer flex items-center gap-4 p-4 rounded-xl border text-left transition-all duration-300 ${
                                  activeProfile === 'connor'
                                    ? 'bg-sky-500/10 border-sky-500/40 shadow-[0_0_15px_rgba(14,165,233,0.15)] shadow-sky-500/10'
                                    : theme === 'light'
                                      ? 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-100'
                                      : 'bg-black/20 border-white/5 hover:border-white/10 hover:bg-white/5'
                                }`}
                              >
                                <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(14,165,233,0.3)]">🔵</span>
                                <div className="flex-1 min-w-0">
                                  <h4 className={`text-xs font-bold uppercase tracking-wider ${activeProfile === 'connor' ? 'text-sky-500' : (theme === 'light' ? 'text-slate-700' : 'text-slate-200')}`}>
                                    Connor (RK800)
                                  </h4>
                                  <p className="text-[10px] text-slate-400 mt-1 leading-normal truncate font-sans">
                                    {language === 'tr' ? 'CyberLife androidi. Analitik, resmi ve yüksek kontrast tema.' : 'CyberLife android. Analytical, formal, high contrast.'}
                                  </p>
                                </div>
                              </button>
                            </div>
                          </div>
                        ) : settingsSubTab === 'engine' ? (
                          <div className={`p-5 rounded-2xl border transition-colors duration-300 ${
                            theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-[#080812] border-white/5'
                          }`}>
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-2">
                                <Cpu size={16} className={activeProfile === 'connor' ? 'text-sky-500' : 'text-red-400'} />
                                <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-400">
                                  {language === 'tr' ? 'YAPAY ZEKA MOTOR SEÇİMİ' : 'AI PROCESSING CORE'}
                                </label>
                              </div>
                              {isEngineUnlocked && (
                                <span className="text-[7.5px] uppercase tracking-widest text-[#ef4444] font-mono font-bold flex items-center gap-1 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                                  <Unlock size={8} /> {language === 'tr' ? 'İŞLEME AÇIK' : 'DECRYPTED'}
                                </span>
                              )}
                            </div>

                            {!isEngineUnlocked ? (
                              <div className="p-6 md:p-10 flex flex-col items-center justify-center border border-white/5 bg-[#050510] rounded-xl text-center">
                                <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center mb-4 border border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.1)]">
                                  <Lock className="text-red-400" size={20} />
                                </div>
                                <h3 className="text-xs font-bold text-white mb-1 uppercase tracking-widest">{language === 'tr' ? 'GÜVENLİK SORGUSU' : 'SECURITY CHALLENGE'}</h3>
                                <p className="text-slate-400 text-[10px] font-mono mb-6 max-w-xs leading-relaxed uppercase tracking-widest">{language === 'tr' ? 'MOTOR AYARLARI KİLİTLİ. ŞİFRE GİRİN.' : 'PROCESSING ENGINE ACCESS IS RESTRICTED'}</p>
                                
                                <div className="w-full max-w-xs space-y-3">
                                  <input 
                                    type="password"
                                    value={enginePasswordInput}
                                    onChange={(e) => {
                                      setEnginePasswordInput(e.target.value);
                                      setEnginePasswordError(false);
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        if (enginePasswordInput === '625462') {
                                          setIsEngineUnlocked(true);
                                        } else {
                                          setEnginePasswordError(true);
                                          setEnginePasswordInput('');
                                        }
                                      }
                                    }}
                                    placeholder={t('password_placeholder')}
                                    className={`w-full bg-black/45 border ${enginePasswordError ? 'border-red-500/50' : 'border-white/10'} rounded-lg px-3 py-2 focus:outline-none focus:border-red-500/50 transition-all font-mono text-center text-white placeholder-slate-750 text-xs`}
                                  />
                                  {enginePasswordError && (
                                    <p className="text-[9px] text-red-500 font-bold uppercase tracking-widest">{t('password_error')}</p>
                                  )}
                                  <button 
                                    onClick={() => {
                                      if (enginePasswordInput === '625462') {
                                        setIsEngineUnlocked(true);
                                      } else {
                                        setEnginePasswordError(true);
                                        setEnginePasswordInput('');
                                      }
                                    }}
                                    className="w-full py-2 bg-gradient-to-br from-red-600 to-rose-600 text-white rounded-lg font-bold text-[9px] uppercase tracking-widest transition-all active:scale-95 cursor-pointer"
                                  >
                                    {t('btn_login')}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 gap-2.5">
                                {[
                                  { 
                                    id: 'gemini-3.1-flash-lite' as const, 
                                    label: 'Gemini 3.1 Flash-Lite', 
                                    badge: language === 'tr' ? 'Optimum Hız & Kararlılık' : 'Optimal Velocity & Balance',
                                    recommended: true, 
                                    icon: <Zap size={14} /> 
                                  },
                                  { 
                                    id: 'gemini-2.0-flash' as const, 
                                    label: 'Gemini 2.0 Flash', 
                                    badge: language === 'tr' ? 'Çoklu Ortam & Standart Motor' : 'Multimodal Agent Core',
                                    recommended: false, 
                                    icon: <Cpu size={14} /> 
                                  },
                                  { 
                                    id: 'gemini-3.1-pro-preview' as const, 
                                    label: 'Gemini 3.1 Pro-Preview', 
                                    badge: language === 'tr' ? 'Gelişmiş Nöral Akıl Yürütme' : 'Advanced Reasoning Engine',
                                    recommended: false, 
                                    icon: <Layers size={14} /> 
                                  },
                                  { 
                                    id: 'gemini-2.5-flash' as const, 
                                    label: 'Gemini 2.5 Flash', 
                                    badge: language === 'tr' ? 'Genel Amaçlı Analiz Altyapısı' : 'General Analysis Infrastructure',
                                    recommended: false, 
                                    icon: <Activity size={14} /> 
                                  },
                                ].map((m) => (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => setSelectedModel(m.id)}
                                    className={`group/model relative w-full p-3 rounded-xl border flex items-center gap-3.5 text-left transition-all duration-300 cursor-pointer ${
                                      selectedModel === m.id
                                        ? (activeProfile === 'connor'
                                            ? 'bg-sky-500/10 border-sky-400/40'
                                            : 'bg-red-500/10 border-red-500/30'
                                          )
                                        : theme === 'light'
                                          ? 'bg-white border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                                          : 'bg-black/20 border-white/5 hover:border-white/10 hover:bg-white/5'
                                    }`}
                                  >
                                    {m.recommended && (
                                      <div className="absolute -top-2 -right-1 bg-emerald-500 text-white text-[7px] font-bold px-1.5 py-0.5 rounded-full border border-emerald-400/50 animate-pulse uppercase tracking-widest z-10">
                                        {language === 'tr' ? 'ÖNERİLEN' : 'RECOMMENDED'}
                                      </div>
                                    )}
                                    <div className={`p-2 rounded-lg transition-all ${
                                      selectedModel === m.id 
                                        ? (activeProfile === 'connor' ? 'bg-sky-500/20 text-sky-500' : 'bg-red-500/20 text-red-400') 
                                        : theme === 'light' ? 'bg-slate-100 text-slate-500' : 'bg-white/5 text-slate-500'
                                    }`}>
                                      {m.icon}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h4 className={`font-bold tracking-widest uppercase text-[9px] truncate ${
                                        selectedModel === m.id 
                                          ? (activeProfile === 'connor' ? 'text-sky-500' : 'text-red-400') 
                                          : theme === 'light' ? 'text-slate-800' : 'text-white'
                                      }`}>
                                        {m.label}
                                      </h4>
                                      <span className="text-[7.5px] text-slate-500 block font-mono mt-0.5 uppercase tracking-wider truncate">
                                        {m.badge}
                                      </span>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : settingsSubTab === 'theme' ? (
                          <div className={`p-5 rounded-2xl border transition-colors duration-300 ${
                            theme === 'light' ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-[#080812] border-white/5'
                          }`}>
                            <div className="flex items-center gap-2 mb-4">
                              <Sparkles size={16} className={appTheme === 'cyberlife' ? 'text-sky-500' : appTheme === 'detroit' ? 'text-yellow-500' : appTheme === 'sakura' ? 'text-pink-400' : 'text-red-400'} />
                              <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-400">
                                {language === 'tr' ? 'ARAYÜZ TEMASI' : 'INTERFACE THEME'}
                              </label>
                            </div>
                            
                            <div className="grid grid-cols-1 gap-3">
                              {/* Keroxea Originals */}
                              <button
                                type="button"
                                onClick={() => setAppTheme('keroxea')}
                                className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-all duration-300 cursor-pointer ${
                                  appTheme === 'keroxea'
                                    ? 'bg-red-500/10 border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.1)]'
                                    : theme === 'light'
                                      ? 'bg-white border-slate-200 hover:bg-slate-100'
                                      : 'bg-black/20 border-white/5 hover:border-white/10 hover:bg-white/5'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-5 h-5 rounded-full bg-red-650 keep-red border border-red-400/50 flex items-center justify-center">
                                    <div className="w-2 h-2 rounded-full bg-black" />
                                  </div>
                                  <span className={`text-[10px] font-bold tracking-wider ${appTheme === 'keroxea' ? 'text-red-400' : 'text-slate-400'}`}>KEROXEA ORIGINALS</span>
                                </div>
                                <span className="text-[7.5px] uppercase font-mono tracking-widest text-[#ef4444] font-bold">PRIMARY KEROXEA</span>
                              </button>

                              {/* CyberLife Theme */}
                              <button
                                type="button"
                                onClick={() => setAppTheme('cyberlife')}
                                className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-all duration-300 cursor-pointer ${
                                  appTheme === 'cyberlife'
                                    ? 'bg-sky-500/10 border-sky-400/40 shadow-[0_0_15px_rgba(14,165,233,0.15)] shadow-sky-500/10'
                                    : theme === 'light'
                                      ? 'bg-white border-slate-200 hover:bg-slate-100'
                                      : 'bg-black/20 border-white/5 hover:border-white/10 hover:bg-white/5'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-5 h-5 rounded-full bg-sky-500 border border-sky-300 flex items-center justify-center">
                                    <div className="w-2 h-2 rounded-full bg-white" />
                                  </div>
                                  <span className={`text-[10px] font-bold tracking-wider ${appTheme === 'cyberlife' ? 'text-sky-500' : 'text-slate-400'}`}>CYBERLIFE</span>
                                </div>
                                <span className="text-[7.5px] uppercase font-mono tracking-widest text-sky-500 font-bold">CYBERNETIC COBALT</span>
                              </button>

                              {/* Detroit Theme */}
                              <button
                                type="button"
                                onClick={() => setAppTheme('detroit')}
                                className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-all duration-300 cursor-pointer ${
                                  appTheme === 'detroit'
                                    ? 'bg-yellow-500/10 border-yellow-500/40 shadow-[0_0_15px_rgba(234,179,8,0.15)]'
                                    : theme === 'light'
                                      ? 'bg-white border-slate-200 hover:bg-slate-100'
                                      : 'bg-black/20 border-white/5 hover:border-white/10 hover:bg-white/5'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-5 h-5 rounded-full bg-yellow-500 border border-yellow-400/50 flex items-center justify-center">
                                    <div className="w-2 h-2 rounded-full bg-black" />
                                  </div>
                                  <span className={`text-[10px] font-bold tracking-wider ${appTheme === 'detroit' ? 'text-yellow-500' : 'text-slate-400'}`}>DETROIT</span>
                                </div>
                                <span className="text-[7.5px] uppercase font-mono tracking-widest text-yellow-500 font-bold">AMBER COMPASS</span>
                              </button>

                              {/* Sakura Theme */}
                              <button
                                type="button"
                                onClick={() => setAppTheme('sakura')}
                                className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-all duration-300 cursor-pointer ${
                                  appTheme === 'sakura'
                                    ? 'bg-pink-500/10 border-pink-400/40 shadow-[0_0_15px_rgba(236,72,153,0.15)] shadow-pink-500/10'
                                    : theme === 'light'
                                      ? 'bg-white border-slate-200 hover:bg-slate-100'
                                      : 'bg-black/20 border-white/5 hover:border-white/10 hover:bg-white/5'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-5 h-5 rounded-full bg-pink-500 border border-pink-450 flex items-center justify-center">
                                    <div className="w-2 h-2 rounded-full bg-white" />
                                  </div>
                                  <span className={`text-[10px] font-bold tracking-wider ${appTheme === 'sakura' ? 'text-pink-400' : 'text-slate-400'}`}>SAKURA</span>
                                </div>
                                <span className="text-[7.5px] uppercase font-mono tracking-widest text-pink-400 font-bold">CHERRY BLOSSOM</span>
                              </button>
                            </div>
                          </div>
                        ) : settingsSubTab === 'language' ? (
                          <div className={`p-5 rounded-2xl border transition-colors duration-300 ${
                            theme === 'light' ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-[#080812] border-white/5'
                          }`}>
                            <div className="flex items-center gap-2 mb-4">
                              <Languages size={16} className={appTheme === 'cyberlife' ? 'text-sky-500' : appTheme === 'detroit' ? 'text-yellow-500' : appTheme === 'sakura' ? 'text-pink-400' : 'text-red-400'} />
                              <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-400">
                                {language === 'tr' ? 'SİSTEM MASASI DİLİ' : 'SYSTEM LOCALIZATION'}
                              </label>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                              {[
                                { code: 'tr' as Language, name: 'Türkçe', flag: '🇹🇷' },
                                { code: 'en' as Language, name: 'English', flag: '🇺🇸' },
                                { code: 'de' as Language, name: 'Deutsch', flag: '🇩🇪' },
                                { code: 'ru' as Language, name: 'Русский', flag: '🇷🇺' },
                                { code: 'gr' as Language, name: 'Ελληνικά', flag: '🇬🇷' },
                                { code: 'ja' as Language, name: '日本語', flag: '🇯🇵' },
                              ].map((lang) => (
                                <button
                                  key={lang.code}
                                  type="button"
                                  onClick={() => setLanguage(lang.code)}
                                  className={`p-2.5 rounded-xl border flex items-center gap-2 transition-all duration-300 cursor-pointer ${
                                    language === lang.code
                                      ? (appTheme === 'cyberlife'
                                          ? 'bg-sky-500/10 border-sky-500/40 text-sky-600'
                                          : appTheme === 'detroit'
                                            ? 'bg-yellow-500/10 border-yellow-500/40 text-yellow-500'
                                            : appTheme === 'sakura'
                                              ? 'bg-pink-500/10 border-pink-500/45 text-pink-400'
                                              : 'bg-red-500/10 border-red-500/40 text-red-400'
                                        )
                                      : theme === 'light'
                                        ? 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100'
                                        : 'bg-black/20 border-white/5 text-slate-300 hover:border-white/10 hover:bg-white/5'
                                  }`}
                                >
                                  <span className="text-sm">{lang.flag}</span>
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">{lang.name}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className={`p-5 rounded-2xl border transition-colors duration-300 ${
                            theme === 'light' ? 'bg-slate-50 border-slate-200' : 'bg-[#080812] border-white/5'
                          }`}>
                            <div className="flex items-center gap-2 mb-4">
                              <Terminal size={16} className={activeProfile === 'connor' ? 'text-sky-500' : 'text-red-400'} />
                              <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-400">
                                {language === 'tr' ? 'TELEMETRİ & SUNUCU DURUM' : 'SYSTEM TELEMETRY & LIVE SERVER STATUS'}
                              </label>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              {[
                                { 
                                  label: language === 'tr' ? 'KEROXEA CORES' : 'KEROXEA CORES', 
                                  status: language === 'tr' ? 'AKTİF / OK' : 'ONLINE / OK', 
                                  colorText: 'text-emerald-500', 
                                  bgColorClass: 'bg-emerald-500/10 border-emerald-500/20',
                                  glow: 'shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                                },
                                { 
                                  label: language === 'tr' ? 'GÜVELİK KATMANI' : 'FIREWALL PROTOCOL', 
                                  status: language === 'tr' ? 'GÜVENLİ SHA-512' : 'SECURE SHA-512', 
                                  colorText: 'text-emerald-500', 
                                  bgColorClass: 'bg-emerald-500/10 border-emerald-500/20',
                                  glow: 'shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                                },
                                { 
                                  label: language === 'tr' ? 'NÖRAL BAĞLANTI' : 'NEURAL SHIELD BRIDGE', 
                                  status: activeProfile === 'connor' ? 'CYBERLIFE SYNC' : 'NEURAL SECURE', 
                                  colorText: activeProfile === 'connor' ? 'text-sky-500' : 'text-red-400', 
                                  bgColorClass: activeProfile === 'connor' ? 'bg-sky-500/10 border-sky-500/20' : 'bg-red-500/10 border-red-500/20',
                                  glow: activeProfile === 'connor' ? 'shadow-[0_0_10px_rgba(14,165,233,0.15)]' : 'shadow-[0_0_10px_rgba(239,68,68,0.15)]'
                                },
                                { 
                                  label: language === 'tr' ? 'RESEPSİYON HAFIZA' : 'NVME CACHE', 
                                  status: 'CAPACITY: 98.4%', 
                                  colorText: theme === 'light' ? 'text-slate-700' : 'text-slate-400', 
                                  bgColorClass: theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/10'
                                },
                                { 
                                  label: language === 'tr' ? 'BİLİŞSEL GECİKME' : 'COGNITIVE TRANSFER', 
                                  status: '1.8ms LATENCY', 
                                  colorText: 'text-emerald-400', 
                                  bgColorClass: 'bg-emerald-500/5 border-emerald-500/10'
                                },
                                { 
                                  label: language === 'tr' ? 'AKTİF NÖRAN MATRİS' : 'ACTIVE NODES MAP', 
                                  status: '32 CORE MATRIX', 
                                  colorText: activeProfile === 'connor' ? 'text-sky-500' : 'text-red-400', 
                                  bgColorClass: theme === 'light' ? 'bg-slate-100 border-slate-200' : 'bg-white/5 border-white/10'
                                },
                              ].map((metric, i) => (
                                <div 
                                  key={i} 
                                  className={`p-3 rounded-xl border flex flex-col justify-between transition-all duration-300 ${metric.bgColorClass} ${metric.glow || ''}`}
                                >
                                  <span className="text-[7.5px] uppercase tracking-widest text-[#888888] font-mono font-bold leading-normal">{metric.label}</span>
                                  <span className={`text-[9.5px] uppercase font-mono font-black tracking-widest mt-1.5 ${metric.colorText}`}>{metric.status}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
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
                    className="flex flex-col flex-1 min-h-0 overflow-hidden"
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
                              <div className={`inline-block px-5 py-4 rounded-xl font-sans leading-relaxed max-w-full ${
                                msg.role === 'user' 
                                  ? 'bg-red-600 text-white rounded-tr-none shadow-[0_4px_15px_rgba(239,68,68,0.3)]' 
                                  : 'bg-[#050510] border border-white/5 text-slate-200 rounded-tl-none shadow-xl'
                              }`}>
                                {msg.role === 'user' ? (
                                  <p className="text-sm font-medium whitespace-pre-wrap text-left leading-relaxed">{msg.content}</p>
                                ) : (
                                  <TypewriterText text={msg.content} animate={!!msg.animate} />
                                )}
                              </div>

                              <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mt-1.5 px-1`}>
                                <button
                                  onClick={() => handleCopyText(msg.content, i)}
                                  className="flex items-center gap-1.5 text-slate-500 hover:text-red-400 active:scale-95 transition-all text-[9.5px] uppercase tracking-widest font-mono select-none"
                                >
                                  {copiedIndex === i ? (
                                    <>
                                      <Check size={11} className="text-emerald-500" />
                                      <span className="text-emerald-400 font-bold">{t('copied')}</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={11} />
                                      <span>{t('copy_text')}</span>
                                    </>
                                  )}
                                </button>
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

                    <div className="p-4 md:p-6 border-t border-white/5 bg-[#080812] shrink-0">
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
                    <h2 className="text-xl font-bold text-white uppercase tracking-widest">
                      {pendingModel ? "YETKİLENDİRME GEREKLİ" : t('label_select_model')}
                    </h2>
                    <p className="text-[10px] text-slate-500 font-mono tracking-tighter uppercase italic">
                      {pendingModel ? "SECURE_GATEWAY_AUTHENTICATION" : "ENGINE_CONFIGURATION_INTERFACE"}
                    </p>
                  </div>
                </div>
              </div>
              
              {pendingModel ? (
                <div className="p-8 flex flex-col items-center justify-center space-y-6 bg-black/20 min-h-[300px]">
                  <div className="text-center space-y-2">
                    <p className="text-[11px] font-mono text-slate-400 uppercase tracking-widest">
                      {t('engine_selected_label')}
                    </p>
                    <h3 className="text-lg font-bold text-red-400 uppercase tracking-widest">
                      {pendingModel.label}
                    </h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto leading-normal">
                      {t('engine_auth_desc')}
                    </p>
                  </div>

                  <div className="w-full max-w-xs space-y-2">
                    <input 
                      type="password"
                      placeholder="••••••"
                      value={modelSelectedPassword}
                      onChange={(e) => {
                        setModelSelectedPassword(e.target.value);
                        setModelPasswordError(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleCheckModelPassword();
                        }
                      }}
                      className={`w-full bg-[#020205] border ${
                        modelPasswordError 
                          ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' 
                          : 'border-white/10 focus:border-red-500/50'
                      } rounded-xl py-3 px-4 text-center text-sm font-mono text-white tracking-[0.3em] font-bold focus:outline-none transition-all placeholder-slate-700`}
                      autoFocus
                    />
                    {modelPasswordError && (
                      <p className="text-[9px] font-mono font-bold text-red-500 text-center uppercase tracking-wider animate-pulse">
                        {t('engine_invalid_code')}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 w-full max-w-xs pt-2">
                    <button
                      onClick={handleCheckModelPassword}
                      className="w-full py-3 bg-gradient-to-br from-red-600 to-rose-600 hover:neon-glow text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all shadow-md active:scale-95"
                    >
                      {t('engine_confirm')}
                    </button>
                    <button
                      onClick={() => {
                        setPendingModel(null);
                        setModelSelectedPassword('');
                        setModelPasswordError(false);
                      }}
                      className="w-full py-3 bg-white/5 hover:bg-white/10 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all border border-white/5"
                    >
                      {t('engine_close')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-6 flex flex-col gap-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
                  {/* Bilişsel Merkez (Cognitive Center) at the very top */}
                  <div 
                    onClick={() => {
                      setActiveTab('brain');
                      setShowModelModal(false);
                    }}
                    className={`group cursor-pointer p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                      activeTab === 'brain'
                        ? 'bg-red-500/10 border-red-500/40 shadow-[inset_0_0_20px_rgba(239,68,68,0.05)]'
                        : 'bg-white/5 border-white/10 hover:border-red-500/20 hover:bg-red-500/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-red-400/15 text-red-400 rounded-xl group-hover:bg-red-500/2 transition-all border border-red-500/10">
                        <Brain size={22} className="animate-pulse" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs uppercase tracking-wider text-white group-hover:text-red-400 transition-colors">
                          {language === 'tr' ? 'BİYOKOMPONENT KONTROL SİSTEMİ' : 'BIO-COMPONENTS CONTROL SYSTEM'}
                        </h4>
                        <p className="text-[10px] text-slate-450 mt-1">
                          {language === 'tr' ? 'Android biyo-sensör kalibrasyonunu, mavi kan pompası hızını ve LED durumunu yapılandırın.' : 'Configure android bio-sensor calibrations, thirium pump velocity and cranial LED feedback.'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[8px] font-mono px-2 py-1 rounded border bg-red-500/10 border-red-500/30 text-red-400 group-hover:border-red-500/50 uppercase tracking-widest shrink-0">
                      {language === 'tr' ? 'MERKEZE GİT →' : 'GOTO HUB →'}
                    </span>
                  </div>

                  <div className="h-px bg-white/5"></div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { id: 'gemini-3.1-flash-lite', label: t('model_31lite'), desc: t('model_31lite_desc'), icon: <Cpu size={20} className="text-blue-400" />, badge: 'LITE-3.1', recommended: true },
                      { id: 'gemini-2.0-flash', label: t('model_2flash'), desc: t('model_2flash_desc'), icon: <Sparkles size={20} className="text-pink-400" />, badge: 'NEXT-GEN' },
                      { id: 'gemini-3.1-pro-preview', label: t('model_31pro'), desc: t('model_31pro_desc'), icon: <Rocket size={20} className="text-purple-400" />, badge: 'ELITE-3.1' },
                      { id: 'gemini-2.5-flash', label: t('model_31flash'), desc: t('model_31flash_desc'), icon: <Zap size={20} className="text-amber-400" />, badge: 'SMART-3.1' }
                    ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        setPendingModel(m);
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
                </div>
              )}

              <div className="p-6 border-t border-white/5 bg-black/40 flex justify-end">
                {pendingModel ? (
                  <button 
                    onClick={() => {
                      setPendingModel(null);
                      setModelSelectedPassword('');
                      setModelPasswordError(false);
                      setShowModelModal(false);
                    }}
                    className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold text-[10px] uppercase tracking-[0.2em] border border-white/5 transition-all flex items-center gap-2"
                  >
                    <X size={12} className="text-red-500" />
                    CLOSE
                  </button>
                ) : (
                  <button 
                    onClick={() => setShowModelModal(false)}
                    className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold text-[10px] uppercase tracking-[0.2em] border border-white/5 transition-all flex items-center gap-2"
                  >
                    <Square size={12} fill="currentColor" className="text-red-500" />
                    {t('btn_close')}
                  </button>
                )}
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
                  <X size={14} className="text-red-500" />
                  {t('btn_close')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dynamic Hazard Ribbon Footer */}
      <footer className={`h-11 overflow-hidden relative border-t font-mono text-[10px] uppercase font-black flex items-center select-none z-40 transition-colors duration-300 ${
        activeProfile === 'connor'
          ? 'bg-sky-500/10 border-sky-500/20 text-sky-600'
          : 'bg-red-950/20 border-red-500/20 text-red-500'
      }`}>
        <div className="w-full flex items-center overflow-hidden py-1">
          <div className="animate-marquee whitespace-nowrap flex items-center gap-12 font-bold tracking-[0.2em] text-[11px]">
            {Array(16).fill("KEROXEA TECHNOLOGIES").map((text, idx) => (
              <span key={idx} className="flex items-center gap-12 shrink-0">
                <span>{text}</span>
                <span className={activeProfile === 'connor' ? "text-sky-450/40" : "text-red-500/40"}>▲</span>
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

function NavButton({ active, onClick, icon, label, isExpanded = false, theme = 'dark', activeProfile = 'keroxai' }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string, isExpanded?: boolean, theme?: string, activeProfile?: string }) {
  const isConnor = activeProfile === 'connor';
  return (
    <button 
      onClick={onClick}
      className={`group relative rounded-full transition-all duration-300 flex items-center ${
        isExpanded 
          ? 'w-full px-4 py-2.5 gap-3 justify-start' 
          : 'p-2.5 justify-center w-11 h-11'
      } ${
        active 
          ? (isConnor
              ? 'bg-sky-500 text-white shadow-lg shadow-sky-550/30'
              : 'bg-gradient-to-br from-red-600 to-rose-600 text-white shadow-lg shadow-red-500/40 neon-glow')
          : theme === 'light'
            ? 'bg-black/5 text-slate-700 hover:text-black hover:bg-black/10 border border-black/5'
            : 'bg-white/5 text-slate-500 hover:text-slate-300 hover:bg-white/10'
      }`}
    >
      <div className={`shrink-0 ${active ? 'text-white' : theme === 'light' ? 'text-slate-700 group-hover:text-black' : 'text-slate-500 group-hover:text-slate-300'} transition-colors`}>{icon}</div>
      {isExpanded ? (
        <span className={`text-xs font-bold uppercase tracking-wider transition-colors truncate ${
          active 
            ? 'text-white' 
            : theme === 'light' 
              ? 'text-slate-800 group-hover:text-black' 
              : 'text-slate-300 group-hover:text-white'
        }`}>
          {label}
        </span>
      ) : (
        <span className={`absolute left-16 text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all border shadow-2xl whitespace-nowrap z-[60] ${
          theme === 'light' ? 'bg-white text-black border-slate-200 shadow-xl' : 'bg-[#080812] text-white border-white/10 shadow-2xl'
        }`}>
          {label}
        </span>
      )}
      {active && (
        <motion.div 
          layoutId="activeNav"
          className={`absolute inset-0 rounded-full -z-10 ${
            isConnor ? 'bg-sky-500' : 'bg-gradient-to-br from-red-600 to-rose-600'
          }`}
        />
      )}
    </button>
  );
}

