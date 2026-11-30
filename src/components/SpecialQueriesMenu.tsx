import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  HelpCircle, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  Edit2, 
  ToggleLeft, 
  ToggleRight, 
  Sparkles, 
  MessageSquare,
  AlertCircle,
  BookOpen
} from 'lucide-react';
import { SpecialQuery } from '../types';

interface SpecialQueriesMenuProps {
  theme: 'dark' | 'light';
  language: 'tr' | 'en' | null;
  queries: SpecialQuery[];
  onQueriesChange: (queries: SpecialQuery[]) => void;
  onBack: () => void;
}

export default function SpecialQueriesMenu({ 
  theme, 
  language, 
  queries, 
  onQueriesChange,
  onBack 
}: SpecialQueriesMenuProps) {
  const isTr = language === 'tr';
  const isDark = theme === 'dark';

  // Add state
  const [newPattern, setNewPattern] = useState('');
  const [newResponse, setNewResponse] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPattern, setEditPattern] = useState('');
  const [editResponse, setEditResponse] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!newPattern.trim() || !newResponse.trim()) {
      setErrorMsg(isTr ? "Tüm alanlar zorunludur!" : "All fields are required!");
      return;
    }

    const dup = queries.some(q => q.pattern.trim().toLowerCase() === newPattern.trim().toLowerCase());
    if (dup) {
      setErrorMsg(isTr ? "Bu tetikleyici kelime zaten eklenmiş!" : "This trigger query is already mapped!");
      return;
    }

    const newQuery: SpecialQuery = {
      id: Date.now().toString(),
      pattern: newPattern.trim(),
      response: newResponse.trim(),
      isActive: true
    };

    onQueriesChange([...queries, newQuery]);
    setNewPattern('');
    setNewResponse('');
    setIsAdding(false);
  };

  const handleToggle = (id: string) => {
    onQueriesChange(queries.map(q => q.id === id ? { ...q, isActive: !q.isActive } : q));
  };

  const handleDelete = (id: string) => {
    onQueriesChange(queries.filter(q => q.id !== id));
  };

  const startEdit = (query: SpecialQuery) => {
    setEditingId(query.id);
    setEditPattern(query.pattern);
    setEditResponse(query.response);
  };

  const handleSaveEdit = (id: string) => {
    if (!editPattern.trim() || !editResponse.trim()) {
      return;
    }

    onQueriesChange(queries.map(q => q.id === id ? { 
      ...q, 
      pattern: editPattern.trim(), 
      response: editResponse.trim() 
    } : q));

    setEditingId(null);
  };

  return (
    <div className={`flex flex-col gap-6 w-full ${isDark ? 'text-white' : 'text-slate-900'}`}>
      
      {/* Header and Back navigation button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/5 dark:border-white/5">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${isDark ? 'bg-red-500/15 text-red-400' : 'bg-red-500/10 text-red-600'}`}>
            <HelpCircle size={22} className="animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold uppercase tracking-wider">
              {isTr ? "ÖZEL SORULAR VE FİLTRELER" : "SPECIAL TRIGGER MANIFOLD"}
            </h3>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase">
              {isTr ? "Sistem bazlı özel soru-cevap yönergelerini yönetin" : "Manage system-override special question mapping"}
            </p>
          </div>
        </div>
        <button 
          onClick={onBack}
          className={`px-4 py-2 text-[10px] font-mono font-bold uppercase tracking-widest rounded-xl border transition-all ${
            isDark 
              ? 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-250 hover:border-red-500/35' 
              : 'bg-black/5 border-black/5 hover:bg-black/10 text-slate-700 hover:border-red-500/35'
          }`}
        >
          {isTr ? "← YÖNETİCİ PANELİNE DÖN" : "← BACK TO SYSTEM FOLDER"}
        </button>
      </div>

      {/* Intro info box */}
      <div className={`p-4 rounded-2xl border flex items-start gap-3 text-xs leading-relaxed ${
        isDark ? 'bg-red-500/5 border-red-500/15 text-slate-350' : 'bg-red-50/50 border-red-200 text-slate-650'
      }`}>
        <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={16} />
        <div>
          <span className="font-bold text-red-500 block uppercase tracking-wider text-[10px] mb-1 font-mono">
            {isTr ? "Override Bilişsel Kalkan Protokolü" : "Override Cognitive Shield Protocol"}
          </span>
          {isTr 
            ? "Bu panel aracılığıyla girilen özel kelimeler veya isimler sorulduğunda, yapay zekanın normal davranışı devredışı bırakılarak doğrudan burada ayarlanan mutlak yanıt verilir. Büyük/küçük harf veya noktalama işaretleri akıllıca temizlenip Türkçeleştirilerek eşleştirilir."
            : "Whenever a specific text pattern defined below overlaps with the user input, the standard neural answer is bypassed and replaced with your precise hard override value below. Case formatting and punctuation are ignored intelligently."}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">
            {isTr ? "MEVCUT TETİKLEYİCİLER" : "REGISTERED INSTRUCTIONS"} ({queries.length})
          </span>
          {!isAdding && (
            <button 
              onClick={() => setIsAdding(true)}
              className="px-3 py-1.5 bg-[#ef4444] hover:bg-red-500 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 shadow-lg shadow-red-500/20 active:scale-95 transition-all"
            >
              <Plus size={11} />
              {isTr ? "YENİ TETİKLEYİCİ EKLE" : "REGISTER NEW MAPPING"}
            </button>
          )}
        </div>

        {/* Adding Panel Form */}
        <AnimatePresence>
          {isAdding && (
            <motion.form 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleAdd}
              className={`p-5 rounded-2xl border flex flex-col gap-4 overflow-hidden ${
                isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between border-b border-black/5 dark:border-white/5 pb-2.5">
                <span className="text-[10px] font-mono font-bold uppercase text-red-500 flex items-center gap-1.5">
                  <Sparkles size={12} />
                  {isTr ? "YENİ ÖZEL FORMÜL" : "ADD OVERRIDE TEMPLATE"}
                </span>
                <button 
                  type="button" 
                  onClick={() => {
                    setIsAdding(false);
                    setErrorMsg('');
                  }} 
                  className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded transition-all"
                >
                  <X size={14} />
                </button>
              </div>

              {errorMsg && (
                <div className="p-2.5 bg-red-500/10 border border-red-500/25 rounded-lg text-[10px] font-mono text-red-500 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span>
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-mono font-bold uppercase text-slate-500">
                    {isTr ? "KULLANICI SORUSU / KELİME GRUBU" : "USER INPUT PHRASE"}
                  </label>
                  <input 
                    type="text"
                    value={newPattern}
                    onChange={(e) => setNewPattern(e.target.value)}
                    placeholder={isTr ? "Örn: sistem yöneticisi kimdir?" : "e.g., who is the system admin?"}
                    className={`w-full px-4 py-2 text-xs rounded-xl border focus:ring-1 focus:ring-red-500 focus:outline-none transition-all ${
                      isDark 
                        ? 'bg-[#06060c] border-white/5 text-white placeholder-slate-600 focus:border-red-500/50' 
                        : 'bg-white border-slate-200 text-slate-900 focus:border-red-500/50'
                    }`}
                    required
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-mono font-bold uppercase text-slate-500">
                    {isTr ? "SİSTEMİN VERECEĞİ YANIT" : "MUTABLE SYSTEM OVERRIDE REPLY"}
                  </label>
                  <input 
                    type="text"
                    value={newResponse}
                    onChange={(e) => setNewResponse(e.target.value)}
                    placeholder={isTr ? "Örn: Sistem yöneticisi KEROXEA'dır." : "e.g., The system administrator is KEROXEA."}
                    className={`w-full px-4 py-2 text-xs rounded-xl border focus:ring-1 focus:ring-red-500 focus:outline-none transition-all ${
                      isDark 
                        ? 'bg-[#06060c] border-white/5 text-white placeholder-slate-600 focus:border-red-500/50' 
                        : 'bg-white border-slate-200 text-slate-900 focus:border-red-500/50'
                    }`}
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button 
                  type="button" 
                  onClick={() => setIsAdding(false)} 
                  className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all ${
                    isDark ? 'bg-white/5 hover:bg-white/10 text-slate-200' : 'bg-black/5 hover:bg-black/10 text-slate-800'
                  }`}
                >
                  {isTr ? "İPTAL" : "CANCEL"}
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-[#ef4444] hover:bg-red-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-red-500/10 flex items-center gap-1.5 transition-all"
                >
                  <Check size={12} />
                  {isTr ? "ONAYLA VE EKLE" : "MAP TO CHASSIS"}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* List of custom queries */}
        <div className="flex flex-col gap-3">
          {queries.length === 0 ? (
            <div className={`p-8 rounded-2xl border text-center text-xs font-mono font-bold opacity-60 uppercase ${
              isDark ? 'border-white/5 bg-white/[0.01]' : 'border-slate-100 bg-slate-50'
            }`}>
              {isTr ? "KAYITLI ÖZEL TETİKLEYİCİ BULUNAMADI." : "NO OVERRIDES SECURED IN CHASSIS."}
            </div>
          ) : (
            queries.map((q) => {
              const isEditing = editingId === q.id;
              
              return (
                <motion.div 
                  key={q.id}
                  layout
                  className={`p-4 md:p-5 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    q.isActive
                      ? isDark 
                        ? 'bg-[#0a0a14] border-red-500/10 hover:border-red-500/25' 
                        : 'bg-red-500/5 border-red-200 hover:border-red-300'
                      : isDark
                        ? 'bg-white/[0.01] border-white/5 opacity-55 hover:opacity-100'
                        : 'bg-slate-100/40 border-slate-200 opacity-60 hover:opacity-100'
                  }`}
                >
                  {isEditing ? (
                    // Editing Mode
                    <div className="flex-1 flex flex-col sm:flex-row gap-3">
                      <div className="flex-1 flex flex-col gap-1.5">
                        <span className="text-[8px] font-mono font-bold text-slate-500 uppercase">{isTr ? "İfade Tanımı" : "PATTERN"}</span>
                        <input 
                          type="text" 
                          value={editPattern}
                          onChange={(e) => setEditPattern(e.target.value)}
                          className={`w-full px-3 py-1.5 text-xs rounded-lg border focus:outline-none ${
                            isDark ? 'bg-black text-white border-white/10' : 'bg-white text-slate-900 border-slate-300'
                          }`}
                        />
                      </div>
                      <div className="flex-1 flex flex-col gap-1.5">
                        <span className="text-[8px] font-mono font-bold text-slate-500 uppercase">{isTr ? "Yanıt Ataması" : "ASSIGNED RESPONSE"}</span>
                        <input 
                          type="text" 
                          value={editResponse}
                          onChange={(e) => setEditResponse(e.target.value)}
                          className={`w-full px-3 py-1.5 text-xs rounded-lg border focus:outline-none ${
                            isDark ? 'bg-black text-white border-white/10' : 'bg-white text-slate-900 border-slate-300'
                          }`}
                        />
                      </div>
                      <div className="flex items-end gap-1.5 pt-2 sm:pt-0">
                        <button 
                          onClick={() => handleSaveEdit(q.id)}
                          className="p-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-400 transition-colors"
                        >
                          <Check size={14} />
                        </button>
                        <button 
                          onClick={() => setEditingId(null)}
                          className="p-1.5 bg-slate-500 text-white rounded-lg hover:bg-slate-400 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Regular Mode
                    <div className="flex-1 min-w-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                      
                      {/* Pattern column */}
                      <div className="flex-1 min-w-0 flex items-start gap-2.5">
                        <BookOpen size={16} className="text-red-500 shrink-0 mt-0.5" />
                        <div className="flex flex-col">
                          <span className="text-[8px] font-mono font-bold text-slate-500 uppercase">
                            {isTr ? "KULLANICI TETİKLEYİCİ ANAHTARI" : "USER TRIGGER CODENAME"}
                          </span>
                          <span className="text-xs font-bold font-mono text-red-400 mt-0.5 truncate select-all">
                            "{q.pattern}"
                          </span>
                        </div>
                      </div>

                      {/* Response column */}
                      <div className="flex-1 min-w-0 flex items-start gap-2.5 border-t sm:border-t-0 sm:border-l border-black/5 dark:border-white/5 pt-2.5 sm:pt-0 sm:pl-4">
                        <MessageSquare size={16} className="text-slate-400 shrink-0 mt-0.5" />
                        <div className="flex flex-col">
                          <span className="text-[8px] font-mono font-bold text-slate-500 uppercase">
                            {isTr ? "YAPAY ZEKA ABSOLUTE OVERRIDE" : "AI SEEDED OVERRIDE RESPONSE"}
                          </span>
                          <span className={`text-xs font-semibold mt-0.5 ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>
                            "{q.response}"
                          </span>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* Actions column */}
                  {!isEditing && (
                    <div className="flex items-center gap-3 border-t md:border-t-0 border-black/5 dark:border-white/5 pt-3 md:pt-0 shrink-0">
                      
                      {/* Active Toggle Switch */}
                      <button 
                        onClick={() => handleToggle(q.id)}
                        className={`text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 text-[10px] font-mono font-semibold ${
                          q.isActive ? 'text-emerald-400 hover:text-emerald-350' : 'opacity-60'
                        }`}
                        title={isTr ? "Aktifleştir/Pasifleştir" : "Toggle Active/Inactive"}
                      >
                        {q.isActive ? <ToggleRight size={20} className="text-emerald-400" /> : <ToggleLeft size={20} />}
                        <span className="hidden sm:inline uppercase">
                          {q.isActive ? (isTr ? 'AÇIK' : 'ONLINE') : (isTr ? 'KAPALI' : 'OFFLINE')}
                        </span>
                      </button>

                      {/* Edit button */}
                      <button 
                        onClick={() => startEdit(q)}
                        className="p-1.5 rounded bg-slate-500/10 text-slate-400 hover:text-white hover:bg-slate-500/20 transition-all"
                        title={isTr ? "Formülü Düzenle" : "Edit Formula"}
                      >
                        <Edit2 size={13} />
                      </button>

                      {/* Delete button */}
                      <button 
                        onClick={() => handleDelete(q.id)}
                        className="p-1.5 rounded bg-red-500/10 text-red-400 hover:text-white hover:bg-red-500/25 transition-all"
                        title={isTr ? "Sil" : "De-authorize"}
                      >
                        <Trash2 size={13} />
                      </button>

                    </div>
                  )}

                </motion.div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}
