import React, { useState, useEffect } from 'react';
import { 
  Plus, Calendar as CalendarIcon, Check, Edit2, Trash2, 
  Play, Pause, RotateCcw, Flame, ArrowUpRight, CheckSquare, Sparkles 
} from 'lucide-react';
import { Task } from '../types';
import { createTask, updateTask, deleteTask, simulateRemoteConflict, simulateLocalEditOlder } from '../lib/supabase';

interface DashboardProps {
  tasks: Task[];
  onRefresh: () => void;
  syncStatus: string;
}

export default function Dashboard({ tasks, onRefresh, syncStatus }: DashboardProps) {
  // Input fields
  const [taskTitle, setTaskTitle] = useState('');
  const [dueDate, setDueDate] = useState('Today');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [category, setCategory] = useState('General');

  // Interactive Focus Timer State
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(45 * 60); // 45 minutes default
  const [streakCount, setStreakCount] = useState(8);

  // Edit Task State
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Handle Focus Timer tick
  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
    } else if (timeRemaining === 0) {
      setTimerRunning(false);
      alert('Focus interval complete! Great job focusing.');
      setTimeRemaining(45 * 60);
      setStreakCount(prev => prev + 1);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeRemaining]);

  // Format Focus Timer
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Add Task handler
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    // Map priority based on selected option
    createTask(
      taskTitle.trim(),
      priority,
      category || 'General',
      dueDate
    );

    // Reset input fields
    setTaskTitle('');
    setCategory('General');
    setPriority('medium');
    onRefresh();
  };

  // Toggle Completed handler
  const handleToggleCompleted = (id: string, currentVal: boolean) => {
    updateTask(id, { completed: !currentVal });
    onRefresh();
  };

  // Delete Task handler
  const handleDeleteTask = (id: string) => {
    deleteTask(id);
    onRefresh();
  };

  // Edit inline handler
  const startEditing = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
  };

  const saveEditing = (id: string) => {
    if (!editingTitle.trim()) return;
    updateTask(id, { title: editingTitle.trim() });
    setEditingTaskId(null);
    onRefresh();
  };

  // Helper to trigger remote conflict simulations for testing!
  const triggerConflictDemo = (id: string) => {
    // 1. Simulate a local modification with an OLD timestamp
    simulateLocalEditOlder(id, 'Design high-fidelity mockups (Local Edit)');
    // 2. Simulate a remote modification with a NEW timestamp
    simulateRemoteConflict(id, 'Design high-fidelity mockups (Cloud Overrides!)');
    // 3. Notify user
    alert('Simulated Offline Conflict! Both Local & Cloud databases now have conflicting entries. Click "Sync" in the settings or navigation bar to trigger timestamp-based resolution!');
    onRefresh();
  };

  // Calculated Stats
  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto pb-24">
      {/* Hero Header */}
      <div className="text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#e2dfff] tracking-tight mb-2">
          Workspace Dashboard
        </h1>
        <p className="text-sm md:text-base text-[#c7c4d8] max-w-xl leading-relaxed">
          Organize your thoughts and crush your daily objectives with precision.
        </p>
      </div>

      {/* Task Input Horizontal Glass Bar */}
      <form onSubmit={handleAddTask} className="glass-card rounded-2xl p-4 flex flex-col lg:flex-row gap-4 items-center">
        {/* Task Title Input */}
        <div className="flex-1 w-full relative">
          <CheckSquare className="absolute left-4 top-1/2 -translate-y-1/2 text-[#c7c4d8] w-5 h-5" />
          <input 
            type="text"
            required
            className="w-full bg-[#131b2e]/40 border-none rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-[#c7c4d8]/40 focus:ring-2 focus:ring-[#c3c0ff]/50 neumorph-inset text-sm font-medium outline-none"
            placeholder="What needs to be done?"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
          />
        </div>

        {/* Configurations inputs */}
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 w-full lg:w-auto">
          {/* Due date picker */}
          <div className="relative flex-1 min-w-[120px]">
            <CalendarIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#c7c4d8] w-4 h-4" />
            <select 
              className="w-full bg-[#131b2e]/40 border-none rounded-xl py-3.5 pl-10 pr-3 text-white focus:ring-2 focus:ring-[#c3c0ff]/50 neumorph-inset text-xs font-semibold outline-none appearance-none cursor-pointer"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            >
              <option value="Today" className="bg-[#131b2e]">Today</option>
              <option value="Tomorrow" className="bg-[#131b2e]">Tomorrow</option>
              <option value="This Week" className="bg-[#131b2e]">This Week</option>
            </select>
          </div>

          {/* Category Input */}
          <div className="relative flex-1 min-w-[120px]">
            <input 
              type="text"
              className="w-full bg-[#131b2e]/40 border-none rounded-xl py-3.5 px-4 text-white placeholder-[#c7c4d8]/40 focus:ring-2 focus:ring-[#c3c0ff]/50 neumorph-inset text-xs font-semibold outline-none"
              placeholder="Tag (e.g. Deep Work)"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>

          {/* Priority Select */}
          <div className="relative flex-1 min-w-[100px]">
            <select 
              className="w-full bg-[#131b2e]/40 border-none rounded-xl py-3.5 px-4 text-white focus:ring-2 focus:ring-[#c3c0ff]/50 neumorph-inset text-xs font-semibold outline-none appearance-none cursor-pointer"
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
            >
              <option value="high" className="bg-[#131b2e]">🔥 High</option>
              <option value="medium" className="bg-[#131b2e]">⚡ Medium</option>
              <option value="low" className="bg-[#131b2e]">🌱 Low</option>
            </select>
          </div>

          {/* Submit Button */}
          <button 
            type="submit"
            className="bg-[#c3c0ff] text-[#1d00a5] font-bold text-xs px-6 py-3.5 rounded-xl neumorph-btn hover:shadow-[0_0_20px_rgba(195,192,255,0.5)] active:scale-95 transition-all cursor-pointer flex items-center gap-1 w-full lg:w-auto justify-center"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </div>
      </form>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Completed Stats Card */}
        <div className="glass-card rounded-2xl p-6 flex flex-col gap-2 relative overflow-hidden group hover:border-[#c3c0ff]/30">
          <span className="text-[10px] font-bold text-[#c3c0ff] uppercase tracking-widest">Completed Focus</span>
          <div className="flex justify-between items-end">
            <span className="text-4xl font-extrabold text-white">{completedCount} <span className="text-xs text-[#c7c4d8] font-normal">of {totalCount}</span></span>
            <div className="text-[#4edea3] flex items-center text-xs font-bold bg-[#00a572]/15 px-2 py-0.5 rounded-full border border-[#4edea3]/20">
              {completionPercentage}% Done
            </div>
          </div>
          {/* Animated Progress Bar */}
          <div className="h-1.5 w-full bg-[#2d3449] rounded-full mt-4 overflow-hidden">
            <div 
              style={{ width: `${completionPercentage || 0}%` }}
              className="h-full bg-gradient-to-r from-[#4edea3] to-[#c3c0ff] rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(195,192,255,0.7)]"
            />
          </div>
        </div>

        {/* Focus Timer Bento Block (Interactive) */}
        <div className="glass-card rounded-2xl p-6 flex flex-col gap-2 relative overflow-hidden group hover:border-[#6ffbbe]/30">
          <span className="text-[10px] font-bold text-[#6ffbbe] uppercase tracking-widest">Active Focus Session</span>
          <div className="flex justify-between items-center">
            <span className="text-4xl font-extrabold text-white font-mono tracking-tight">
              {formatTime(timeRemaining)}
            </span>
            <div className="flex items-center gap-1.5">
              <button 
                onClick={() => setTimerRunning(!timerRunning)}
                className={`p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-white cursor-pointer`}
                title={timerRunning ? 'Pause Session' : 'Start Focus Session'}
              >
                {timerRunning ? <Pause className="w-4 h-4 text-amber-300" /> : <Play className="w-4 h-4 text-[#4edea3]" />}
              </button>
              <button 
                onClick={() => { setTimerRunning(false); setTimeRemaining(45 * 60); }}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-[#c7c4d8] hover:text-white cursor-pointer"
                title="Reset Focus Session"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
          <span className="text-[10px] text-[#c7c4d8]/60 mt-1">
            Interval: 45 min deep work cycle
          </span>
        </div>

        {/* Daily Streak Stats Card */}
        <div className="glass-card rounded-2xl p-6 flex flex-col gap-2 overflow-hidden relative group hover:border-[#ffb2b7]/30">
          <span className="text-[10px] font-bold text-[#ffb2b7] uppercase tracking-widest">Daily Streak</span>
          <div className="flex justify-between items-end">
            <span className="text-4xl font-extrabold text-white">{streakCount} Days</span>
            <Flame className="w-8 h-8 text-[#ffb2b7] animate-pulse" />
          </div>
          <div className="absolute -right-6 -bottom-6 opacity-5 group-hover:opacity-10 transition-opacity duration-300">
            <Flame className="w-24 h-24 text-[#ffb2b7]" />
          </div>
        </div>
      </div>

      {/* Task List Section */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            Active Tasks
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/5 text-[#c7c4d8] border border-white/10">
              {tasks.filter(t => !t.completed).length}
            </span>
          </h3>
          <span className="text-[10px] text-[#c7c4d8]/50 italic">
            * Tap check to toggle status
          </span>
        </div>

        {/* Tasks Stack */}
        <div className="grid grid-cols-1 gap-3 max-h-[600px] overflow-y-auto pr-1">
          {tasks.length === 0 ? (
            <div className="glass-card rounded-2xl p-10 text-center flex flex-col items-center justify-center text-[#c7c4d8]/50 border-dashed border-white/5">
              <Sparkles className="w-10 h-10 text-[#c3c0ff]/40 mb-3 animate-bounce" />
              <p className="text-sm font-semibold text-white">All caught up!</p>
              <p className="text-xs mt-1">No active objectives remaining in your workspace.</p>
            </div>
          ) : (
            tasks.map(task => (
              <div 
                key={task.id}
                className={`glass-card rounded-2xl p-4 flex items-center justify-between group transition-all ${task.completed ? 'opacity-50 grayscale bg-white/2 hover:opacity-75' : 'hover:border-white/15'}`}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  {/* Custom Neumorphic Check Circle */}
                  <button
                    onClick={() => handleToggleCompleted(task.id, task.completed)}
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                      task.completed 
                        ? 'bg-[#00a572] border-[#6ffbbe] shadow-[0_0_12px_rgba(111,251,190,0.6)]' 
                        : 'border-[#c3c0ff]/40 hover:border-[#c3c0ff]'
                    }`}
                  >
                    {task.completed && <Check className="w-4 h-4 text-[#002113]" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    {editingTaskId === task.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          className="bg-[#060e20] border border-white/10 rounded-lg px-2 py-1 text-sm text-white focus:outline-none focus:border-[#c3c0ff]/50 w-full"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') saveEditing(task.id); }}
                          autoFocus
                        />
                        <button 
                          onClick={() => saveEditing(task.id)}
                          className="px-2.5 py-1 rounded bg-[#00a572] text-white text-xs font-bold cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <h4 className={`text-sm font-semibold truncate ${task.completed ? 'line-through text-[#c7c4d8]/70' : 'text-white'}`}>
                        {task.title}
                      </h4>
                    )}

                    {/* Metadata tags */}
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                        task.priority === 'high' 
                          ? 'bg-[#bf0f3c]/15 text-[#ffb2b7] border-[#bf0f3c]/35' 
                          : task.priority === 'medium'
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                            : 'bg-[#00a572]/15 text-[#4edea3] border-[#00a572]/20'
                      }`}>
                        {task.priority.toUpperCase()}
                      </span>
                      <span className="bg-white/5 border border-white/10 text-[#c7c4d8] text-[9px] font-semibold px-2 py-0.5 rounded-full">
                        {task.category}
                      </span>
                      <span className="text-[10px] text-[#c7c4d8]/40 font-medium">
                        Due: {task.due_date}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Operations overlay */}
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity pl-2">
                  {/* Real-time conflict tester! */}
                  {task.id === 'task-1' && !task.completed && (
                    <button 
                      onClick={() => triggerConflictDemo(task.id)}
                      className="px-2 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-bold hover:bg-amber-500/15 transition-all cursor-pointer"
                      title="Simulate Conflict with Cloud"
                    >
                      Test Conflict
                    </button>
                  )}
                  <button 
                    onClick={() => startEditing(task)}
                    className="p-1.5 hover:bg-white/5 rounded-lg text-[#c7c4d8] hover:text-white transition-colors cursor-pointer"
                    title="Edit Task"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-1.5 hover:bg-white/5 rounded-lg text-[#c7c4d8] hover:text-rose-400 transition-colors cursor-pointer"
                    title="Delete Task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Visually Rich Project Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
        {/* Project Orion Card */}
        <div className="glass-card rounded-3xl overflow-hidden h-44 relative group">
          <div className="absolute inset-0 z-0">
            <img 
              className="w-full h-full object-cover opacity-35 group-hover:scale-110 transition-transform duration-700" 
              referrerPolicy="no-referrer"
              alt="Project Orion" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBUcst0Cp2fw-La_mfZzHqh0YHzbpSGZ9iOtqq8-GFgPypX4E3lJEEE5e6F4obCyfCGebfozF1mUaXK-iYqonrIKILRdG2YmEITIWTT8V7mZ7ZtRWPCo31s05BLiXI2r3y96yxE2umL5iwptPn5hkYgMQg4cwfcSYIPeqyQIF7KN60xq1FlSpKjUsdLXM12ubnEVwt42PQBMS_g6reAhG7XY5LIudyANiXxT89PwiFSqCaI32Nu9KBxnL1ACWTssLi9ryT9l0k4Pkq5"
            />
          </div>
          <div className="relative z-10 p-6 flex flex-col justify-end h-full bg-gradient-to-t from-[#0b1326] via-[#0b1326]/40 to-transparent">
            <span className="text-[#6ffbbe] text-xs font-bold uppercase tracking-widest mb-1">Design System Updates</span>
            <span className="text-xl font-bold text-white">Project Orion</span>
            <p className="text-[11px] text-[#c7c4d8]/80 mt-1 max-w-sm truncate">Updating global UI kits & crystal visual guidelines.</p>
          </div>
        </div>

        {/* Deep Work Card */}
        <div className="glass-card rounded-3xl overflow-hidden h-44 relative group">
          <div className="absolute inset-0 z-0">
            <img 
              className="w-full h-full object-cover opacity-35 group-hover:scale-110 transition-transform duration-700" 
              referrerPolicy="no-referrer"
              alt="Deep Work" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuACEfaN2dxyE598Xf6kAHbhv6cQOw0IfzXSVrVlXWm-_hNMSX-_OlmPa-NZWJ5__UmyIhVKRXq1wA-7E9aS3iH2EnldnkMhS5ERQcqiv44XrnQdpOGBRrmabGobb_xricRlIf9Eydk5qbrp-4leADvGyf9zlA0EajYqqBJq_R6KhuLj4OjXnbHQtGfK9USpzUKY1i5UQNFZR8T9RIkCW4awDAlzUingr3SF3iASMHSx0JqaQyeN5erpfoWvJ9d4gM-95_H_OZYmoJev"
            />
          </div>
          <div className="relative z-10 p-6 flex flex-col justify-end h-full bg-gradient-to-t from-[#0b1326] via-[#0b1326]/40 to-transparent">
            <span className="text-[#ffb2b7] text-xs font-bold uppercase tracking-widest mb-1">2h Remaining</span>
            <span className="text-xl font-bold text-white">Deep Work Tracker</span>
            <p className="text-[11px] text-[#c7c4d8]/80 mt-1 max-w-sm truncate">Ethereal focusing simulation with custom audio pulses.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
