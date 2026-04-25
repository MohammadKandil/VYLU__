import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useOutletContext, useNavigate } from "react-router-dom";
import {
  Map,
  UploadCloud,
  Calendar,
  BookOpen,
  Target,
  Send,
  CheckCircle2,
  Loader2,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useCourse } from "../context/CourseContext";
import mammoth from 'mammoth';

export default function StudyPlan() {
  const { isArchitectOpen, setIsArchitectOpen, handleArchitectSubmit } = useOutletContext<{ isArchitectOpen: boolean, setIsArchitectOpen: (val: boolean) => void, handleArchitectSubmit: (msg: string) => void }>();
  const { selectedCourse, courseData, ingestSyllabus } = useCourse();
  const currentData = courseData[selectedCourse];
  const [isIngesting, setIsIngesting] = useState(false);
  const [pendingSyllabusText, setPendingSyllabusText] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Calendar State
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [targetDate, setTargetDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    try {
      let text = "";
      const name = file.name.toLowerCase();

      if (file.type === "application/pdf" || name.endsWith('.pdf')) {
        const formData = new FormData();
        formData.append("document", file);
        formData.append("question", `Task: Deconstruct the uploaded document into high-density Atomic Learning Blocks for the VYLU Intellectual Vault.

          1. Strict Extraction Protocols (The "Factual Moat")
          - Zero-Guessing Rule: Your only source of truth is the provided document. If a formula or concept is not explicitly mentioned, do not include it. Do not use external training data to "fill in" gaps.
          - Atomic Segmentation: Do not group slides or chapters. Create a unique note_card for every 2-3 slides or every major technical sub-heading.

          2. High-Fidelity Mathematical Rendering (LaTeX)
          - Formatting: All mathematical expressions, variables, and formulas MUST be wrapped in LaTeX delimiters.
          - Block Math: Wrap standalone formulas in $$...$$ (e.g., $$\\Delta M1 = \\text{Initial Security} \\times \\frac{1}{\\Theta}$$).
          - Inline Math: Wrap variables in $ ... $ (e.g., $\\Theta$ is the Reserve Ratio).

          3. Learning Component Mapping
          - Mastery: Strictly initialize all mastery_score fields at 0%. Every topic starts at zero until verified by a quiz.
          - Worked Example (Interactive): Replace general summaries with a Problem-Solution Pair:
            - Problem: Extract a specific numerical scenario from the text.
            - Solution: Provide a step-by-step LaTeX-rendered walkthrough of the calculation.
          - Data Analysis: Map any balance sheets, tables, or step-by-step processes into structured LaTeX-formatted blocks.

          4. Mandatory JSON Output
          Set the "Structured Output" toggle to ON and provide this schema:
          {
            "notes": [
              {
                "title": "",
                "snippet": "",
                "mastery": 0,
                "core_thesis": "",
                "the_mechanics": "",
                "key_variables": [],
                "worked_example": {
                  "problem": "",
                  "solution": ""
                },
                "data_analysis": ""
              }
            ]
          }`);
        
        const response = await fetch("/api/parse-pdf", {
          method: "POST",
          body: formData
        });

        if (!response.ok) {
          throw new Error("Failed to parse PDF");
        }

        const data = await response.json();
        text = "JSON_PAYLOAD_FROM_BACKEND::: " + data.response;
      } else if (name.endsWith('.docx')) {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        text = result.value;
      } else if (name.endsWith('.pptx')) {
        text = `[PPTX Content from ${file.name}] - Please provide a brief summary of the presentation topics.`;
      } else {
        text = await file.text();
      }

      setPendingSyllabusText(text);
    } catch (error) {
      console.error("Error reading file:", error);
      alert("Failed to read file.");
      setFileName(null);
      setPendingSyllabusText(null);
    }
  };

  const handleGenerateRoadmap = async () => {
    if (!pendingSyllabusText) return;
    setIsIngesting(true);
    try {
      await ingestSyllabus(selectedCourse, pendingSyllabusText);
      setPendingSyllabusText(null);
    } finally {
      setIsIngesting(false);
    }
  };

  const handleTerminologyMapClick = () => {
    handleArchitectSubmit(`Extract the key terminology from the ${selectedCourse} syllabus and provide a brief definition for each term.`);
  };

  // Calendar Helpers
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const daysRemaining = Math.ceil((targetDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24));

  return (
    <>
      {/* Content Grid */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-32 relative">
        <div className="grid grid-cols-12 gap-6 max-w-7xl mx-auto">
          
          {/* Left Column (The Ingestion Panel) */}
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
            {/* Dropzone */}
            <div 
              className={`rounded-3xl bg-white/[0.03] border-2 border-dashed ${currentData?.isIngested ? 'border-green-500/50' : pendingSyllabusText ? 'border-[#8697F7]/50' : 'border-white/10'} p-10 flex flex-col items-center text-center hover:bg-white/[0.05] hover:border-[#8697F7]/50 transition-all cursor-pointer group relative overflow-hidden`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                accept=".pdf,.pptx,.docx,.txt,.md,.json,.csv,.rtf" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleFileUpload}
              />
              
              {isIngesting ? (
                <div className="flex flex-col items-center">
                  <Loader2 className="w-12 h-12 text-[#8697F7] animate-spin mb-4" />
                  <h3 className="text-lg font-bold text-white mb-2">Ingesting Syllabus...</h3>
                  <p className="text-sm text-white/40">Architect is analyzing the curriculum.</p>
                </div>
              ) : currentData?.isIngested ? (
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-8 h-8 text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">Syllabus Ingested</h3>
                  <p className="text-sm text-white/40 mb-6">Roadmap generated successfully.</p>
                  <button className="bg-white/10 hover:bg-white/20 text-white text-sm font-medium py-2.5 px-6 rounded-full transition-colors">
                    Upload Updated Syllabus
                  </button>
                </div>
              ) : pendingSyllabusText ? (
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#8697F7]/20 flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-8 h-8 text-[#8697F7] drop-shadow-[0_0_8px_rgba(134,151,247,0.5)]" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">File Ready</h3>
                  <p className="text-sm text-white/40 mb-6">{fileName}</p>
                  <button className="bg-white/10 hover:bg-white/20 text-white text-sm font-medium py-2.5 px-6 rounded-full transition-colors">
                    Change File
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <UploadCloud className="w-8 h-8 text-[#8697F7] drop-shadow-[0_0_8px_rgba(134,151,247,0.5)]" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">Drop PDF, Syllabus or Notes</h3>
                  <p className="text-sm text-white/40 mb-6">Supported formats: PDF, PPTX, DOCX, TXT, MD, etc.</p>
                  <button className="bg-white/10 hover:bg-white/20 text-white text-sm font-medium py-2.5 px-6 rounded-full transition-colors">
                    Select Files
                  </button>
                </>
              )}
            </div>

            {/* Date Picker */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 relative">
              <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-3 block">Target Exam Date</label>
              <div className="flex items-center justify-between bg-black/50 border border-white/10 rounded-xl p-3.5">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-[#8697F7]" />
                  <span className="text-sm font-medium text-white">
                    {monthNames[targetDate.getMonth()]} {targetDate.getDate()}, {targetDate.getFullYear()}
                  </span>
                </div>
                <button 
                  onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                  className="text-xs text-white/40 bg-white/10 hover:bg-white/20 hover:text-white cursor-pointer transition-colors px-3 py-1.5 rounded-md font-medium"
                >
                  {isCalendarOpen ? 'Close' : 'Edit'}
                </button>
              </div>

              {/* Custom Calendar Dropdown */}
              <AnimatePresence>
                {isCalendarOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-4 z-50 shadow-2xl backdrop-blur-xl"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <button onClick={prevMonth} className="p-1 hover:bg-white/10 rounded-md text-white/60 hover:text-white transition-colors">
                        <ChevronLeft size={16} />
                      </button>
                      <span className="text-sm font-bold text-white">
                        {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                      </span>
                      <button onClick={nextMonth} className="p-1 hover:bg-white/10 rounded-md text-white/60 hover:text-white transition-colors">
                        <ChevronRight size={16} />
                      </button>
                    </div>
                    <div className="grid grid-cols-7 gap-1 mb-2">
                      {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                        <div key={day} className="text-center text-[10px] font-bold text-white/40 uppercase">{day}</div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                        <div key={`empty-${i}`} className="h-8" />
                      ))}
                      {Array.from({ length: daysInMonth }).map((_, i) => {
                        const date = i + 1;
                        const isSelected = targetDate.getDate() === date && targetDate.getMonth() === currentMonth.getMonth() && targetDate.getFullYear() === currentMonth.getFullYear();
                        return (
                          <button
                            key={date}
                            onClick={() => {
                              setTargetDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), date));
                              setIsCalendarOpen(false);
                            }}
                            className={`h-8 rounded-md text-xs font-medium flex items-center justify-center transition-all ${
                              isSelected 
                                ? 'bg-[#8697F7] text-black shadow-[0_0_10px_rgba(134,151,247,0.5)]' 
                                : 'text-white/70 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            {date}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* CTA */}
            <button 
              onClick={handleGenerateRoadmap}
              className="w-full py-4 rounded-xl bg-[#8697F7] text-black font-semibold text-sm hover:bg-[#8697F7]/90 hover:shadow-[0_0_20px_rgba(134,151,247,0.4)] transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!pendingSyllabusText || isIngesting}
            >
              {isIngesting ? "Generating..." : "Generate Optimized Roadmap"}
            </button>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 flex flex-col gap-1">
                <span className="text-xs font-medium text-white/40">Confidence Score</span>
                <div className="flex items-end gap-2 mt-1">
                  <span className="text-3xl font-bold text-white leading-none">{currentData?.isIngested ? '84%' : '--'}</span>
                  {currentData?.isIngested && <span className="text-xs font-medium text-green-400 mb-1">+2%</span>}
                </div>
              </div>
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 flex flex-col gap-1">
                <span className="text-xs font-medium text-white/40">Time till Exam</span>
                <div className="flex items-end gap-2 mt-1">
                  <span className="text-3xl font-bold text-white leading-none">{daysRemaining >= 0 ? `${daysRemaining}d` : 'Passed'}</span>
                  {daysRemaining >= 0 && <span className="text-xs font-medium text-white/60 mb-1">Remaining</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (The AI Roadmap) */}
          <div className="col-span-12 lg:col-span-8 relative lg:pl-8 mt-8 lg:mt-0">
            <div className="relative">
              {/* Vertical Timeline Line */}
              <div className="absolute left-[19px] md:left-[23px] top-8 bottom-10 w-[2px] bg-gradient-to-b from-[#8697F7] via-white/10 to-transparent" />

              <div className="flex flex-col gap-10 relative z-10">
                
                {/* Module 1 (Ingestion) */}
                <div className="flex gap-6 relative">
                  <div className={`w-10 h-10 md:w-12 md:h-12 shrink-0 rounded-full bg-[#050505] border-2 ${currentData?.isIngested ? 'border-[#8697F7] shadow-[0_0_15px_rgba(134,151,247,0.4)]' : 'border-white/20'} flex items-center justify-center z-10 transition-all duration-500`}>
                    {currentData?.isIngested ? (
                      <CheckCircle2 className="w-5 h-5 text-[#8697F7]" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-white/40" />
                    )}
                  </div>
                  <div className="flex flex-col pt-1">
                    <span className={`text-xs font-bold ${currentData?.isIngested ? 'text-[#8697F7]' : 'text-white/40'} tracking-wider uppercase mb-1.5`}>
                      Phase 1 • {currentData?.isIngested ? 'Completed' : 'Pending'}
                    </span>
                    <h3 className="text-xl font-bold text-white mb-2">Ingestion & Analysis</h3>
                    <p className="text-sm text-white/60 mb-5 leading-relaxed max-w-xl">
                      {currentData?.isIngested 
                        ? `Architect has processed your syllabus for ${selectedCourse}. Key concepts have been extracted and mapped to your timeline.`
                        : `Upload your syllabus to allow Architect to extract key concepts and map them to your timeline.`}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button 
                        className="bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!currentData?.isIngested}
                        onClick={() => navigate("/app/notes")}
                      >
                        <BookOpen className="w-3.5 h-3.5" /> View Vault
                      </button>
                      <button 
                        className="bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!currentData?.isIngested}
                        onClick={handleTerminologyMapClick}
                      >
                        <Map className="w-3.5 h-3.5" /> Terminology Map
                      </button>
                    </div>
                  </div>
                </div>

                {/* Module 2 (Simulation Phase - Highlighted) */}
                <div className={`flex gap-6 relative transition-opacity duration-500 ${currentData?.isIngested ? 'opacity-100' : 'opacity-40'}`}>
                  <div className="w-10 h-10 md:w-12 md:h-12 shrink-0 rounded-full bg-[#050505] border-2 border-[#8697F7] flex items-center justify-center z-10 shadow-[0_0_20px_rgba(134,151,247,0.6)]">
                    <Target className="w-5 h-5 text-[#8697F7]" />
                  </div>
                  <div className="flex-1 pt-1">
                    <span className="text-xs font-bold text-[#8697F7] tracking-wider uppercase mb-1.5 drop-shadow-[0_0_8px_rgba(134,151,247,0.8)] block">Phase 2 • Current Focus</span>
                    
                    <div className="mt-3 bg-white/[0.05] border border-[#8697F7]/30 rounded-2xl p-6 md:p-8 relative overflow-hidden group">
                      {/* Bioluminescent Glow effect */}
                      <div className="absolute top-0 right-0 w-64 h-64 bg-[#8697F7]/15 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/4 pointer-events-none" />
                      
                      <h3 className="text-xl md:text-2xl font-bold text-white mb-2 relative z-10">Simulation Phase</h3>
                      <p className="text-sm md:text-base text-white/60 mb-8 relative z-10 max-w-lg leading-relaxed">
                        Engage in active recall through generated mock scenarios. Architect will adapt difficulty based on your performance.
                      </p>
                      
                      {currentData?.roadmap?.simulation && (
                        <div className="relative z-10 bg-black/40 rounded-xl p-4 border border-white/5 mb-6">
                          <h4 className="text-xs font-bold text-white/80 uppercase mb-2">Key Topics</h4>
                          <ul className="list-disc list-inside text-sm text-white/60 space-y-1">
                            {currentData.roadmap.simulation.map((topic: string, i: number) => (
                              <li key={i}>{topic}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="relative z-10 bg-black/40 rounded-xl p-4 border border-white/5">
                        <div className="flex justify-between text-sm mb-3">
                          <span className="text-white/60 font-medium">Readiness: <span className="text-white">Moderate</span></span>
                          <span className="text-[#8697F7] font-bold drop-shadow-[0_0_5px_rgba(134,151,247,0.5)]">Target Score: 85%+</span>
                        </div>
                        <div className="h-2.5 bg-black/50 rounded-full overflow-hidden border border-white/5">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: currentData?.isIngested ? "65%" : "0%" }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            className="h-full bg-[#8697F7] shadow-[0_0_10px_#8697F7]" 
                          />
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          navigate("/app/arenas");
                        }}
                        className="mt-6 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold py-2.5 px-6 rounded-xl transition-colors border border-white/5 relative z-10 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!currentData?.isIngested}
                      >
                        Start Next Simulation
                      </button>
                    </div>
                  </div>
                </div>

                {/* Module 3 */}
                <div className={`flex gap-6 relative transition-opacity duration-500 ${currentData?.isIngested ? 'opacity-100' : 'opacity-40'}`}>
                  <div className="w-10 h-10 md:w-12 md:h-12 shrink-0 rounded-full bg-[#050505] border-2 border-white/20 flex items-center justify-center z-10">
                    <div className="w-2.5 h-2.5 rounded-full bg-white/20" />
                  </div>
                  <div className="flex flex-col pt-1">
                    <span className="text-xs font-bold text-white/40 tracking-wider uppercase mb-1.5">Phase 3 • Upcoming</span>
                    <h3 className="text-xl font-bold text-white/60 mb-2">Panic Mode Review</h3>
                    <p className="text-sm text-white/40 max-w-xl leading-relaxed">
                      High-intensity review of weak points identified during the simulation phase. Scheduled for 3 days before the exam.
                    </p>
                    {currentData?.roadmap?.panicMode && (
                      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 mt-4">
                        <h4 className="text-xs font-bold text-white/80 uppercase mb-2">High-Yield Focus</h4>
                        <ul className="list-disc list-inside text-sm text-white/60 space-y-1">
                          {currentData.roadmap.panicMode.map((topic: string, i: number) => (
                            <li key={i}>{topic}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Floating Chat Input (Bottom) */}
      <AnimatePresence>
        <motion.div 
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-30 group"
        >
            <div className="bg-[#0a0a0a]/60 backdrop-blur-2xl border border-white/10 rounded-full p-2 pl-6 flex items-center shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:bg-[#0a0a0a]/80 hover:border-white/20 hover:shadow-[0_15px_40px_rgba(134,151,247,0.15)] hover:-translate-y-1 focus-within:border-[#8697F7]/50 focus-within:bg-[#0a0a0a]/80 focus-within:shadow-[0_15px_40px_rgba(134,151,247,0.2)] focus-within:-translate-y-1 transition-all duration-500 ease-out relative">
              {/* Liquid glass inner highlight */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-full" />
              
              <span className="text-[#8697F7] font-bold text-sm mr-3 whitespace-nowrap hidden sm:block relative z-10">Ask Architect:</span>
              <input 
                type="text" 
                placeholder="'How should I adjust my study plan?'..." 
                className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-white/40 text-sm font-medium relative z-10" 
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    handleArchitectSubmit(e.currentTarget.value);
                    setIsArchitectOpen(true);
                    e.currentTarget.value = '';
                  }
                }}
              />
              <button 
                onClick={(e) => {
                  const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                  if (input.value.trim()) {
                    handleArchitectSubmit(input.value);
                    setIsArchitectOpen(true);
                    input.value = '';
                  }
                }}
                className="w-10 h-10 shrink-0 rounded-full bg-[#8697F7] flex items-center justify-center text-black hover:bg-[#8697F7]/90 transition-all ml-2 shadow-[0_0_15px_rgba(134,151,247,0.4)] hover:shadow-[0_0_25px_rgba(134,151,247,0.6)] hover:scale-105 relative z-10"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
      </AnimatePresence>
    </>
  );
}
