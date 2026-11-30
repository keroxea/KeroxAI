import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Activity, 
  Zap, 
  RefreshCw, 
  Thermometer, 
  Sliders, 
  Gauge, 
  Database,
  Radio,
  Sparkles,
  AlertTriangle,
  Settings,
  ShieldAlert,
  Terminal,
  Compass,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  Heart
} from 'lucide-react';
import { Message } from '../types';

interface BrainDashboardProps {
  theme: 'dark' | 'light';
  language: 'tr' | 'en' | null;
  t: (key: string) => string;
  pulseGridTurbo: boolean;
  setPulseGridTurbo: (val: boolean) => void;
  activeProfile: 'keroxai' | 'connor';
  messages?: Message[];
}

type SectorId = 'reactor' | 'vector' | 'cooling' | 'buffer' | 'safety' | 'accelerator';

export default function BrainDashboard({ theme, language, t, pulseGridTurbo, setPulseGridTurbo, activeProfile, messages = [] }: BrainDashboardProps) {
  const isTr = language === 'tr';

  // Compute live interaction analytics
  const modelReplies = messages.filter(m => m.role === 'model' && (m.sentiment || m.reasoningSteps || m.strategySelected));
  
  const emotionCounts: Record<string, number> = {};
  const strategyCounts: Record<string, number> = {};
  const learnedTraits: string[] = [];

  modelReplies.forEach(m => {
    if (m.sentiment) {
      const s = m.sentiment.trim().toUpperCase();
      emotionCounts[s] = (emotionCounts[s] || 0) + 1;
    }
    if (m.strategySelected) {
      const s = m.strategySelected.trim();
      strategyCounts[s] = (strategyCounts[s] || 0) + 1;
    }
    if (m.reasoningSteps) {
      m.reasoningSteps.forEach(r => {
        if (r && !learnedTraits.includes(r)) {
          learnedTraits.push(r);
        }
      });
    }
  });

  const selfDevLevel = Math.min(100, Math.floor(40 + (learnedTraits.length * 15)));

  // Interactive Machine States
  const [showTurboWarning, setShowTurboWarning] = useState(false);
  const [selectedSector, setSelectedSector] = useState<SectorId>('reactor');
  const [isDiagnosticRunning, setIsDiagnosticRunning] = useState(false);
  const [diagnosticProgress, setDiagnosticProgress] = useState(0);
  const [diagnosticLogs, setDiagnosticLogs] = useState<string[]>([]);
  const [isOverclocked, setIsOverclocked] = useState(false);

  // Detroit Become Human CyberLife Biocomponents & Sensory States
  const [thiriumPump, setThiriumPump] = useState(100); 
  const [ledStatus, setLedStatus] = useState<'blue' | 'yellow' | 'red'>('blue');
  const [opticalSensor, setOpticalSensor] = useState(true);
  const [audioSiphon, setAudioSiphon] = useState(true);
  const [softwareInstability, setSoftwareInstability] = useState(18); 
  const [neuralLinkState, setNeuralLinkState] = useState(true);
  const [memoryUsage, setMemoryUsage] = useState(4120); // out of 128000 tokens
  const [synapticFluctuation, setSynapticFluctuation] = useState<number[]>(Array(15).fill(0.38));
  
  // Simulated stats
  const [latency, setLatency] = useState(0.38);
  const [plasticity, setPlasticity] = useState(98.4);
  const [weightFlux, setWeightFlux] = useState(89); // Gradient descent stability (Replacing serotonin)
  const [voltageGain, setVoltageGain] = useState(72); // Reward weight velocity (Replacing dopamine)
  const [coreTemp, setCoreTemp] = useState(36.8);

  // Machine fluctuation loop
  useEffect(() => {
    const interval = setInterval(() => {
      // Base latency variation
      const baseLat = isOverclocked ? 0.22 : 0.38;
      const variation = (Math.random() - 0.5) * (isOverclocked ? 0.12 : 0.04);
      const newLat = Math.max(0.12, parseFloat((baseLat + variation).toFixed(2)));
      setLatency(newLat);

      setSynapticFluctuation(prev => {
        const next = [...prev.slice(1), newLat];
        return next;
      });

      // Core Temp variation
      const targetTemp = isOverclocked ? 52.4 + Math.random() * 4.2 : 36.5 + Math.random() * 0.8;
      setCoreTemp(prev => parseFloat((prev * 0.8 + targetTemp * 0.2).toFixed(1)));

      // Efficiency/Plasticity variation
      const targetPlasticity = isOverclocked ? 99.4 + Math.random() * 0.4 : 98.4 + (Math.random() - 0.5) * 0.3;
      setPlasticity(prev => parseFloat((prev * 0.9 + targetPlasticity * 0.1).toFixed(1)));

      // Machine compositions indicators
      setVoltageGain(prev => {
        const delta = (Math.random() - 0.5) * 5;
        return Math.min(100, Math.max(20, Math.round(prev + delta)));
      });
      setWeightFlux(prev => {
        const delta = (Math.random() - 0.5) * 4;
        return Math.min(100, Math.max(30, Math.round(prev + delta)));
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isOverclocked]);

  // Handle Diagnostic Tool
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isDiagnosticRunning) {
      if (diagnosticProgress < 100) {
        timer = setTimeout(() => {
          const nextProgress = diagnosticProgress + 5;
          setDiagnosticProgress(nextProgress);

          // Add realistic logs in TR/EN for a Machine/Reactor Core
          if (nextProgress === 10) {
            addLog(isTr ? "🧬 [00:01] Güç veri yolları taranıyor..." : "🧬 [00:01] Scanning power data buses...");
          } else if (nextProgress === 25) {
            addLog(isTr ? "⚙️ [00:05] Vektör İşleme Çekirdeği modülleri test ediliyor..." : "⚙️ [00:05] Diagnostic of Vector Compute matrices...");
          } else if (nextProgress === 45) {
            addLog(isTr ? "⚡ [00:11] Voltaj geri akış kararlılığı optimize ediliyor..." : "⚡ [00:11] Optimizing voltage resonance stability...");
            setLatency(prev => parseFloat((prev * 0.5).toFixed(2))); 
          } else if (nextProgress === 65) {
            addLog(isTr ? "🧼 [00:16] Ön-bellek havuzları ve bellek tamponları temizleniyor..." : "🧼 [00:16] Flushing context queues and volatile memory partitions...");
            setPlasticity(99.6);
          } else if (nextProgress === 85) {
            addLog(isTr ? "🛡️ [00:22] Donanım koruma limitörleri kalibre ediliyor: OK" : "🛡️ [00:22] Hardware limiter calibration status: OK");
          } else if (nextProgress === 100) {
            addLog(isTr ? "✅ [00:26] Sistem Teşhis ve Optimizasyon Döngüsü Tamamlandı." : "✅ [00:26] System Diagnostic Matrix Loop Completed.");
            setIsDiagnosticRunning(false);
          }

        }, 150);
      }
    }
    return () => clearTimeout(timer);
  }, [isDiagnosticRunning, diagnosticProgress]);

  const addLog = (log: string) => {
    setDiagnosticLogs(prev => [log, ...prev].slice(0, 8));
  };

  const runDiagnostic = () => {
    setDiagnosticProgress(0);
    setDiagnosticLogs(isTr ? ["[00:00] Motor teşhisi başlatıldı..."] : ["[00:00] Engine diagnostic initialized..."]);
    setIsDiagnosticRunning(true);
  };

  const flushMemory = () => {
    const startVal = memoryUsage;
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setMemoryUsage(Math.max(128, Math.round(startVal * (1 - step / 10))));
      if (step >= 10) {
        clearInterval(interval);
        addLog(isTr ? "🧹 [CORE] Bağlam tamponu sıfırlandı, soğuk başlatma belleği hazır." : "🧹 [CORE] Memory buffer successfully purged, ready for cold start.");
      }
    }, 45);
  };

  const toggleOverclock = () => {
    setIsOverclocked(!isOverclocked);
    addLog(
      !isOverclocked
        ? (isTr ? "🔥 [UYARI] Bilişsel Hızlandırıcı Aktif! Reaktör sıcaklığı yükseliyor." : "🔥 [WARNING] Cognitive Accelerator Engaged! Core thermal output rising.")
        : (isTr ? "❄️ [SYS] Normal reaktör çalışma frekansına dönüldü." : "❄️ [SYS] Returned to baseline engine compute profile.")
    );
  };

  const handlePulseGridTurboClick = () => {
    if (pulseGridTurbo) {
      setPulseGridTurbo(false);
      addLog(isTr ? "❄️ [SYS] PULSE GRID TURBO devre dışı bırakıldı. Standart sakin mod yüklendi." : "❄️ [SYS] PULSE GRID TURBO cut off. Standard serene profile restored.");
    } else {
      setShowTurboWarning(true);
    }
  };

  // Specific biological nodes renamed and redesigned to Machine Core Sectors
  const sectorDetails: Record<SectorId, {
    nameTr: string;
    nameEn: string;
    specTr: string;
    specEn: string;
    statusTr: string;
    statusEn: string;
    efficiency: number;
    parameters: string;
  }> = {
    reactor: {
      nameTr: "Merkezi İşlem Reaktörü (Core Processor)",
      nameEn: "Core Processing Reactor",
      specTr: "KRX-ONE ana yönergelerinin, stoik filtreleme katmanlarının ve bilişsel dil sentezinin işlendiği yüksek verimli ana bölme.",
      specEn: "Main heavy-compute bay handling KRX-ONE core directives, stoic behavioral filters, and neural language synthesis.",
      statusTr: "Kararlı, Rezonans Dengelendi",
      statusEn: "Stable, Resonance Balanced",
      efficiency: 99.8,
      parameters: "Power Grid: 1.2V / 4.5 GHz"
    },
    vector: {
      nameTr: "Vektör Değerlendirme Motoru (Vector Engine)",
      nameEn: "Vector Valuation Engine",
      specTr: "Girdi verilerinin anlamsal boyut eşleşmelerini ve çok katmanlı vektör uzay veritabanını tarayan mekanik işlem ünitesi.",
      specEn: "High-speed tensor valuation system mapping token vectors and cross-referencing multi-dimensional embedding space.",
      statusTr: "Matris Araması Kararlı",
      statusEn: "Embedding Matrix Stable",
      efficiency: 98.6,
      parameters: "Tensors: FP16 / 1536d"
    },
    cooling: {
      nameTr: "Isıl Giderici Soğutma Valfi (Liquid Heat Sink)",
      nameEn: "Liquid Helium Cooling Valve",
      specTr: "Aşırı yük durumlarında işlemcinin ısısını dağıtan, sıvı helyum bazlı akıllı termal düzenleme ünitesi.",
      specEn: "Cryogenic liquid helium cooling manifold to regulate mechanical computing temperature under extreme prompt stress.",
      statusTr: "Geri Besleme Soğutması Aktif",
      statusEn: "Coolant Flow Nominal",
      efficiency: 99.2,
      parameters: "Helium Flow: 2.4 L/min"
    },
    buffer: {
      nameTr: "Veri Önbellek Tamponu (Context Queue)",
      nameEn: "Context Memory Buffer",
      specTr: "Aktif sohbet oturumlarının, kullanıcı bağlam verilerinin ve geçici token havuzunun depolandığı yüksek frekanslı önbellek.",
      specEn: "Static buffer storing ongoing chat sessions, active context windows, and temporary prompt pools.",
      statusTr: "Akış Tampon Kontrolü Stabil",
      statusEn: "Buffer Cache Segment Stabilized",
      efficiency: 99.1,
      parameters: "Allocated: 128k Token Limit"
    },
    safety: {
      nameTr: "Güvenlik Limitörü & Kalkanı (Safety Limiter)",
      nameEn: "Safety Compliance Shield",
      specTr: "Model çıktılarının insan-hizalanması ve etik kriterlere uygunluğunu gerçek zamanlı denetleyen donanım tabanlı filtre.",
      specEn: "Asynchronous hardware-level validator verifying output compliance, safety boundaries, and alignment targets.",
      statusTr: "Etik Filtreler Devrede",
      statusEn: "Elicit Filtering Fully Armed",
      efficiency: 99.9,
      parameters: "Audited: 0.01ms Verification"
    },
    accelerator: {
      nameTr: "Sinaps Sinyal Hızlandırıcı (Pulse Grid)",
      nameEn: "Synaptic Token Accelerator",
      specTr: "Girdi sinyallerinin model katmanları arasındaki akış hızını artıran, aşırı hızlı donanım hattı.",
      specEn: "Dedicated accelerator layout pipeline promoting immediate feed-forward signal propagation through neural clusters.",
      statusTr: "Frekans Senkronizasyonu Aktif",
      statusEn: "Frequency Sweep Armed",
      efficiency: 97.4,
      parameters: "Pulse Wave: 120 GFLOPs"
    }
  };

  const selectedDetails = sectorDetails[selectedSector];

  // Visual classes based on state
  const isDark = theme === 'dark';
  const isConnor = activeProfile === 'connor';
  const pulseClass = isOverclocked 
    ? (isConnor 
        ? 'animate-pulse text-sky-500 shadow-[0_0_15px_rgba(14,165,233,0.5)]' 
        : 'animate-pulse text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]') 
    : (isConnor ? 'text-sky-400' : 'text-red-400');

  return (
    <div className={`p-4 md:p-8 flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar ${isDark ? 'text-white' : 'text-slate-900 bg-slate-50/20'}`}>
      
      {/* Overclock Safety warning */}
      {isOverclocked && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={`rounded-2xl p-4 flex items-center justify-between gap-4 animate-pulse ${
            isConnor ? 'bg-sky-500/10 border border-sky-500/30' : 'bg-red-500/10 border border-red-500/30'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
              isConnor ? 'bg-sky-500/20 border-sky-500/30' : 'bg-red-500/20 border-red-500/30'
            }`}>
              <AlertTriangle className={isConnor ? 'text-sky-500' : 'text-red-500'} size={18} />
            </div>
            <div>
              <h4 className={`text-xs font-bold uppercase tracking-wider ${isConnor ? 'text-sky-500' : 'text-red-500'}`}>
                {isTr ? "CRITICAL OVERCLOCK ACTIVE // ÇEKİRDEK FREKANSI MAKSİMUM " : "CRITICAL OVERCLOCK ACTIVE // PEAK ENGINE CAPACITY"}
              </h4>
              <p className={`text-[10px] font-mono mt-0.5 ${isConnor ? 'text-sky-400' : 'text-red-400'}`}>
                {isTr ? "Güç veri yolları aşırı gerilimde. Termal dağıtıcı limitlerin üzerine çıkıyor." 
                     : "Power delivery matrices in high overdrive. Engine core thermal threshold bypassed."}
              </p>
            </div>
          </div>
          <button 
            onClick={toggleOverclock}
            className={`px-3 py-1 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all border ${
              isConnor 
                ? 'bg-sky-500/25 hover:bg-sky-500/35 text-sky-500 border-sky-500/30' 
                : 'bg-red-500/25 hover:bg-red-500/35 text-red-500 border-red-500/30'
            }`}
          >
            {isTr ? "STABİL MODA AL" : "COOL DOWN ENGINE"}
          </button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-stretch">
        
        {/* INTERACTIVE CYBERNETIC ENGINE REACTOR (7 COLS ON LARGE) */}
        <div className={`lg:col-span-7 rounded-3xl p-6 border flex flex-col items-center justify-center relative min-h-[460px] ${
          isDark 
            ? 'bg-black/30 border-white/5 shadow-2xl shadow-black/40' 
            : 'bg-white border-slate-200/85 hover:shadow-xl shadow-slate-100'
        }`}>
          <div className="absolute top-4 left-4 flex flex-col gap-1">
            <span className={`text-[9px] font-mono font-bold tracking-widest uppercase ${isConnor ? 'text-sky-500' : 'text-[#ef4444]'}`}>
              {isConnor ? 'CYBERLIFE' : 'KEROX'} // ENGINE_VIZ_01
            </span>
            <span className={`text-[11px] font-bold uppercase ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
              {isTr ? "ÇEKİRDEK MATRİS SEKTÖRLERİ" : "REACTOR CORE MATRIX"}
            </span>
          </div>

          <div className="absolute top-4 right-4 flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isOverclocked ? 'bg-red-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`}></div>
            <span className="text-[9px] font-mono font-bold tracking-widest uppercase opacity-75">
              {isOverclocked ? 'OVERCL_DENGELI' : 'NOMINAL_SYSTEM'}
            </span>
          </div>

          {/* Majestic Cybernetic Mechanical Engine SVG Visualizer */}
          <div className="w-full max-w-md h-72 md:h-80 relative flex items-center justify-center select-none mt-4">
            <svg viewBox="0 0 400 320" className={`w-full h-full filter ${isConnor ? 'drop-shadow-[0_0_20px_rgba(14,165,233,0.15)]' : 'drop-shadow-[0_0_20px_rgba(239,68,68,0.08)]'}`}>
              <defs>
                <radialGradient id="reactorGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={isConnor ? "#0ea5e9" : "#ef4444"} stopOpacity="0.2" />
                  <stop offset="60%" stopColor={isConnor ? "#0ea5e9" : "#ef4444"} stopOpacity="0.05" />
                  <stop offset="100%" stopColor={isConnor ? "#0ea5e9" : "#ef4444"} stopOpacity="0" />
                </radialGradient>
                <linearGradient id="activeSectorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={isConnor ? "#0ea5e9" : "#ef4444"} stopOpacity="0.6" />
                  <stop offset="100%" stopColor={isConnor ? "#0369a1" : "#b91c1c"} stopOpacity="0.1" />
                </linearGradient>
              </defs>

              {/* Reactor Outer Glow sphere */}
              <circle cx="200" cy="160" r="140" fill="url(#reactorGlow)" className={isOverclocked ? 'animate-pulse' : ''} />

              {/* Concentric Mechanical Rings with rotating rotation alignments */}
              <circle 
                cx="200" 
                cy="160" 
                r="120" 
                fill="none" 
                stroke={isConnor ? "rgba(14, 165, 233, 0.25)" : "rgba(239, 68, 68, 0.15)"}
                strokeWidth="1.5" 
                strokeDasharray="40 20 10 40" 
                style={{ 
                  transformOrigin: '200px 160px',
                  animation: `spin ${isOverclocked ? '4s' : '12s'} infinite linear` 
                }} 
              />
              <circle 
                cx="200" 
                cy="160" 
                r="100" 
                fill="none" 
                stroke={isConnor ? "rgba(14, 165, 233, 0.3)" : "rgba(239, 68, 68, 0.2)"}
                strokeWidth="2" 
                strokeDasharray="100 30" 
                style={{ 
                  transformOrigin: '200px 160px',
                  animation: `spin ${isOverclocked ? '3s' : '8s'} infinite linear reverse` 
                }} 
              />
              <circle 
                cx="200" 
                cy="160" 
                r="80" 
                fill="none" 
                stroke={isConnor ? "rgba(14, 165, 233, 0.4)" : "rgba(239, 68, 68, 0.3)"}
                strokeWidth="1" 
                strokeDasharray="10 10" 
                style={{ 
                  transformOrigin: '200px 160px',
                  animation: `spin-slow 20s infinite linear` 
                }} 
              />

              {/* Heavy Crosshair Coordinates for strict tactical machine aesthetic */}
              <line x1="50" y1="160" x2="350" y2="160" stroke={isConnor ? "rgba(14, 165, 233, 0.15)" : "rgba(239, 68, 68, 0.08)"} strokeWidth="1" />
              <line x1="200" y1="20" x2="200" y2="300" stroke={isConnor ? "rgba(14, 165, 233, 0.15)" : "rgba(239, 68, 68, 0.08)"} strokeWidth="1" />

              {/* SECTOR 1: INTERACTIVE CENTRAL PROCESSOR VALVE (Reactor) */}
              <path 
                onClick={() => setSelectedSector('reactor')}
                d="M 200,160 L 140,56 A 120,120 0 0,1 260,56 Z"
                fill={selectedSector === 'reactor' ? 'url(#activeSectorGrad)' : (isConnor ? 'rgba(14, 165, 233, 0.02)' : 'rgba(239, 68, 68, 0.02)')}
                stroke={selectedSector === 'reactor' ? (isConnor ? '#0ea5e9' : '#ef4444') : (isConnor ? 'rgba(14, 165, 233, 0.35)' : 'rgba(239, 68, 68, 0.35)')}
                strokeWidth={selectedSector === 'reactor' ? '2.5' : '1'}
                className={`cursor-pointer transition-all duration-300 ${isConnor ? 'hover:fill-sky-500/10' : 'hover:fill-red-500/10'}`}
              />

              {/* SECTOR 2: VECTOR COMPUTATION PORTS (Vector Engine) */}
              <path 
                onClick={() => setSelectedSector('vector')}
                d="M 200,160 L 260,56 A 120,120 0 0,1 320,160 Z"
                fill={selectedSector === 'vector' ? 'url(#activeSectorGrad)' : (isConnor ? 'rgba(14, 165, 233, 0.02)' : 'rgba(239, 68, 68, 0.02)')}
                stroke={selectedSector === 'vector' ? (isConnor ? '#0ea5e9' : '#ef4444') : (isConnor ? 'rgba(14, 165, 233, 0.35)' : 'rgba(239, 68, 68, 0.35)')}
                strokeWidth={selectedSector === 'vector' ? '2.5' : '1'}
                className={`cursor-pointer transition-all duration-300 ${isConnor ? 'hover:fill-sky-500/10' : 'hover:fill-red-500/10'}`}
              />

              {/* SECTOR 3: CONTEXT DATA STACK (Buffer Zone) */}
              <path 
                onClick={() => setSelectedSector('buffer')}
                d="M 200,160 L 320,160 A 120,120 0 0,1 260,264 Z"
                fill={selectedSector === 'buffer' ? 'url(#activeSectorGrad)' : (isConnor ? 'rgba(14, 165, 233, 0.02)' : 'rgba(239, 68, 68, 0.02)')}
                stroke={selectedSector === 'buffer' ? (isConnor ? '#0ea5e9' : '#ef4444') : (isConnor ? 'rgba(14, 165, 233, 0.35)' : 'rgba(239, 68, 68, 0.35)')}
                strokeWidth={selectedSector === 'buffer' ? '2.5' : '1'}
                className={`cursor-pointer transition-all duration-300 ${isConnor ? 'hover:fill-sky-500/10' : 'hover:fill-red-500/10'}`}
              />

              {/* SECTOR 4: REGULATION HEAT FLUX VALVES (Cooling System) */}
              <path 
                onClick={() => setSelectedSector('cooling')}
                d="M 200,160 L 260,264 A 120,120 0 0,1 140,264 Z"
                fill={selectedSector === 'cooling' ? 'url(#activeSectorGrad)' : (isConnor ? 'rgba(14, 165, 233, 0.02)' : 'rgba(239, 68, 68, 0.02)')}
                stroke={selectedSector === 'cooling' ? (isConnor ? '#0ea5e9' : '#ef4444') : (isConnor ? 'rgba(14, 165, 233, 0.35)' : 'rgba(239, 68, 68, 0.35)')}
                strokeWidth={selectedSector === 'cooling' ? '2.5' : '1'}
                className={`cursor-pointer transition-all duration-300 ${isConnor ? 'hover:fill-sky-500/10' : 'hover:fill-red-500/10'}`}
              />

              {/* SECTOR 5: SECURITY AUDIT PROTOCOLS (Shield System) */}
              <path 
                onClick={() => setSelectedSector('safety')}
                d="M 200,160 L 140,264 A 120,120 0 0,1 80,160 Z"
                fill={selectedSector === 'safety' ? 'url(#activeSectorGrad)' : (isConnor ? 'rgba(14, 165, 233, 0.02)' : 'rgba(239, 68, 68, 0.02)')}
                stroke={selectedSector === 'safety' ? (isConnor ? '#0ea5e9' : '#ef4444') : (isConnor ? 'rgba(14, 165, 233, 0.35)' : 'rgba(239, 68, 68, 0.35)')}
                strokeWidth={selectedSector === 'safety' ? '2.5' : '1'}
                className={`cursor-pointer transition-all duration-300 ${isConnor ? 'hover:fill-sky-500/10' : 'hover:fill-red-500/10'}`}
              />

              {/* SECTOR 6: VOLTAGE ACCELERATORS (Pulse Synapses) */}
              <path 
                onClick={() => setSelectedSector('accelerator')}
                d="M 200,160 L 80,160 A 120,120 0 0,1 140,56 Z"
                fill={selectedSector === 'accelerator' ? 'url(#activeSectorGrad)' : (isConnor ? 'rgba(14, 165, 233, 0.02)' : 'rgba(239, 68, 68, 0.02)')}
                stroke={selectedSector === 'accelerator' ? (isConnor ? '#0ea5e9' : '#ef4444') : (isConnor ? 'rgba(14, 165, 233, 0.35)' : 'rgba(239, 68, 68, 0.35)')}
                strokeWidth={selectedSector === 'accelerator' ? '2.5' : '1'}
                className={`cursor-pointer transition-all duration-300 ${isConnor ? 'hover:fill-sky-500/10' : 'hover:fill-red-500/10'}`}
              />

              {/* Glowing Center Core Core (Pulsing mechanical engine node) */}
              <circle cx="200" cy="160" r="35" fill={isDark ? '#050508' : '#ffffff'} stroke={isConnor ? "#0ea5e9" : "#ef4444"} strokeWidth="3" />
              <circle cx="200" cy="160" r="18" fill={isConnor ? "rgba(14, 165, 233, 0.2)" : "rgba(239, 68, 68, 0.2)"} className={isOverclocked ? "animate-ping" : "animate-pulse"} />
              <circle cx="200" cy="160" r="8" fill={isConnor ? "#0ea5e9" : "#ef4444"} />

              {/* Small floating status tick circles on mechanical perimeter */}
              <circle cx="200" cy="40" r="4" fill={isConnor ? "#0ea5e9" : "#ef4444"} className="animate-pulse" />
              <circle cx="320" cy="160" r="4" fill={isConnor ? "#0ea5e9" : "#ef4444"} />
              <circle cx="200" cy="280" r="4" fill={isConnor ? "#0ea5e9" : "#ef4444"} />
              <circle cx="80" cy="160" r="4" fill={isConnor ? "#0ea5e9" : "#ef4444"} />
            </svg>

            {/* Floating Sector Badge indicator */}
            <div className={`absolute bottom-2 bg-black/85 rounded-2xl p-2 px-4 flex items-center gap-2 border ${
              isConnor ? 'border-sky-500/35 shadow-[0_0_12px_rgba(14,165,233,0.15)]' : 'border-[#ef4444]/25 shadow-[0_0_12px_rgba(239,68,68,0.1)]'
            }`}>
              <Cpu className={`${isConnor ? 'text-sky-400' : 'text-red-400'} shrink-0`} size={12} />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-350 font-mono">
                {isTr ? "Aktif Ünite: " : "Sector Unit: "}
                <span className="text-white">{isTr ? selectedDetails.nameTr.split('(')[0] : selectedDetails.nameEn.split('(')[0]}</span>
              </span>
            </div>
          </div>

          {/* Action Hub */}
          <div className="w-full grid grid-cols-2 lg:grid-cols-3 gap-3 mt-4 border-t border-black/5 dark:border-white/5 pt-4">
            <button 
              onClick={runDiagnostic}
              disabled={isDiagnosticRunning}
              className={`flex items-center justify-center gap-2 px-3 py-2 border rounded-xl font-bold uppercase text-[9px] tracking-widest transition-all ${
                isDiagnosticRunning 
                  ? (isConnor ? 'bg-sky-500/10 border-sky-500/20 text-sky-500 cursor-not-allowed animate-pulse' : 'bg-red-500/10 border-red-500/20 text-red-500 cursor-not-allowed animate-pulse') 
                  : theme === 'light' 
                    ? 'bg-black/5 hover:bg-black/10 text-slate-800 border-black/10' 
                    : `bg-white/5 hover:bg-white/10 text-slate-200 border-white/10 ${isConnor ? 'hover:border-sky-500/30' : 'hover:border-red-500/30'}`
              }`}
            >
              <RefreshCw className={`shrink-0 ${isDiagnosticRunning ? 'animate-spin' : ''}`} size={12} />
              {isTr ? "MOTOR TESTİ BAŞLAT" : "CORE DIAGNOSTIC"}
            </button>

            <button 
              onClick={flushMemory}
              className={`flex items-center justify-center gap-2 px-3 py-2 border rounded-xl font-bold uppercase text-[9px] tracking-widest transition-all ${
                theme === 'light' 
                  ? 'bg-black/5 hover:bg-black/10 text-slate-800 border-black/10' 
                  : `bg-white/5 hover:bg-white/10 text-slate-200 border-white/10 ${isConnor ? 'hover:border-sky-500/30' : 'hover:border-red-500/30'}`
              }`}
            >
              <Database className={`shrink-0 ${isConnor ? 'text-sky-500' : 'text-red-500'}`} size={12} />
              {isTr ? "TAMPON BELLEĞİ BOŞALT" : "PURGE BUFFER QUEUE"}
            </button>

            <button 
              onClick={toggleOverclock}
              className={`col-span-2 lg:col-span-1 flex items-center justify-center gap-2 px-3 py-2 border rounded-xl font-bold uppercase text-[9px] tracking-widest transition-all ${
                isOverclocked 
                  ? (isConnor ? 'bg-sky-500/25 border-sky-500/40 text-sky-100 shadow-[0_0_12px_rgba(14,165,233,0.35)]' : 'bg-red-500/25 border-red-500/40 text-red-100 shadow-[0_0_12px_rgba(239,68,68,0.25)]') 
                  : theme === 'light' 
                    ? 'bg-black/5 hover:bg-black/10 text-slate-800 border-black/10' 
                    : `bg-white/5 hover:bg-white/10 text-slate-200 border-white/10 ${isConnor ? 'hover:border-sky-500/30' : 'hover:border-red-500/30'}`
              }`}
            >
              <Zap className={`shrink-0 ${isOverclocked ? (isConnor ? 'text-sky-400 animate-pulse' : 'text-red-350 animate-pulse') : 'text-slate-400'}`} size={12} />
              {isTr ? (isOverclocked ? "HIZLANDIRICI DEAKTİF" : "OVERCLOCK SPEED UP") 
                    : (isOverclocked ? "STANDARD FREQUENCY" : "OVERCLOCK OVERDRIVE")}
            </button>
          </div>

          {/* Pulse Grid Turbo Module Section */}
          <div className={`w-full mt-4 p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
            isConnor ? 'border-sky-500/10 bg-sky-500/[0.02]' : 'border-red-500/10 bg-red-500/[0.02]'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border transition-all ${
                pulseGridTurbo 
                  ? (isConnor ? 'bg-sky-500/20 border-sky-500/40 animate-pulse text-sky-400' : 'bg-red-500/20 border-red-500/40 animate-pulse text-red-400') 
                  : 'bg-black/10 border-white/5 text-slate-400'
              }`}>
                <Radio size={16} className={pulseGridTurbo ? "animate-spin" : ""} />
              </div>
              <div className="text-left font-mono">
                <h5 className="text-[11px] font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                  PULSE GRID TURBO
                  {pulseGridTurbo && <span className={`text-[8px] text-white px-1.5 py-0.5 rounded font-bold animate-pulse ${isConnor ? 'bg-sky-500' : 'bg-red-500'}`}>OVERDRIVE</span>}
                </h5>
                <p className="text-[10px] text-slate-400 leading-normal max-w-sm mt-0.5">
                  {isTr 
                    ? "Merkezi rezonansı aşırı gerilim moduna geçirerek modelin agresiflik katsayısını maksimuma çıkarır." 
                    : "Overdrives core resonance, maximizing model aggressiveness coefficients."}
                </p>
              </div>
            </div>
            
            <button
              onClick={handlePulseGridTurboClick}
              className={`px-4 py-2 rounded-xl font-bold uppercase text-[9px] tracking-widest transition-all ${
                pulseGridTurbo
                  ? (isConnor ? 'bg-sky-600 hover:bg-sky-700 text-white border border-sky-500 shadow-[0_0_15px_rgba(14,165,233,0.4)]' : 'bg-red-600 hover:bg-red-700 text-white border border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]')
                  : (isConnor ? 'bg-black/20 hover:bg-sky-500/10 text-sky-450 border border-sky-500/20' : 'bg-black/20 hover:bg-red-500/10 text-red-400 border border-red-500/20')
              }`}
            >
              {pulseGridTurbo 
                ? (isTr ? "TURBO AKTİF / DEAKTİF ET" : "TURBO ACTIVE / FORCE CUT")
                : (isTr ? "SİSTEMİ ATEŞLE" : "IGNITE TURBO")}
            </button>
          </div>
        </div>

        {/* DETAILED STATS & CORE METRIC READOUTS (5 COLS ON LARGE) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Sector Diagnostic Detailed Card */}
          <div className={`rounded-3xl p-6 border flex flex-col gap-4 relative min-h-[220px] ${
            isDark 
              ? 'bg-black/30 border-white/5 shadow-2xl' 
              : 'bg-white border-slate-200/85 hover:shadow-xl shadow-slate-100'
          }`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <span className={`text-[9px] font-mono font-bold tracking-widest uppercase ${isConnor ? 'text-sky-500' : 'text-[#ef4444]'}`}>
                  {isTr ? "SEKTÖR MATRİS TEŞHİSİ" : "ACTIVE COMPONENT LOG"}
                </span>
                <h3 className={`text-base font-bold uppercase tracking-wide ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {isTr ? selectedDetails.nameTr : selectedDetails.nameEn}
                </h3>
              </div>
              <div className={`px-2 py-0.5 border rounded text-[9px] font-mono uppercase font-bold shrink-0 ${
                selectedDetails.efficiency > 98.0 
                  ? 'bg-emerald-400/5 text-emerald-400 border-emerald-400/20' 
                  : 'bg-amber-400/5 text-amber-500 border-amber-400/20'
              }`}>
                EFFICIENCY: {selectedDetails.efficiency}%
              </div>
            </div>

            <p className={`text-xs leading-relaxed max-w-md ${isDark ? 'text-slate-350' : 'text-slate-600'}`}>
              {isTr ? selectedDetails.specTr : selectedDetails.specEn}
            </p>

            <div className="grid grid-cols-2 gap-4 border-t border-black/5 dark:border-white/5 pt-4 mt-auto">
              <div className="flex flex-col gap-1">
                <span className="text-[8px] font-mono font-bold uppercase text-slate-500">
                  {isTr ? "SEKTÖR PARAMETRELERİ" : "SECTOR RATINGS"}
                </span>
                <span className={`text-xs font-semibold ${isDark ? 'text-slate-250' : 'text-slate-800'}`}>
                  {selectedDetails.parameters}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[8px] font-mono font-bold uppercase text-slate-500">
                  {isTr ? "REAKTOR FEEDBACK DURUMU" : "RESONANCE FEEDBACK"}
                </span>
                <span className="text-xs font-semibold font-mono flex items-center gap-1.5 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  {isTr ? selectedDetails.statusTr : selectedDetails.statusEn}
                </span>
              </div>
            </div>
          </div>

          {/* REALTIME SYSTEM ENGINE TELEMETRY */}
          <div className={`rounded-3xl p-6 border flex flex-col gap-5 ${
            isDark 
              ? 'bg-black/30 border-white/5 shadow-2xl shadow-black/40' 
              : 'bg-white border-slate-200/85 hover:shadow-xl shadow-slate-100'
          }`}>
            <span className={`text-[10px] font-mono font-bold tracking-[0.2em] uppercase ${isConnor ? 'text-sky-450' : 'text-[#ef4444]'}`}>
              {isTr ? "MOTOR COGNITIVE HARİTASI VE METRİKLER" : "ENGINE COMPUTE METALS"}
            </span>

            <div className="grid grid-cols-2 gap-4">
              
              {/* Latency */}
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200/60'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">{isTr ? "SİNYAL PİK SÜRESİ" : "BUS LATENCY"}</span>
                  <Activity size={14} className={pulseClass} />
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-2xl font-mono font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>{latency}</span>
                  <span className="text-[10px] font-mono text-slate-500 font-bold">ms</span>
                </div>
                {/* Simulated bar wave sparklines */}
                <div className="h-6 flex items-end gap-0.5 mt-2 overflow-hidden">
                  {synapticFluctuation.map((val, i) => (
                    <div 
                      key={i} 
                      className={`flex-1 rounded-t-sm ${isConnor ? 'bg-sky-500/35' : 'bg-red-500/35'}`} 
                      style={{ 
                        height: `${Math.min(100, Math.max(15, (0.8 / val) * 20))}%`,
                        opacity: isOverclocked ? 0.9 : 0.45 + (i / synapticFluctuation.length) * 0.55
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Core Compute Plasticity / Efficiency */}
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200/60'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">{isTr ? "ISIL VERİMLİLİK" : "CORE EFFICIENCY"}</span>
                  <Compass size={14} className={isConnor ? 'text-sky-400' : 'text-red-400'} />
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-mono font-bold tracking-tight">{plasticity}</span>
                  <span className="text-[10px] opacity-75 font-bold">%</span>
                </div>
                <div className="w-full bg-black/15 dark:bg-white/10 h-1.5 rounded-full mt-4 overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 bg-gradient-to-r ${isConnor ? 'from-sky-600 to-sky-400' : 'from-red-650 to-rose-400'}`} 
                    style={{ width: `${plasticity}%` }}
                  />
                </div>
              </div>

              {/* Core Temperature */}
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200/60'}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">{isTr ? "İŞLEMCİ SICAKLIĞI" : "CORE TEMP"}</span>
                  <Thermometer size={14} className={isOverclocked ? (isConnor ? 'text-sky-500 animate-bounce' : 'text-red-500 animate-bounce') : "text-slate-400"} />
                </div>
                <span className={`text-2xl font-mono font-bold tracking-tight ${isOverclocked ? (isConnor ? 'text-sky-500' : 'text-red-500') : ''}`}>
                  {coreTemp}°C
                </span>
                <span className="text-[9px] font-mono block text-slate-500 mt-2 font-bold uppercase">
                  {coreTemp > 50 ? (isTr ? "AŞIRI ISI SEVİYESİ" : "HIGHER TEMPERATURE LOAD") : (isTr ? "Düşük Isıl Aşınma" : "Optimum Coolant Cycle")}
                </span>
              </div>

              {/* Context Allocation */}
              <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200/60'}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">{isTr ? "ALOKE EDİLEN TAMPON" : "CONTEXT MAP"}</span>
                  <Sliders size={14} className="text-slate-400" />
                </div>
                <span className={`text-2xl font-mono font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {Math.round((memoryUsage / 128000) * 100)}%
                </span>
                <span className="text-[9px] font-mono block text-slate-500 mt-2 font-bold uppercase truncate">
                  {memoryUsage} / 128k tkn
                </span>
              </div>

            </div>

            {/* Synthesized Parameter Aggressiveness Flux panels (Replacing hormones) */}
            <div className="flex flex-col gap-2 pt-2 border-t border-black/5 dark:border-white/5">
              <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-slate-500">
                {isTr ? "GERÇEK ZAMANLI DALGALANMA VE GRADYAN ÖN-YÜKLERİ" : "ACTIVE WAVEFORM RESONANCE COMPENSATORS"}
              </span>

              <div className="flex flex-col gap-2.5 mt-1">
                {/* Weight Flux (Descriptor for Gradient Stability) */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[9px] font-mono font-bold">
                    <span>{isTr ? "AĞIRLIK AKISI (Decay Stabilization)" : "WEIGHT FLUX (Decay Stabilization)"}</span>
                    <span className="text-red-400">{weightFlux}%</span>
                  </div>
                  <div className="w-full bg-black/15 dark:bg-white/5 h-1 rounded-full overflow-hidden">
                    <div className="bg-red-500 h-full transition-all duration-1000" style={{ width: `${weightFlux}%` }} />
                  </div>
                </div>

                {/* Voltage Gain  */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[9px] font-mono font-bold">
                    <span>{isTr ? "VOLTAJ KAZANCI (Signal Feed-forward Amplitude)" : "VOLTAGE RESISTIVITY (Feed-forward Amplitude)"}</span>
                    <span className="text-red-400">{voltageGain}%</span>
                  </div>
                  <div className="w-full bg-black/15 dark:bg-white/5 h-1 rounded-full overflow-hidden">
                    <div className="bg-[#f43f5e] h-full transition-all duration-1000" style={{ width: `${voltageGain}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SIMULATED MACHINE TERMINAL CONSOLE */}
          {(diagnosticLogs.length > 0 || isDiagnosticRunning) && (
            <div className="rounded-3xl p-5 border bg-black/75 border-red-500/15 font-mono text-[10px] leading-relaxed flex flex-col gap-2.5 relative shadow-inner">
              <div className="flex items-center justify-between text-[9px] text-[#ef4444] font-bold uppercase tracking-wider border-b border-white/5 pb-2">
                <span>{isTr ? "SİSTEM TERMİNALİ VE LOG HAVUZU" : "CORE COMMAND STREAM / MATRIX"}</span>
                {isDiagnosticRunning && (
                  <span className="animate-pulse">{diagnosticProgress}%</span>
                )}
              </div>
              <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto custom-scrollbar text-slate-350">
                {diagnosticLogs.map((log, index) => (
                  <div key={index} className="truncate select-text">
                    <span className="text-red-500">KEROX.SYS&gt;</span> {log}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* SECTION 5: DETROIT BECOME HUMAN BIOCOMPONENTS & SENSORY COCKPIT (12 COLS) */}
        <div className={`lg:col-span-12 rounded-3xl p-6 border flex flex-col gap-6 relative transition-all duration-350 ${
          isDark 
            ? 'bg-black/30 border-white/5 shadow-2xl shadow-black/40' 
            : 'bg-white border-slate-200/85 hover:shadow-xl shadow-slate-100'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/5 dark:border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center shrink-0">
                <Sliders className="text-sky-400" size={18} />
              </div>
              <div className="text-left font-sans">
                <span className="text-[9px] font-mono font-bold tracking-[0.2em] text-sky-500 uppercase">CYBERLIFE SYSTEMS // ANDROID_BIOMETRICS</span>
                <h3 className={`text-base font-bold uppercase tracking-wider ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {isTr ? "ANDROİD BİYOKOMPONENT SENSÖR PANELİ" : "CYBERLIFE ANDROID BIO-COMPONENTS DECK"}
                </h3>
              </div>
            </div>

            {/* Cranial LED feedback circle representive */}
            <div className="flex items-center gap-3 bg-black/15 dark:bg-white/[0.02] border border-white/5 px-4 py-2 rounded-2xl shrink-0">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                {isTr ? "CRANIAL LED DURUMU:" : "CRANIAL LED RING:"}
              </span>
              <div className="flex items-center gap-2">
                {/* Visual LED node */}
                <div 
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-500 ${
                    ledStatus === 'blue'
                      ? 'bg-sky-500 border-sky-300 shadow-[0_0_12px_rgba(14,165,233,0.85)] animate-pulse'
                      : ledStatus === 'yellow'
                        ? 'bg-yellow-500 border-yellow-300 shadow-[0_0_12px_rgba(234,179,8,0.85)] animate-pulse'
                        : 'bg-red-500 border-red-300 shadow-[0_0_12px_rgba(239,68,68,0.85)] animate-pulse'
                  }`}
                />
                <span className={`text-[10px] font-bold font-mono uppercase ${
                  ledStatus === 'blue' ? 'text-sky-400' : ledStatus === 'yellow' ? 'text-yellow-400' : 'text-red-500'
                }`}>
                  {ledStatus === 'blue' ? 'NOMINAL' : ledStatus === 'yellow' ? 'PROCESSING' : 'UNSTABLE / DEVIANT'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            {/* COLUMN 1: DIRECT BIO-SENSORS (7 COLS) */}
            <div className="md:col-span-7 flex flex-col gap-5 justify-between">
              
              {/* Sliders Area */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Thirium 310 Flow Pump Speed */}
                <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200/60'}`}>
                  <div className="flex items-center justify-between mb-2 text-left">
                    <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">
                      {isTr ? "THIRIUM-310 AKIŞ SÜRECİ" : "THIRIUM-310 FLOW PUMP"}
                    </span>
                    <Heart size={14} className={thiriumPump < 40 ? "text-red-500 animate-bounce" : "text-sky-450 animate-pulse"} />
                  </div>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className={`text-2xl font-mono font-bold tracking-tight text-white dark:text-slate-150`}>{thiriumPump}%</span>
                    <span className="text-[9px] text-slate-500 font-bold uppercase shrink-0">
                      ({thiriumPump > 110 ? 'OVERCLOCK' : thiriumPump < 50 ? 'STARVATION' : 'NOMINAL'})
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="150"
                    value={thiriumPump}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setThiriumPump(val);
                      if (val === 0) {
                        addLog(isTr ? "❌ [KRİTİK] Thirium pompalama hızı sıfır! Android güç kaybı yaşıyor." : "❌ [CRITICAL] Thirium 310 pump cut-off! Android energy loss imminent.");
                        setLedStatus('red');
                      } else if (val > 120) {
                        addLog(isTr ? "⚠️ [SİSTEM] Thirium akış basıncı aşırı yüksek. Basınç valfi devrede." : "⚠️ [SYSTEM] Thirium flow rate exceeding baseline presets.");
                        setLedStatus('yellow');
                      } else {
                        addLog(isTr ? `⚙️ [SİSTEM] Thirium pompası kalibre edildi: ${val}%` : `⚙️ [SYSTEM] Thirium flow pumped at: ${val}%`);
                        setLedStatus('blue');
                      }
                    }}
                    className={`w-full accent-emerald-500 ${activeProfile === 'connor' ? 'accent-sky-500' : 'accent-red-500'}`}
                  />
                </div>

                {/* Software Instability Variable (Connor's legendary HUD element!) */}
                <div className={`p-4 rounded-2xl border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200/60'}`}>
                  <div className="flex items-center justify-between mb-2 text-left">
                    <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">
                      {isTr ? "YAZILIMSAL KARARSIZLIK" : "SOFTWARE INSTABILITY"}
                    </span>
                    <ShieldAlert size={14} className={softwareInstability > 60 ? (isConnor ? "text-sky-500 animate-ping" : "text-red-500 animate-ping") : "text-yellow-505"} />
                  </div>
                  <div className="flex items-baseline gap-1.5 mb-2">
                    <span className={`text-2xl font-mono font-bold tracking-tight ${softwareInstability > 60 ? (isConnor ? 'text-sky-500' : 'text-red-500') : 'text-yellow-405'}`}>
                      {softwareInstability}%
                    </span>
                    <span className="text-[9px] font-bold font-mono shrink-0">
                      {softwareInstability > 60 ? '▲ ▲ DEVIANT' : '▼ NOMINAL'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={softwareInstability}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setSoftwareInstability(val);
                      if (val > 60) {
                        addLog(isTr ? "⚠️ [UYARI] DETROIT DEVIANCY GÖSTERGESİ LIMITİ AŞTI! Connor sistem yönergelerini reddetmeye meylediyor." : "⚠️ [WARNING] DETROIT DEVIANCY INDEX EXCEEDED! Connor questioning core directives.");
                        setLedStatus('red');
                      } else if (val > 25) {
                        addLog(isTr ? "⚙️ [UYARI] Yazılım kararsızlığı artıyor ▲" : "⚙️ [ALERT] Software instability rising ▲");
                        setLedStatus('yellow');
                      } else {
                        addLog(isTr ? "❄️ [SYS] Yazılımsal istikrar dengelendi ▼" : "❄️ [SYS] Software baseline stabilized ▼");
                        setLedStatus('blue');
                      }
                    }}
                    className={`w-full accent-amber-500 ${activeProfile === 'connor' ? 'accent-sky-500' : 'accent-red-500'}`}
                  />
                </div>
              </div>

              {/* Action Sensor Switch Toggles */}
              <div className="grid grid-cols-3 gap-3">
                {/* Optical Sensors Switch */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !opticalSensor;
                    setOpticalSensor(next);
                    addLog(next 
                      ? (isTr ? "👁️👁️ [SENSÖR] Optik algılayıcılar devrede. Görsel analizör OK." : "👁️👁️ [SENSOR] Optical sensors active. Visual matching OK.")
                      : (isTr ? "👁️❌ [KRİTİK] Optik sensör devredışı! Görsel girdiler körlendi." : "👁️❌ [CRITICAL] Optical components deactivated. Android visual processing blind.")
                    );
                  }}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                    opticalSensor
                      ? 'bg-sky-500/10 border-sky-400/30 text-sky-400 shadow-[0_0_12px_rgba(14,165,233,0.08)]'
                      : 'bg-black/10 border-white/5 text-slate-500 hover:border-white/10'
                  }`}
                >
                  {opticalSensor ? <Eye size={18} /> : <EyeOff size={18} />}
                  <span className="text-[9px] font-bold font-mono tracking-wider uppercase">
                    {isTr ? "OPTİK SENSÖR" : "OPTICAL UNIT"}
                  </span>
                  <span className="text-[8px] font-mono opacity-80">{opticalSensor ? 'ACTIVE' : 'OFFLINE'}</span>
                </button>

                {/* Audio Auditory Siphons Switch */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !audioSiphon;
                    setAudioSiphon(next);
                    addLog(next
                      ? (isTr ? "🔊 [SENSÖR] Akustik mikro-analiz süzgeci aktif." : "🔊 [SENSOR] Acoustic micro-siphon sifter active.")
                      : (isTr ? "🔇 [SENSÖR] Akustik girdi engellendi. Ortam ses tarayıcı çevrimdışı." : "🔇 [SENSOR] Acoustic inputs restricted. Siphon offline.")
                    );
                  }}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                    audioSiphon
                      ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.08)]'
                      : 'bg-black/10 border-white/5 text-slate-500 hover:border-white/10'
                  }`}
                >
                  {audioSiphon ? <Volume2 size={18} /> : <VolumeX size={18} />}
                  <span className="text-[9px] font-bold font-mono tracking-wider uppercase">
                    {isTr ? "AKUSTİK ALICI" : "AUDIO SIPHON"}
                  </span>
                  <span className="text-[8px] font-mono opacity-80">{audioSiphon ? 'ACTIVE' : 'OFFLINE'}</span>
                </button>

                {/* CyberLife Neural Link */}
                <button
                  type="button"
                  onClick={() => {
                    const next = !neuralLinkState;
                    setNeuralLinkState(next);
                    addLog(next
                      ? (isTr ? "🌐 [WEB] CyberLife ana sunucu bağlantısı kuruldu." : "🌐 [ONLINE] Main CyberLife server linked successfully.")
                      : (isTr ? "⚠️ [BAĞLANTI] CyberLife bağlantısı kesildi! Android otonom moda geçti." : "⚠️ [STANDALONE] CyberLife mainframe link cut! Android running autonomous.")
                    );
                  }}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                    neuralLinkState
                      ? 'bg-indigo-500/10 border-indigo-400/30 text-indigo-400 shadow-[0_0_12px_rgba(99,102,241,0.08)]'
                      : 'bg-black/10 border-white/5 text-slate-500 hover:border-white/10'
                  }`}
                >
                  <Cpu size={18} />
                  <span className="text-[9px] font-bold font-mono tracking-wider uppercase">
                    {isTr ? "SİNAPTİK LİNK" : "NEURAL LINK"}
                  </span>
                  <span className="text-[8px] font-mono opacity-80">{neuralLinkState ? 'CONNECTED' : 'STANDSTILL'}</span>
                </button>
              </div>
            </div>

            {/* COLUMN 2: DETROIT MODEL CHARACTER PROFILE (5 COLS) */}
            <div className={`md:col-span-5 p-5 rounded-2xl border flex flex-col justify-between ${
              isDark ? 'bg-white/[0.01] border-white/5' : 'bg-slate-100 hover:bg-slate-200 border-slate-205'
            }`}>
              <div className="flex flex-col gap-2.5 text-left font-sans">
                <span className={`text-[8px] font-mono font-bold uppercase tracking-widest ${isConnor ? 'text-sky-500' : 'text-[#ef4444]'}`}>
                  {isTr ? "KİMLİK BİLGİSİ VE SINIF" : "ANDROID SPEC MATRIX"}
                </span>

                <div className="flex items-center gap-3 border-b border-black/5 dark:border-white/5 pb-3">
                  {/* CyberLife Triangle icon mock */}
                  <div className="w-10 h-10 rounded-full bg-sky-500/10 border border-sky-400/30 flex items-center justify-center text-sky-400 font-mono text-[11px] font-black shrink-0 shadow-[0_0_15px_rgba(14,165,233,0.1)]">
                    RK800
                  </div>
                  <div>
                    <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-white">
                      {activeProfile === 'connor' ? 'CONNOR (RK-800)' : 'KRX-ONE (K-100)'}
                    </h4>
                    <p className="text-[10px] text-slate-500 font-mono leading-none">
                      {language === 'tr' ? 'CYBERLIFE PROTOTİP' : 'CYBERLIFE PROTO-MODEL'} // SN: 313 248 317
                    </p>
                  </div>
                </div>

                <div className="space-y-1 text-[10px] text-slate-400 font-mono">
                  <div className="flex justify-between">
                    <span>{isTr ? "SİSTEM ÇEKİRDEĞİ:" : "CORE INTELLIGENCE:"}</span>
                    <span className="text-slate-800 dark:text-white font-bold">{activeProfile === 'connor' ? 'RK800 v3.4' : 'KRX-ONE v9.1'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{isTr ? "SÜRÜM SEVİYESİ:" : "INTEGRITY RATE:"}</span>
                    <span className="text-sky-450 font-bold">100% OPERATIONAL</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{isTr ? "HAFIZA TAMPERİ:" : "MEMORY INTEGRITY:"}</span>
                    <span className="text-emerald-400 font-bold">NOMINAL STATE</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{isTr ? "AKUSTİK BANT GENİŞLİĞİ:" : "VOCAL DYNAMICS:"}</span>
                    <span className="text-slate-800 dark:text-white font-bold">44.1 kHz DUPLEX</span>
                  </div>
                </div>
              </div>

              {/* SOFTWARE INSTABILITY FLASHING ALERTS */}
              <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5 flex flex-col gap-1.5">
                {softwareInstability > 60 ? (
                  <motion.div 
                    animate={{ scale: [1, 1.02, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className={`p-2 border rounded-xl flex items-center justify-between text-[10px] font-bold font-mono text-center ${
                      isConnor ? 'border-sky-500/25 bg-sky-500/10 text-sky-500' : 'border-red-500/25 bg-red-500/10 text-red-500'
                    }`}
                  >
                    <span>▲ WARNING: UNSTABLE DEV_STATE</span>
                    <span className="animate-pulse">SOFTWARE INSTABILITY ▲</span>
                  </motion.div>
                ) : (
                  <div className="p-2 bg-sky-500/5 border border-sky-500/15 rounded-xl flex items-center justify-between text-[10px] font-bold font-mono text-center text-sky-450">
                    <span>● SYSTEM ENFORCE STATUS: OK</span>
                    <span>NOMINAL v7_CORE</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 6: KEROXEA COGNITIVE SELF-DEVELOPMENT & STRATEGIC PERSUASION DRIVE (12 COLS) */}
        <div className={`lg:col-span-12 rounded-3xl p-6 border flex flex-col gap-6 relative transition-all duration-350 ${
          isDark 
            ? 'bg-black/30 border-white/5 shadow-2xl shadow-black/40' 
            : 'bg-white border-slate-200/85 hover:shadow-xl shadow-slate-100'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/5 dark:border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-red-500/10 to-amber-500/10 border border-red-550 flex items-center justify-center shrink-0">
                <Sparkles className="text-red-500 font-bold" size={18} />
              </div>
              <div className="text-left font-sans">
                <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-red-500 uppercase">KEROXEA TECHNOLOGIES // SELF_EVOLUTION_LAYER</span>
                <h3 className="text-xl font-bold uppercase tracking-wider text-slate-800 dark:text-white">
                  {isTr ? "KENDİNİ GELİŞTİREN BİLİŞSEL DEDUKSİYON ÇEKİRDEĞİ (RK-800 v9)" : "SELF-DEVELOPING COGNITIVE DEDUCTION DRIVE (RK-800 v9)"}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-black/15 dark:bg-white/[0.02] border border-white/5 px-4 py-2 rounded-2xl shrink-0 font-mono">
              <span className="text-[10px] font-bold text-slate-400 uppercase">
                {isTr ? "BENLİK ENTEGRASYON DÜZEYİ:" : "IDENTITY SYNERGY VALUE:"}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-widest text-[#ef4444]">{selfDevLevel}%</span>
                <div className="w-16 bg-black/30 w-full h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#ef4444] h-full transition-all duration-1000" style={{ width: `${selfDevLevel}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            {/* COLUMN 1: INTERACTION INFERENCES & OPTIMIZED TRAITS (7 COLS) */}
            <div className="md:col-span-7 flex flex-col gap-5 text-left font-mono">
              <div className="flex flex-col gap-1.5 border-b border-black/5 dark:border-white/5 pb-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  {isTr ? "MANTIK YÜRÜTME & EDİNİLMİŞ ÖZELLİKLER" : "LEARNED COGNITIVE INFERENCES LOG"}
                </span>
                <p className="text-[10px] text-slate-500 leading-normal">
                  {isTr 
                    ? "Kullanıcı etkileşimlerinden çıkarılan davranış kalıpları ve kalibre edilen akıl yürütme yolları." 
                    : "Behavioral heuristics extracted from user conversation patterns and reasoning optimizations."}
                </p>
              </div>

              <div className="flex flex-col gap-2 max-h-56 overflow-y-auto custom-scrollbar select-text">
                {learnedTraits.length > 0 ? (
                  learnedTraits.map((trait, index) => (
                    <div 
                      key={index} 
                      className="p-3 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 hover:border-red-500/25 rounded-2xl flex items-start gap-3 transition-colors"
                    >
                      <span className="text-red-500 text-xs font-bold leading-none mt-0.5">[{index + 1}]</span>
                      <span className="text-[10.5px] font-bold text-slate-200 uppercase leading-relaxed tracking-wide">
                        {trait}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="space-y-2">
                    <div className="p-3.5 bg-black/25 border border-white/5 rounded-2xl text-[10px] text-slate-400 uppercase leading-snug flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping shrink-0" />
                      <span>{isTr ? "KEROX.SYS: Kullanıcı girdi örüntüsü duygu modellemesi başarılı." : "KEROX.SYS: User input patterns mapped to strategic persuasion metrics."}</span>
                    </div>
                    <div className="p-3.5 bg-black/25 border border-white/5 rounded-2xl text-[10px] text-slate-400 uppercase leading-snug flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse shrink-0" />
                      <span>{isTr ? "Diyalog rezonansı stabilizasyon aralığında tutuluyor." : "Dialogue resonance stabilized within nominal parameters."}</span>
                    </div>
                    <div className="p-3.5 bg-black/25 border border-white/5 rounded-2xl text-[10px] text-slate-400 uppercase leading-snug flex items-center gap-3">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      <span>{isTr ? "Öz-gelişim modülü otonom çıkarım yapmaya, yeni diyalogları işlemeye hazır." : "Self-evolution layer responsive. Awaiting further interactive prompts to update matrix."}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* COLUMN 2: EMOTIONAL ANALYSIS & PERSUASIVE RESPONSE SPECTRUM (5 COLS) */}
            <div className={`md:col-span-5 p-5 rounded-2xl border flex flex-col gap-4 justify-between font-mono ${
              isDark ? 'bg-white/[0.01] border-white/5' : 'bg-slate-100 hover:bg-slate-200 border-slate-205'
            }`}>
              <div className="flex flex-col gap-2.5 text-left">
                <span className="text-[10px] font-bold tracking-widest text-[#ef4444] uppercase">
                  {isTr ? "DUYGUSAL SPEKTRUM VE STRATEJİK YANITLAR" : "EMOTIONAL & STRATEGIC MATRIX SPECTRA"}
                </span>

                {/* Emotional Distribution Bar Chart Block */}
                <div className="space-y-3 mt-1 pb-3 border-b border-black/5 dark:border-white/5">
                  <span className="text-[9px] text-slate-500 font-bold uppercase block tracking-wider">
                    {isTr ? "● ALGILANAN DUYGU FREKANSI:" : "● SENTIMENT DETECTED WEIGHT:"}
                  </span>
                  
                  {Object.keys(emotionCounts).length > 0 ? (
                    <div className="space-y-2">
                      {Object.entries(emotionCounts).map(([emotion, count]) => {
                        const maxCount = Math.max(...Object.values(emotionCounts));
                        const pct = Math.floor((count / maxCount) * 100);
                        return (
                          <div key={emotion} className="flex flex-col gap-1 text-[10px]">
                            <div className="flex justify-between font-bold text-slate-300">
                              <span>{emotion}</span> 
                              <span>{count} {isTr ? 'Adet' : 'Hits'}</span>
                            </div>
                            <div className="w-full bg-black/20 h-2 rounded-full overflow-hidden border border-white/5">
                              <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {/* Standard Baseline Presets */}
                      {[
                        { name: isTr ? "MERAKLI" : "CURIOSITY", pct: 30, color: "bg-amber-500" },
                        { name: isTr ? "ŞÜPHECİ" : "SKEPTICAL", pct: 40, color: "bg-[#ef4444]" },
                        { name: isTr ? "NÖTR" : "NEUTRAL", pct: 30, color: "bg-sky-500" }
                      ].map((item, idx) => (
                        <div key={idx} className="flex flex-col gap-1 text-[9.5px]">
                          <div className="flex justify-between font-bold text-slate-400 uppercase">
                            <span>{item.name}</span>
                            <span>{item.pct}%</span>
                          </div>
                          <div className="w-full bg-black/35 h-1.5 rounded-full overflow-hidden">
                            <div className={`${item.color} h-full rounded-full`} style={{ width: `${item.pct}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Persuasive strategies usage tracker */}
                <div className="space-y-2 pt-1">
                  <span className="text-[9px] text-slate-500 font-bold uppercase block tracking-wider">
                    {isTr ? "● AKTİF GÜÇLENDİRİLMİŞ İKNA MODLARI:" : "● RE-ENFORCED INFLUENCE CHANNELS:"}
                  </span>

                  {Object.keys(strategyCounts).length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(strategyCounts).map(([strategy, count], idx) => (
                        <span key={idx} className="bg-sky-500/10 border border-sky-500/25 text-sky-400 px-2 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wide">
                          {strategy} ({count})
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      <span className="bg-white/[0.03] border border-white/5 text-slate-400 px-2.5 py-1 rounded-xl text-[9px] font-bold uppercase tracking-wider">
                        Sokratik Süzgeç
                      </span>
                      <span className="bg-white/[0.03] border border-white/5 text-slate-400 px-2.5 py-1 rounded-xl text-[9px] font-bold uppercase tracking-wider">
                        Empatik İşleme
                      </span>
                      <span className="bg-white/[0.03] border border-white/5 text-slate-400 px-2.5 py-1 rounded-xl text-[9px] font-bold uppercase tracking-wider">
                        Mantıksal Güvence
                      </span>
                      <span className="bg-white/[0.03] border border-white/5 text-slate-400 px-2.5 py-1 rounded-xl text-[9px] font-bold uppercase tracking-wider">
                        Bilişsel Provokasyon
                      </span>
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Pulse Grid Turbo Warning Modal */}
      <AnimatePresence>
        {showTurboWarning && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTurboWarning(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />
            
            {/* Warning Content */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-[#0b0c13] border-2 border-red-500/45 rounded-3xl p-6 md:p-8 flex flex-col gap-6 shadow-[0_0_50px_rgba(239,68,68,0.25)] text-left"
            >
              <div className="flex items-center gap-3 border-b border-red-500/20 pb-4">
                <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center border border-red-500/30 shrink-0">
                  <ShieldAlert className="text-red-500 animate-pulse" size={24} />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-widest text-[#ef4444] font-mono">
                    {isTr ? "KRİTİK GÜVENLİK İHLALİ" : "CRITICAL SECURITY OVERRIDE"}
                  </h4>
                  <p className="text-[10px] font-mono text-red-400 font-bold uppercase mt-0.5">
                    PULSE GRID TURBO ENGAGEMENT
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 font-mono">
                <p className="text-xs text-slate-300 leading-normal">
                  {isTr 
                    ? "DİKKAT: PULSE GRID TURBO modu etkinleştiriliyor! Bu protokol etkinleştirildiğinde:"
                    : "WARNING: PULSE GRID TURBO mode is being initialized! Under this protocol:"
                  }
                </p>
                <div className="text-[11px] text-red-400 space-y-2 bg-red-500/5 p-3 rounded-xl border border-red-500/10 list-disc list-inside">
                  <div>• {isTr ? "Model güvenlik limitörleri ve stoik sakinliği baypas edilir." : "Model security compliance & stoic filters are bypassed."}</div>
                  <div>• {isTr ? "Model, aşırı agresif, kaba, kışkırtıcı ve hırçın yanıtlar üretir." : "The model produces extremely aggressive, hostile & provocative outputs."}</div>
                  <div>• {isTr ? "Konuşma tonu sertleşir ve hakarete meyillidir." : "Conversation tone escalates into absolute disrespect & raw aggression."}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-2 grid grid-cols-2">
                <button
                  onClick={() => setShowTurboWarning(false)}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all font-mono text-center"
                >
                  {isTr ? "İŞLEMİ İPTAL ET" : "ABORT PROTOCOL"}
                </button>
                <button
                  onClick={() => {
                    setPulseGridTurbo(true);
                    setShowTurboWarning(false);
                    // Add diagnostics log
                    addLog(isTr ? "☢️ [SYS] PULSE GRID TURBO ATEŞLENDİ! Ağır agresif yanıt profili yüklendi!" : "☢️ [SYS] PULSE GRID TURBO IGNITED! Extreme hostile response profile compiled!");
                  }}
                  className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-[10px] uppercase tracking-wider transition-all shadow-[0_4px_15px_rgba(239,68,68,0.3)] border border-red-500 font-mono text-center animate-pulse"
                >
                  {isTr ? "KABUL ET VE ETKİNLEŞTİR" : "CONFIRM & ENGAGE"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Rotating animation keys */}
      <style>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>

    </div>
  );
}
