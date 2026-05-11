/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  History, 
  Play, 
  Plus, 
  Minus, 
  RotateCcw, 
  Timer, 
  ChevronLeft,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { Screen, MatchSession, Team } from './types';
import { storage } from './lib/storage';

const QUARTER_TIME = 10 * 60; // 10 minutes in seconds

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('setup');
  const [teamA, setTeamA] = useState<Team>({ name: 'Team A', score: 0 });
  const [teamB, setTeamB] = useState<Team>({ name: 'Team B', score: 0 });
  const [quarter, setQuarter] = useState(1);
  const [timeLeft, setTimeLeft] = useState(QUARTER_TIME);
  const [timerActive, setTimerActive] = useState(false);
  const [history, setHistory] = useState<MatchSession[]>([]);
  const [vibrateEnabled, setVibrateEnabled] = useState(true);

  // Load history on mount
  useEffect(() => {
    setHistory(storage.getHistory());
  }, []);

  const triggerFeedback = useCallback(() => {
    if (vibrateEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(50);
    }
  }, [vibrateEnabled]);

  const resetGame = () => {
    setTeamA(prev => ({ ...prev, score: 0 }));
    setTeamB(prev => ({ ...prev, score: 0 }));
    setQuarter(1);
    setTimeLeft(QUARTER_TIME);
    setTimerActive(false);
  };

  const startNewGame = (aName: string, bName: string) => {
    const finalAName = aName.trim() || 'Team A';
    const finalBName = bName.trim() || 'Team B';
    setTeamA({ name: finalAName, score: 0 });
    setTeamB({ name: finalBName, score: 0 });
    setQuarter(1);
    setTimeLeft(QUARTER_TIME);
    setTimerActive(false);
    setCurrentScreen('scoreboard');
  };

  const saveMatch = () => {
    const match: MatchSession = {
      id: crypto.randomUUID(),
      teamA,
      teamB,
      quarter,
      date: new Date().toISOString(),
      duration: QUARTER_TIME - timeLeft,
      isFinished: true
    };
    storage.saveMatch(match);
    setHistory(storage.getHistory());
    setCurrentScreen('history');
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-orange-500/30">
      <AnimatePresence mode="wait">
        {currentScreen === 'setup' && (
          <SetupScreen 
            key="setup" 
            onStart={startNewGame} 
            onViewHistory={() => setCurrentScreen('history')} 
          />
        )}
        {currentScreen === 'scoreboard' && (
          <ScoreboardScreen 
            key="scoreboard"
            teamA={teamA}
            teamB={teamB}
            setTeamA={setTeamA}
            setTeamB={setTeamB}
            quarter={quarter}
            setQuarter={setQuarter}
            timeLeft={timeLeft}
            setTimeLeft={setTimeLeft}
            timerActive={timerActive}
            setTimerActive={setTimerActive}
            onBack={() => setCurrentScreen('setup')}
            onFinish={saveMatch}
            triggerFeedback={triggerFeedback}
          />
        )}
        {currentScreen === 'history' && (
          <HistoryScreen 
            key="history"
            history={history}
            onBack={() => setCurrentScreen('setup')}
            onClear={() => {
              storage.clearHistory();
              setHistory([]);
            }}
            onDeleteMatch={(id) => {
              storage.deleteMatch(id);
              setHistory(storage.getHistory());
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function SetupScreen({ onStart, onViewHistory }: { onStart: (a: string, b: string) => void, onViewHistory: () => void, key?: string }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col items-center justify-center p-6 min-h-screen max-w-md mx-auto"
    >
      <div className="w-20 h-20 bg-orange-600 rounded-full flex items-center justify-center shadow-lg shadow-orange-900/40 mb-8 border-4 border-orange-500">
        <Trophy className="w-10 h-10 text-white" />
      </div>
      
      <h1 className="text-4xl font-black italic tracking-tighter mb-2 text-orange-500 uppercase">HoopsScore</h1>
      <p className="text-neutral-400 mb-8 font-medium">Daily School League Scoreboard</p>

      <div className="w-full space-y-4 mb-8">
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-2 ml-1 text-left w-full">Team A Name</label>
          <input 
            type="text" 
            value={a} 
            onChange={(e) => setA(e.target.value)}
            className="w-full bg-neutral-900 border-2 border-neutral-800 rounded-2xl p-4 text-lg font-bold focus:border-orange-500 focus:outline-none transition-colors"
            placeholder="Enter Team A"
            id="team-a-input"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-neutral-500 mb-2 ml-1 text-left w-full">Team B Name</label>
          <input 
            type="text" 
            value={b} 
            onChange={(e) => setB(e.target.value)}
            className="w-full bg-neutral-900 border-2 border-neutral-800 rounded-2xl p-4 text-lg font-bold focus:border-orange-500 focus:outline-none transition-colors"
            placeholder="Enter Team B"
            id="team-b-input"
          />
        </div>
      </div>

      <div className="w-full space-y-3">
        <button 
          onClick={() => onStart(a, b)}
          className="w-full bg-orange-600 hover:bg-orange-500 active:scale-[0.98] py-5 rounded-2xl flex items-center justify-center gap-3 text-xl font-black uppercase transition-all shadow-xl shadow-orange-900/20"
          id="btn-start-game"
        >
          <Play fill="currentColor" className="w-6 h-6" />
          Start Match
        </button>
        <button 
          onClick={onViewHistory}
          className="w-full bg-neutral-900 hover:bg-neutral-800 active:scale-[0.98] py-5 rounded-2xl flex items-center justify-center gap-3 text-lg font-bold text-neutral-300 transition-all border-2 border-neutral-800"
          id="btn-view-history"
        >
          <History className="w-5 h-5" />
          Game History
        </button>
      </div>
    </motion.div>
  );
}

function ScoreboardScreen({ 
  teamA, teamB, setTeamA, setTeamB, quarter, setQuarter, 
  timeLeft, setTimeLeft, timerActive, setTimerActive, 
  onBack, onFinish, triggerFeedback 
}: any) {

  useEffect(() => {
    let interval: any;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((t: number) => Math.max(0, t - 1));
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const updateScore = (team: 'A' | 'B', delta: number) => {
    triggerFeedback();
    if (team === 'A') {
      setTeamA({ ...teamA, score: Math.max(0, teamA.score + delta) });
    } else {
      setTeamB({ ...teamB, score: Math.max(0, teamB.score + delta) });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col h-screen md:p-8"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-neutral-800">
        <button onClick={onBack} className="p-2 hover:bg-neutral-900 rounded-full transition-colors" id="btn-back">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-xs font-black uppercase tracking-tighter text-neutral-500">Quarter</span>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((q) => (
              <button 
                key={q}
                onClick={() => { triggerFeedback(); setQuarter(q); }}
                className={`w-8 h-8 rounded-lg font-bold text-sm transition-all ${quarter === q ? 'bg-orange-600' : 'bg-neutral-800 text-neutral-500'}`}
                id={`btn-q${q}`}
              >
                Q{q}
              </button>
            ))}
          </div>
        </div>
        <button onClick={onFinish} className="px-4 py-2 bg-neutral-900 rounded-full text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-white" id="btn-done">
          Done
        </button>
      </div>

      {/* Main Score Area */}
      <div className="flex-1 grid grid-cols-2 min-h-0">
        <div className="flex flex-col bg-neutral-950 items-center justify-center p-4 border-r border-neutral-800/50 relative overflow-hidden group">
          <div className="absolute inset-0 bg-orange-600/5 opacity-0 group-active:opacity-100 transition-opacity" />
          <h2 className="text-sm md:text-lg font-black uppercase tracking-widest text-neutral-500 mb-2 text-center line-clamp-1 z-10">{teamA.name}</h2>
          <motion.div 
            key={teamA.score}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-[100px] sm:text-[140px] md:text-[200px] font-black leading-none tabular-nums text-orange-500 drop-shadow-[0_0_30px_rgba(249,115,22,0.4)] z-10 cursor-pointer"
            onClick={() => updateScore('A', 1)}
          >
            {teamA.score}
          </motion.div>
        </div>
        <div className="flex flex-col bg-neutral-950 items-center justify-center p-4 relative overflow-hidden group">
          <div className="absolute inset-0 bg-white/5 opacity-0 group-active:opacity-100 transition-opacity" />
          <h2 className="text-sm md:text-lg font-black uppercase tracking-widest text-neutral-500 mb-2 text-center line-clamp-1 z-10">{teamB.name}</h2>
          <motion.div 
            key={teamB.score}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-[100px] sm:text-[140px] md:text-[200px] font-black leading-none tabular-nums text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.2)] z-10 cursor-pointer"
            onClick={() => updateScore('B', 1)}
          >
            {teamB.score}
          </motion.div>
        </div>
      </div>

      {/* Timer Bar */}
      <div className="bg-neutral-900/50 py-4 border-y border-neutral-800 flex flex-col items-center">
        <div className={`text-6xl font-black font-mono tracking-tighter tabular-nums mb-2 ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-neutral-300'}`}>
          {formatTime(timeLeft)}
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => { triggerFeedback(); setTimerActive(!timerActive); }}
            className={`px-8 py-3 rounded-2xl flex items-center gap-2 font-black uppercase tracking-widest transition-all ${timerActive ? 'bg-red-600/20 text-red-500' : 'bg-green-600/20 text-green-500'}`}
            id="btn-timer-toggle"
          >
            {timerActive ? 'Stop' : 'Start'}
          </button>
          <button 
            onClick={() => { triggerFeedback(); setTimeLeft(QUARTER_TIME); setTimerActive(false); }}
            className="p-3 bg-neutral-800 rounded-2xl text-neutral-400"
            id="btn-timer-reset"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="p-4 grid grid-cols-2 gap-4 bg-black pb-8">
        <div className="grid grid-cols-2 gap-2">
          <ScoreBtn label="+1" onClick={() => updateScore('A', 1)} />
          <ScoreBtn label="+2" onClick={() => updateScore('A', 2)} />
          <ScoreBtn label="+3" onClick={() => updateScore('A', 3)} className="col-span-2" />
          <div className="col-span-2">
            <button onClick={() => updateScore('A', -1)} className="w-full flex items-center justify-center py-2 bg-neutral-900 rounded-xl text-neutral-600 active:bg-neutral-800" id="btn-a-minus">
              <Minus className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <ScoreBtn label="+1" onClick={() => updateScore('B', 1)} isB />
          <ScoreBtn label="+2" onClick={() => updateScore('B', 2)} isB />
          <ScoreBtn label="+3" onClick={() => updateScore('B', 3)} className="col-span-2" isB />
          <div className="col-span-2">
            <button onClick={() => updateScore('B', -1)} className="w-full flex items-center justify-center py-2 bg-neutral-900 rounded-xl text-neutral-600 active:bg-neutral-800" id="btn-b-minus">
              <Minus className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ScoreBtn({ label, onClick, className = "", isB = false }: any) {
  return (
    <button 
      onClick={onClick}
      className={`active:scale-[0.95] py-4 rounded-2xl font-black text-2xl transition-all shadow-lg ${isB ? 'bg-neutral-100 text-black shadow-neutral-900/40' : 'bg-orange-600 text-white shadow-orange-900/40'} ${className}`}
      id={`btn-add-${label}-${isB ? 'B' : 'A'}`}
    >
      {label}
    </button>
  );
}

function HistoryScreen({ history, onBack, onClear, onDeleteMatch }: { history: MatchSession[], onBack: () => void, onClear: () => void, onDeleteMatch: (id: string) => void, key?: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-screen max-w-2xl mx-auto"
    >
      <div className="flex items-center justify-between p-6 bg-neutral-950 sticky top-0 z-10">
        <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 font-bold" id="btn-history-back">
          <ChevronLeft className="w-6 h-6" />
          Back
        </button>
        <h1 className="text-xl font-black uppercase italic tracking-tighter">History</h1>
        <button onClick={() => { if(confirm('Clear all history?')) onClear(); }} className="text-neutral-600 hover:text-red-500 transition-colors" id="btn-clear-history">
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-20 space-y-4">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-neutral-600 space-y-4">
            <div className="w-16 h-16 rounded-full bg-neutral-900 flex items-center justify-center">
              <History className="w-8 h-8 opacity-20" />
            </div>
            <p className="font-bold">No matches played yet</p>
          </div>
        ) : (
          history.map((match) => (
            <div key={match.id} className="bg-neutral-900/50 border border-neutral-800 rounded-3xl p-5 hover:border-neutral-700 transition-all group relative">
              <button 
                onClick={() => { if(confirm('Delete this match?')) onDeleteMatch(match.id); }}
                className="absolute top-4 right-4 p-2 text-neutral-700 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                title="Delete Match"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-500">
                  {new Date(match.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <CheckCircle2 className="w-4 h-4 text-green-500 opacity-50 mr-8 md:mr-0" />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex-1 text-center">
                  <p className="text-xs font-black uppercase tracking-tight text-neutral-500 mb-1 truncate">{match.teamA.name}</p>
                  <p className={`text-4xl font-black ${match.teamA.score > match.teamB.score ? 'text-orange-500' : 'text-white'}`}>
                    {match.teamA.score}
                  </p>
                </div>
                
                <div className="px-4">
                  <div className="w-px h-10 bg-neutral-800" />
                </div>
                
                <div className="flex-1 text-center">
                  <p className="text-xs font-black uppercase tracking-tight text-neutral-500 mb-1 truncate">{match.teamB.name}</p>
                  <p className={`text-4xl font-black ${match.teamB.score > match.teamA.score ? 'text-orange-500' : 'text-white'}`}>
                    {match.teamB.score}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
