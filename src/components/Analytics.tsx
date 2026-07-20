import { BarChart2, Calendar, TrendingUp, Award, Zap, CheckCircle } from 'lucide-react';
import { Task } from '../types';

interface AnalyticsProps {
  tasks: Task[];
}

export default function Analytics({ tasks }: AnalyticsProps) {
  // Calculated stats
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const highPriority = tasks.filter(t => t.priority === 'high').length;
  const completedHigh = tasks.filter(t => t.completed && t.priority === 'high').length;

  // Simple dataset for habits
  const dailyFocusHours = [4.5, 6.2, 3.8, 5.5, 7.0, 4.0, 5.8];
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Calculate max height for simple SVG scaling
  const maxHours = Math.max(...dailyFocusHours);

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto pb-24">
      <div className="text-center md:text-left">
        <h1 className="text-3xl font-extrabold text-[#e2dfff] tracking-tight mb-2">Workspace Analytics</h1>
        <p className="text-sm text-[#c7c4d8]">Measure your focus output and target objective performance metrics.</p>
      </div>

      {/* Grid of micro-stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#c3c0ff]/10 border border-[#c3c0ff]/20 flex items-center justify-center text-[#c3c0ff]">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-[#c7c4d8] font-bold block uppercase tracking-wider">Overall Efficiency</span>
            <span className="text-xl font-bold text-white">{total > 0 ? Math.round((completed / total) * 100) : 0}%</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#6ffbbe]/10 border border-[#6ffbbe]/20 flex items-center justify-center text-[#6ffbbe]">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-[#c7c4d8] font-bold block uppercase tracking-wider">Focus hours (This Week)</span>
            <span className="text-xl font-bold text-white">36.8h</span>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#ffb2b7]/10 border border-[#ffb2b7]/20 flex items-center justify-center text-[#ffb2b7]">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-[#c7c4d8] font-bold block uppercase tracking-wider">High Objectives Crushed</span>
            <span className="text-xl font-bold text-white">{completedHigh} of {highPriority}</span>
          </div>
        </div>
      </div>

      {/* Main chart panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Productivity Graph */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <div>
              <h3 className="text-sm font-bold text-white">Focus Time Distribution</h3>
              <p className="text-xs text-[#c7c4d8]/70">Daily concentration cycles (Hours focused)</p>
            </div>
            <span className="text-[10px] bg-white/5 border border-white/10 text-white rounded-lg px-2.5 py-1 font-semibold flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              This Week
            </span>
          </div>

          {/* Elegant SVG Custom Bar Chart */}
          <div className="h-64 w-full pt-4">
            <svg viewBox="0 0 500 220" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c3c0ff" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.2" />
                </linearGradient>
                <linearGradient id="glowFilter" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6ffbbe" />
                  <stop offset="100%" stopColor="#00a572" stopOpacity="0.1" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="rgba(255,255,255,0.15)" />

              {/* Y Axis Labels */}
              <text x="15" y="24" className="text-[9px] fill-[#c7c4d8]/40 font-semibold font-mono">8.0h</text>
              <text x="15" y="74" className="text-[9px] fill-[#c7c4d8]/40 font-semibold font-mono">5.0h</text>
              <text x="15" y="124" className="text-[9px] fill-[#c7c4d8]/40 font-semibold font-mono">2.5h</text>
              <text x="15" y="174" className="text-[9px] fill-[#c7c4d8]/40 font-semibold font-mono">0.0h</text>

              {/* Data Bars */}
              {dailyFocusHours.map((hours, idx) => {
                const barWidth = 28;
                const spacing = 60;
                const xPos = 65 + idx * spacing;
                
                // Scale bar height to fit the 150px chart area (170 down to 20)
                const height = (hours / 8) * 150;
                const yPos = 170 - height;

                return (
                  <g key={idx} className="group">
                    {/* Tooltip Hover Area */}
                    <rect 
                      x={xPos - 5} 
                      y="10" 
                      width={barWidth + 10} 
                      height="160" 
                      fill="transparent" 
                      className="cursor-pointer"
                    />

                    {/* Main Bar */}
                    <rect
                      x={xPos}
                      y={yPos}
                      width={barWidth}
                      height={height}
                      rx="6"
                      fill="url(#barGradient)"
                      className="transition-all duration-300 group-hover:fill-url(#glowFilter) cursor-pointer"
                    />

                    {/* Numeric Tooltip above on hover */}
                    <text
                      x={xPos + barWidth / 2}
                      y={yPos - 8}
                      textAnchor="middle"
                      className="text-[9px] font-bold fill-white opacity-0 group-hover:opacity-100 transition-opacity font-mono bg-black"
                    >
                      {hours}h
                    </text>

                    {/* X Axis Label */}
                    <text
                      x={xPos + barWidth / 2}
                      y="192"
                      textAnchor="middle"
                      className="text-[9px] font-bold fill-[#c7c4d8]/60 uppercase"
                    >
                      {daysOfWeek[idx]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Category Breakdown Panel */}
        <div className="glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div className="space-y-1 pb-4 border-b border-white/5">
            <h3 className="text-sm font-bold text-white">Objective Analysis</h3>
            <p className="text-xs text-[#c7c4d8]/70">Task ratios by classification</p>
          </div>

          <div className="space-y-4 py-4 flex-1 flex flex-col justify-center">
            {/* Category rows */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#c7c4d8] font-semibold">General Objectives</span>
                <span className="text-white font-mono">{tasks.filter(t => t.category === 'General' || t.category === '').length} tasks</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#c3c0ff] w-3/5" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#c7c4d8] font-semibold">High Priority</span>
                <span className="text-white font-mono">{tasks.filter(t => t.priority === 'high').length} tasks</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#ffb2b7] w-2/5" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#c7c4d8] font-semibold">Deep Work</span>
                <span className="text-white font-mono">{tasks.filter(t => t.category.toLowerCase().includes('deep') || t.category.toLowerCase().includes('work')).length} tasks</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-[#6ffbbe] w-1/5" />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 text-center">
            <span className="text-[10px] text-[#c7c4d8]/60 font-semibold leading-relaxed">
              * Analytics are calculated and cached locally on your device for absolute offline security.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
