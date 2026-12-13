'use client';

import React, { useMemo, useState } from 'react';
import { X, Search, Volume2, Star, Check, Plus, BookOpen } from 'lucide-react';
import { getAllVocabulary, VocabItem } from '../../data/vocabulary';
import { useApp } from '../../context/AppContext';
import { soundManager } from '../../utils/audio';

interface VocabularyDrawerProps {
  onClose: () => void;
}

type VocabFilter = 'important' | 'learned' | 'all';

export function VocabularyDrawer({ onClose }: VocabularyDrawerProps) {
  const { stats, addMistakeCard } = useApp();
  const [filter, setFilter] = useState<VocabFilter>('important');
  const [query, setQuery] = useState('');

  const allWords = useMemo(() => getAllVocabulary(), []);

  const learnedReviewSet = useMemo(
    () => new Set(stats.reviewCards.filter((c) => c.learned).map((c) => c.sq.toLowerCase())),
    [stats.reviewCards]
  );
  const inDeckSet = useMemo(
    () => new Set(stats.reviewCards.map((c) => c.sq.toLowerCase())),
    [stats.reviewCards]
  );

  const isLearned = (item: VocabItem) =>
    stats.completedLessonIds.includes(item.lessonId) || learnedReviewSet.has(item.sq.toLowerCase());

  const counts = useMemo(() => ({
    important: allWords.filter((w) => w.important).length,
    learned: allWords.filter((w) => isLearned(w)).length,
    all: allWords.length,
  }), [allWords, stats.completedLessonIds, learnedReviewSet]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allWords.filter((item) => {
      if (filter === 'important' && !item.important) return false;
      if (filter === 'learned' && !isLearned(item)) return false;
      if (q && !item.sq.toLowerCase().includes(q) && !item.de.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allWords, filter, query, stats.completedLessonIds, learnedReviewSet]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end select-none" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-red-100 text-red-600">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 leading-tight">Vokabelheft</h2>
              <p className="text-[11px] text-slate-500">{counts.learned} von {counts.all} Wörtern gelernt</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Tabs */}
        <div className="p-3 border-b border-slate-100 space-y-2.5 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Albanisch oder Deutsch suchen..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-100 rounded-xl border border-transparent focus:border-red-300 focus:bg-white outline-none transition"
            />
          </div>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
            <button
              onClick={() => setFilter('important')}
              className={`py-1.5 rounded-lg transition ${filter === 'important' ? 'bg-white text-amber-600 shadow-xs' : 'text-slate-500'}`}
            >
              ⭐ Wichtig ({counts.important})
            </button>
            <button
              onClick={() => setFilter('learned')}
              className={`py-1.5 rounded-lg transition ${filter === 'learned' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-500'}`}
            >
              ✓ Gelernt ({counts.learned})
            </button>
            <button
              onClick={() => setFilter('all')}
              className={`py-1.5 rounded-lg transition ${filter === 'all' ? 'bg-white text-red-600 shadow-xs' : 'text-slate-500'}`}
            >
              Alle ({counts.all})
            </button>
          </div>
        </div>

        {/* Word List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-slate-50/50">
          {filtered.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="text-sm font-bold text-slate-700 mb-1">Keine Wörter gefunden</p>
              <p className="text-xs text-slate-400">
                {filter === 'learned'
                  ? 'Schließe Lektionen ab oder markiere Karten als gelernt.'
                  : 'Versuche einen anderen Suchbegriff.'}
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const learned = isLearned(item);
              const inDeck = inDeckSet.has(item.sq.toLowerCase());
              return (
                <div key={item.id} className="bg-white border border-slate-200/90 rounded-2xl p-3 flex items-center justify-between gap-2 shadow-2xs">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-black text-sm text-slate-900">{item.sq}</span>
                      {item.important && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${learned ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {learned ? 'Gelernt' : `Neu · E${item.unitNumber}`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">{item.de}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => soundManager.speakAlbanian(item.sq)}
                      className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 active:scale-95 transition"
                      title="Anhören"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      disabled={inDeck}
                      onClick={() => addMistakeCard({ sq: item.sq, de: item.de, grammarNote: `Einheit ${item.unitNumber}: ${item.unitTitle}` })}
                      className={`p-2 rounded-xl text-xs font-bold transition ${
                        inDeck ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-95'
                      }`}
                      title={inDeck ? 'Im Wiederholen-Deck' : 'Zum Üben merken'}
                    >
                      {inDeck ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
