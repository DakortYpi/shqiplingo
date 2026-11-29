'use client';

import React, { useState } from 'react';
import { Volume2, ArrowRight, ArrowLeft, Sparkles, BookOpen, Gamepad2, Heart } from 'lucide-react';
import { INTRO_SOUNDS, INTRO_FIRST_WORDS, INTRO_QUIZ } from '../../data/intro';
import { soundManager } from '../../utils/audio';

interface IntroModalProps {
  onComplete: (startFirstLesson?: boolean) => void;
  onSkip: () => void;
}

const TOTAL_STEPS = 4;

export function IntroModal({ onComplete, onSkip }: IntroModalProps) {
  const [step, setStep] = useState(0);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  const handleQuizTap = (idx: number) => {
    setQuizChoice(idx);
    if (idx === INTRO_QUIZ.correctIndex) {
      soundManager.playCorrectSound();
    } else {
      soundManager.playMistakeSound();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 select-none">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top bar: Progress dots + Skip button */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex items-center space-x-1.5">
            {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === step ? 'w-6 bg-red-600' : i < step ? 'w-2 bg-red-300' : 'w-2 bg-slate-200'
                }`}
              />
            ))}
          </div>
          <button
            onClick={onSkip}
            className="text-xs font-bold text-slate-400 hover:text-slate-700 px-2.5 py-1 rounded-lg hover:bg-slate-100 transition"
          >
            Überspringen
          </button>
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {step === 0 && (
            <div className="text-center space-y-4 py-2">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-4xl shadow-lg">
                🦅
              </div>
              <h2 className="text-2xl font-black text-slate-900">Mirë se vini bei ShqipLingo!</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Lerne <strong className="text-slate-800">Standardalbanisch</strong> Schritt für Schritt – kostenlos,
                alltagstauglich und auf Deutsch erklärt.
              </p>
              <div className="bg-red-50 border border-red-100 rounded-2xl p-3.5 text-left space-y-1.5">
                <p className="text-xs font-extrabold text-red-700 uppercase tracking-wider">Gut zu wissen</p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Albanisch (<em>Shqip</em>) ist eine ganz eigene Sprache – aber keine Sorge: Man spricht fast jedes Wort genau so aus, wie es geschrieben wird!
                </p>
              </div>
              <button
                onClick={onSkip}
                className="text-xs font-semibold text-slate-400 hover:text-slate-600 underline underline-offset-2 pt-1 block mx-auto"
              >
                Ich kenne schon Grundlagen – direkt zur App
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              <div>
                <h2 className="text-xl font-black text-slate-900">Aussprache leicht gemacht 🔊</h2>
                <p className="text-xs text-slate-500 mt-0.5">Tippe auf eine Karte, um das Beispiel zu hören:</p>
              </div>
              <div className="space-y-2.5">
                {INTRO_SOUNDS.map((card) => (
                  <button
                    key={card.letter}
                    onClick={() => soundManager.speakAlbanian(card.exampleSq)}
                    className="w-full text-left p-3 rounded-2xl border border-slate-200 hover:border-red-300 bg-slate-50/70 active:scale-[0.98] transition flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="inline-block font-black text-sm text-red-600 bg-red-50 px-2 py-0.5 rounded-lg mr-2">
                        {card.letter}
                      </span>
                      <span className="text-xs font-semibold text-slate-700">{card.tip}</span>
                      <p className="text-xs text-slate-500 mt-1">
                        Beispiel: <strong className="text-slate-800">{card.exampleSq}</strong> ({card.exampleDe})
                      </p>
                    </div>
                    <Volume2 className="w-5 h-5 text-red-500 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3.5">
              <div>
                <h2 className="text-xl font-black text-slate-900">Deine ersten 3 Wörter ✨</h2>
                <p className="text-xs text-slate-500 mt-0.5">Tippe zum Anhören – danach ein kleiner Mini-Check:</p>
              </div>
              <div className="space-y-2">
                {INTRO_FIRST_WORDS.map((w) => (
                  <button
                    key={w.sq}
                    onClick={() => soundManager.speakAlbanian(w.sq.split(' / ')[0])}
                    className="w-full p-3 rounded-2xl border border-slate-200 hover:border-emerald-300 bg-white active:scale-[0.98] transition flex items-center justify-between"
                  >
                    <div className="text-left">
                      <p className="font-black text-slate-900 text-sm">{w.sq}</p>
                      <p className="text-xs text-slate-500">{w.de} · <span className="italic">[{w.phonetic}]</span></p>
                    </div>
                    <Volume2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  </button>
                ))}
              </div>
              <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3 space-y-2">
                <p className="text-xs font-bold text-slate-800">{INTRO_QUIZ.question}</p>
                <div className="grid grid-cols-3 gap-2">
                  {INTRO_QUIZ.options.map((opt, idx) => {
                    const isPicked = quizChoice === idx;
                    const isRight = idx === INTRO_QUIZ.correctIndex;
                    const cls = isPicked
                      ? isRight
                        ? 'bg-emerald-500 text-white border-emerald-600'
                        : 'bg-rose-500 text-white border-rose-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400';
                    return (
                      <button
                        key={opt}
                        onClick={() => handleQuizTap(idx)}
                        className={`py-2 px-1.5 rounded-xl border text-[11px] font-bold transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizChoice === INTRO_QUIZ.correctIndex && (
                  <p className="text-[11px] font-bold text-emerald-700">Shumë mirë! (Sehr gut!) 🎉</p>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3.5">
              <h2 className="text-xl font-black text-slate-900">So funktioniert ShqipLingo 🚀</h2>
              <div className="space-y-2.5">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <BookOpen className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700"><strong>Lernen:</strong> Kurze Lektionen von Begrüßung bis Markt &amp; Geschichte – mit „Warum?“-Tipps.</p>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <Heart className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700"><strong>Herzen &amp; Wiederholen:</strong> Fehler landen automatisch als Lernkarten im Tab <em>Wiederholen</em>.</p>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <Gamepad2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-slate-700"><strong>Spiele &amp; KI-Tutor:</strong> Übe im Café-Rollenspiel oder sammle XP in Mini-Spielen.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
          {step > 0 ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2.5 rounded-2xl border border-slate-200 text-slate-600 font-bold text-sm flex items-center gap-1 hover:bg-slate-100 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Zurück
            </button>
          ) : (
            <div />
          )}

          {step < TOTAL_STEPS - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center gap-1.5 shadow-md active:scale-95 transition"
            >
              {step === 0 ? 'Einführung starten' : 'Weiter'} <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => onComplete(true)}
              className="px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm flex items-center gap-1.5 shadow-md active:scale-95 transition"
            >
              <Sparkles className="w-4 h-4" /> Erste Lektion starten
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
