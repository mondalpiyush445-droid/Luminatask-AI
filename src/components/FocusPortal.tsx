import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Award, Coffee, Eye, Sparkles } from 'lucide-react';
import { Task } from '../types';

interface FocusPortalProps {
  tasks: Task[];
}

export default function FocusPortal({ tasks }: FocusPortalProps) {
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(25 * 60); // 25 min standard pomodoro
  const [sessionType, setSessionType] = useState<'focus' | 'break'>('focus');
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [completedSessions, setCompletedSessions] = useState(0);

  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(p => p - 1);
      }, 1000);
    } else if (timeRemaining === 0) {
      setTimerRunning(false);
      if (sessionType === 'focus') {
        alert('Excellent concentration! Time for a well-deserved break.');
        setSessionType('break');
        setTimeRemaining(5 * 60); // 5 min break
        setCompletedSessions(c => c + 1);
      } else {
        alert('Break completed. Let’s focus!');
        setSessionType('focus');
        setTimeRemaining(25 * 60);
      }
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeRemaining, sessionType]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getSelectedTaskTitle = () => {
    const task = tasks.find(t => t.id === selectedTaskId);
    return task ? task.title : 'General Focus';
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto pb-24">
      <div className="text-center md:text-left">
        <h1 className="text-3xl font-extrabold text-[#e2dfff] tracking-tight mb-2">Focus Portal</h1>
        <p className="text-sm text-[#c7c4d8]">Immerse yourself in deep concentration with customizable intervals.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main interactive visualizer */}
        <div className="glass-card rounded-3xl p-8 lg:col-span-2 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[400px]">
          {/* Breathing visual loop behind */}
          <div className={`absolute w-72 h-72 rounded-full bg-[#c3c0ff]/5 filter blur-3xl transition-transform duration-[1000ms] ${timerRunning ? 'scale-150 animate-pulse' : 'scale-100'}`} />

          <div className="relative z-10 space-y-6 flex flex-col items-center">
            <span className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${sessionType === 'focus' ? 'bg-[#bf0f3c]/10 text-[#ffb2b7] border-[#bf0f3c]/25' : 'bg-emerald-500/10 text-[#4edea3] border-emerald-500/25'}`}>
              {sessionType === 'focus' ? 'Focus Interval' : 'Resting Break'}
            </span>

            {/* Timer digits */}
            <h2 className="text-7xl font-black text-white font-mono tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]">
              {formatTime(timeRemaining)}
            </h2>

            {/* Selected Task details */}
            <div className="text-center">
              <span className="text-[10px] uppercase tracking-widest text-[#c7c4d8]/50 font-bold">Focusing On</span>
              <p className="text-sm font-semibold text-white mt-0.5 truncate max-w-xs">{getSelectedTaskTitle()}</p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4 pt-4">
              <button 
                onClick={() => { setTimerRunning(false); setTimeRemaining(sessionType === 'focus' ? 25 * 60 : 5 * 60); }}
                className="p-3.5 rounded-full bg-white/5 hover:bg-white/10 text-[#c7c4d8] hover:text-white transition-all cursor-pointer"
                title="Reset timer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              <button 
                onClick={() => setTimerRunning(!timerRunning)}
                className={`p-5 rounded-full text-[#0f0069] font-bold shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer ${timerRunning ? 'bg-[#ffb2b7]' : 'bg-[#c3c0ff]'}`}
                title={timerRunning ? 'Pause interval' : 'Start interval'}
              >
                {timerRunning ? <Pause className="w-6 h-6 text-[#40000d]" /> : <Play className="w-6 h-6 text-[#0f0069] fill-current pl-0.5" />}
              </button>

              <button 
                onClick={() => {
                  const nextType = sessionType === 'focus' ? 'break' : 'focus';
                  setSessionType(nextType);
                  setTimeRemaining(nextType === 'focus' ? 25 * 60 : 5 * 60);
                  setTimerRunning(false);
                }}
                className="p-3.5 rounded-full bg-white/5 hover:bg-white/10 text-[#c7c4d8] hover:text-white transition-all cursor-pointer"
                title="Toggle interval type"
              >
                {sessionType === 'focus' ? <Coffee className="w-5 h-5 text-amber-300" /> : <Eye className="w-5 h-5 text-[#c3c0ff]" />}
              </button>
            </div>
          </div>
        </div>

        {/* Configuration settings block */}
        <div className="flex flex-col gap-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-white">Target Objective</h3>
            <p className="text-xs text-[#c7c4d8]">Associate your focus session with any active task.</p>
            
            <div className="space-y-2 pt-2">
              <label className="text-[10px] font-bold text-[#c3c0ff] uppercase tracking-wider block">Select Active Task</label>
              <select 
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="w-full bg-[#131b2e]/60 border-none rounded-xl p-3.5 text-white text-xs font-semibold focus:ring-2 focus:ring-[#c3c0ff]/50 neumorph-inset appearance-none outline-none cursor-pointer"
              >
                <option value="" className="bg-[#131b2e]">General Unallocated Focus</option>
                {tasks.filter(t => !t.completed).map(task => (
                  <option key={task.id} value={task.id} className="bg-[#131b2e]">{task.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Award className="w-4.5 h-4.5 text-[#6ffbbe]" />
                Completed Cycles
              </h3>
              <p className="text-xs text-[#c7c4d8] leading-relaxed">
                Aim for 4 focus intervals daily to achieve optical mind states and peak productivity.
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-4">
              {[1, 2, 3, 4].map(idx => (
                <div 
                  key={idx}
                  className={`aspect-square rounded-xl border flex items-center justify-center transition-all ${completedSessions >= idx ? 'bg-[#00a572]/15 text-[#6ffbbe] border-[#00a572]/45 shadow-[0_0_8px_rgba(111,251,190,0.3)]' : 'bg-white/2 border-white/5 text-[#c7c4d8]/20'}`}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
