import React from "react";
import { Play, AlertCircle, Brain, Mic, Command, Sparkles, BookOpen, TrendingUp, ChevronRight, Upload } from "lucide-react";
import { useCourse } from "../context/CourseContext";
import { useOutletContext, useNavigate } from "react-router-dom";

export default function DashboardHome() {
  const { selectedCourse, courseData } = useCourse();
  const currentData = courseData[selectedCourse];
  const { isArchitectOpen, setIsArchitectOpen, handleArchitectSubmit } = useOutletContext<{ isArchitectOpen: boolean, setIsArchitectOpen: (val: boolean) => void, handleArchitectSubmit: (msg: string) => void }>();
  const navigate = useNavigate();

  if (!currentData?.isIngested) {
    return (
      <div className="flex-1 overflow-y-auto p-8 pb-32 relative font-sans flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 bg-zinc-900/50 rounded-full flex items-center justify-center mx-auto mb-6 border border-zinc-800/50">
            <Upload size={32} className="text-white/40" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">No Syllabus Ingested</h2>
          <p className="text-white/60 mb-8">
            Upload your syllabus or course materials for {selectedCourse} to generate your personalized study roadmap and activate the Insight Architect.
          </p>
          <div className="p-6 border-2 border-dashed border-zinc-800 rounded-2xl bg-zinc-900/20 text-white/40">
            Drop Zone: Drag and drop your syllabus PDF or TXT here
          </div>
        </div>
      </div>
    );
  }

  const firstTopic = currentData.notes?.[0]?.title || currentData.roadmap?.foundational?.[0] || currentData.topics[0] || "General Overview";

  return (
    <>
      <div className="flex-1 overflow-y-auto p-8 pb-32 relative font-sans">
        {/* Header & Status */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
            Supportive Study Dashboard
          </h1>
          <div className="flex items-center gap-2 bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 px-3 py-1.5 rounded-full shrink-0 w-fit">
            <div className="w-2 h-2 rounded-full bg-[#8697F7] animate-pulse shadow-[0_0_8px_#8697F7]" />
            <span className="text-xs font-medium text-white/80 tracking-wide">System Status: Optimal</span>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Active Session Card (Large) */}
          <div className="md:col-span-2 bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 rounded-3xl p-8 relative overflow-hidden group hover:brightness-110 hover:shadow-[0_0_20px_rgba(134,151,247,0.05)] transition-all duration-300">
            {/* Subtle Mesh Gradient Background */}
            <div className="absolute inset-0 opacity-30 pointer-events-none">
              <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#8697F7] rounded-full mix-blend-screen filter blur-[120px] opacity-20" />
              <div className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-500 rounded-full mix-blend-screen filter blur-[100px] opacity-10" />
            </div>
            
            <div className="relative z-10 flex flex-col h-full justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <span className="px-3 py-1 rounded-lg bg-white/10 text-xs font-bold text-white/90 uppercase tracking-wider border border-white/5">
                    Active Session
                  </span>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#8697F7]/10 border border-[#8697F7]/20 text-[#8697F7] text-xs font-bold shadow-[0_0_10px_rgba(134,151,247,0.1)]">
                    <Sparkles size={12} />
                    <span>+12 AI-generated flashcards pending</span>
                  </div>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-3 tracking-tight">
                  {selectedCourse}: {firstTopic}
                </h2>
                <p className="text-white/60 max-w-xl text-sm md:text-base leading-relaxed">
                  Continue your deep dive into the foundational concepts. You're currently reviewing the core principles of {firstTopic}.
                </p>
              </div>
              
              <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-6">
                <button 
                  onClick={() => navigate("/app/study-plan")}
                  className="bg-[#8697F7] hover:bg-[#8697F7]/90 text-black font-bold px-6 py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(134,151,247,0.3)] hover:shadow-[0_0_25px_rgba(134,151,247,0.5)] shrink-0"
                >
                  <Play size={18} fill="currentColor" />
                  Resume Session
                </button>
                
                <div className="flex-1 w-full max-w-sm">
                  <div className="flex justify-between text-xs font-medium text-white/60 mb-2.5 uppercase tracking-wider">
                    <span>Session Progress</span>
                    <span className="text-[#8697F7]">0%</span>
                  </div>
                  <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-[#8697F7] w-[0%] rounded-full shadow-[0_0_10px_rgba(134,151,247,0.8)] relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/30" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mastery Alert Card (Cognitive Focus) */}
          <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 rounded-3xl p-8 relative overflow-hidden group hover:brightness-110 hover:shadow-[0_0_20px_rgba(134,151,247,0.05)] transition-all duration-300 flex flex-col">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full filter blur-[50px] pointer-events-none" />
            
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                <AlertCircle size={16} />
              </div>
              <span className="text-sm font-bold text-red-400 uppercase tracking-wider">Mastery Alert</span>
            </div>
            
            <h3 className="text-2xl font-bold text-white mb-4 leading-tight tracking-tight">
              {currentData.isIngested ? (currentData.masteryAlert?.topic || "Ready for Practice") : "Pending Analysis"}
            </h3>
            
            <p className="text-sm text-white/60 mb-8 flex-1 leading-relaxed">
              {currentData.isIngested 
                ? (currentData.masteryAlert?.description || "Your syllabus has been analyzed. Enter the Arena to identify your weak points.")
                : "Our cognitive analysis is waiting for more data to identify your weak points."}
              {currentData.masteryAlert && ` Recall rate: ${currentData.masteryAlert.recallRate}%`}
            </p>
            
            <button 
              onClick={() => navigate("/app/arenas")}
              disabled={!currentData.isIngested}
              className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-4 py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Brain size={18} className={currentData.isIngested ? "text-[#8697F7]" : "text-white/40"} />
              {currentData.isIngested ? "Practice Now" : "Awaiting Data"}
            </button>
          </div>

          {/* Additional Bento Cards */}
          <div className="bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 rounded-3xl p-6 group hover:brightness-110 hover:shadow-[0_0_20px_rgba(134,151,247,0.05)] transition-all duration-300 flex flex-col">
             <div className="flex items-center gap-3 mb-6">
               <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/80">
                 <BookOpen size={20} />
               </div>
               <div>
                 <h4 className="font-bold text-white tracking-tight">Intellectual Vault</h4>
                 <p className="text-xs font-medium text-white/40 uppercase tracking-wider mt-0.5">
                   {currentData.topics.length > 0 ? `${currentData.topics.length} topics extracted` : "No topics extracted"}
                 </p>
               </div>
             </div>
             <div className="space-y-2 flex-1">
               {currentData.topics.slice(0, 2).map((topic, i) => (
                 <div key={i} className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all cursor-pointer group/item">
                   <span className="text-sm font-medium text-white/80 group-hover/item:text-white transition-colors truncate pr-4">{topic}</span>
                   <ChevronRight size={16} className="text-white/30 group-hover/item:text-white/60 transition-colors shrink-0" />
                 </div>
               ))}
               {currentData.topics.length === 0 && (
                 <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 border-dashed text-center">
                   <span className="text-sm font-medium text-white/40">Upload syllabus to populate</span>
                 </div>
               )}
             </div>
             <button 
               onClick={() => navigate("/app/notes")}
               className="w-full mt-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-all"
             >
               Go to Vault
             </button>
          </div>

          <div className="md:col-span-2 bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 rounded-3xl p-6 group hover:brightness-110 hover:shadow-[0_0_20px_rgba(134,151,247,0.05)] transition-all duration-300">
             <div className="flex items-center justify-between mb-8">
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-xl bg-[#8697F7]/10 border border-[#8697F7]/20 flex items-center justify-center text-[#8697F7]">
                   <TrendingUp size={20} />
                 </div>
                 <div>
                   <h4 className="font-bold text-white tracking-tight">Cognitive Performance</h4>
                   <p className="text-xs font-medium text-[#8697F7] uppercase tracking-wider mt-0.5">Top 15% of cohort</p>
                 </div>
               </div>
               <select className="bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-medium text-white/60 outline-none focus:border-[#8697F7]/50 transition-colors">
                 <option>This Week</option>
                 <option>Last Week</option>
               </select>
             </div>
             
             <div className="h-32 flex items-end gap-3 px-2">
               {/* Mock Chart Bars */}
               {[40, 65, 45, 80, 55, 90, 75].map((height, i) => (
                 <div key={i} className="flex-1 flex flex-col items-center gap-3">
                   <div className="w-full max-w-[40px] bg-white/5 rounded-t-md relative group-hover:bg-white/10 transition-colors border-x border-t border-white/5" style={{ height: `${height}%` }}>
                     <div className="absolute top-0 left-0 w-full bg-[#8697F7] rounded-t-md shadow-[0_0_12px_rgba(134,151,247,0.6)]" style={{ height: '4px' }} />
                   </div>
                   <span className="text-[10px] font-bold text-white/30 uppercase">{'SMTWTFS'[i]}</span>
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>

      {/* Floating Input Bar (Ask VYLU) */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-30">
          <div className="bg-[#0a0a0a]/60 backdrop-blur-2xl border border-white/10 rounded-full p-2 pl-6 flex items-center shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:bg-[#0a0a0a]/80 hover:border-white/20 hover:shadow-[0_15px_40px_rgba(134,151,247,0.15)] hover:-translate-y-1 focus-within:border-[#8697F7]/50 focus-within:bg-[#0a0a0a]/80 focus-within:shadow-[0_15px_40px_rgba(134,151,247,0.2)] focus-within:-translate-y-1 transition-all duration-500 ease-out relative group">
            {/* Liquid glass inner highlight */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-full" />
            
            <span className="text-[#8697F7] font-bold text-sm mr-3 whitespace-nowrap hidden sm:block relative z-10">Ask Architect:</span>
            <input 
              type="text" 
              placeholder="Ask VYLU anything..." 
              className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-white/40 text-sm font-medium relative z-10"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                  handleArchitectSubmit(e.currentTarget.value);
                  setIsArchitectOpen(true);
                  e.currentTarget.value = '';
                }
              }}
            />
            <div className="flex items-center gap-2 shrink-0 pr-1 relative z-10">
              <button 
                onClick={(e) => {
                  const input = e.currentTarget.parentElement?.previousElementSibling as HTMLInputElement;
                  if (input?.value.trim()) {
                    handleArchitectSubmit(input.value);
                    setIsArchitectOpen(true);
                    input.value = '';
                  }
                }}
                className="w-10 h-10 shrink-0 rounded-full bg-[#8697F7] flex items-center justify-center text-black hover:bg-[#8697F7]/90 transition-all ml-2 shadow-[0_0_15px_rgba(134,151,247,0.4)] hover:shadow-[0_0_25px_rgba(134,151,247,0.6)] hover:scale-105"
              >
                <Sparkles size={18} />
              </button>
            </div>
          </div>
        </div>
    </>
  );
}
