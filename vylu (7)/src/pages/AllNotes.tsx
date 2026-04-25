import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Command, HelpCircle, FileText, Sparkles, TrendingUp, AlertCircle, BookOpen, ChevronRight, FileDown, Brain, Gavel, X, CornerDownLeft, Upload, BarChart3 } from "lucide-react";
import { useCourse, Note } from "../context/CourseContext";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

export default function AllNotes() {
  const { courses, selectedCourse, courseData, ingestSyllabus, setActiveSubtopicContext } = useCourse();
  const [activeCourse, setActiveCourse] = useState(selectedCourse || courses[0]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [viewingNote, setViewingNote] = useState<Note | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const currentData = courseData[activeCourse];
  const allNotesData = currentData?.notes || [];
  
  // Fuzzy search implementation
  const filteredNotes = allNotesData.filter(note => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const titleMatch = note.title?.toLowerCase().includes(query);
    const conceptMatch = note.relatedConcepts?.some(c => c.toLowerCase().includes(query));
    return titleMatch || conceptMatch;
  });

  useEffect(() => {
    if (filteredNotes.length > 0) {
      setSelectedNote(filteredNotes[0]);
    } else {
      setSelectedNote(null);
    }
  }, [activeCourse, allNotesData, searchQuery]);

  useEffect(() => {
    setActiveSubtopicContext(viewingNote?.title || selectedNote?.title || null);
    return () => setActiveSubtopicContext(null);
  }, [selectedNote, viewingNote, setActiveSubtopicContext]);

  // Calculate Missing Context
  const topics = currentData?.topics || [];
  const missingContextTopics = topics.filter(topic => {
    const notesForTopic = allNotesData.filter(n => n.category === topic || n.tags?.includes(topic));
    if (notesForTopic.length === 0) return true;
    const maxMastery = Math.max(...notesForTopic.map(n => n.masteryScore || 0));
    return maxMastery <= 50;
  });

  // Calculate Cognitive Load
  const averageMastery = allNotesData.length > 0 
    ? Math.round(allNotesData.reduce((acc, note) => acc + (note.masteryScore || 0), 0) / allNotesData.length)
    : 0;
  const zeroNoteTopicsCount = topics.filter(topic => {
    return !allNotesData.some(n => n.category === topic || n.tags?.includes(topic));
  }).length;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      if (file.type === "application/pdf") {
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
        const extractedText = "JSON_PAYLOAD_FROM_BACKEND::: " + data.response;
        
        await ingestSyllabus(activeCourse, extractedText);
      } else if (file.type === "text/plain") {
        const text = await file.text();
        await ingestSyllabus(activeCourse, text);
      } else {
        const text = "Sample syllabus content for " + file.name + "\n\nTopics: Financial Modeling, Valuation, DCF.\n\nThis course covers advanced corporate finance concepts.";
        await ingestSyllabus(activeCourse, text);
      }

      setIsUploadModalOpen(false);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 pb-32 relative font-sans bg-[#050505]">
      {/* Header & Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
          Your Intellectual Vault
        </h1>
        <div className="flex items-center gap-4">
          {/* Search Bar */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Search notes or concepts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-zinc-900/50 border border-zinc-800/60 rounded-full py-2 pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#8697F7] transition-colors w-64"
            />
          </div>
          <div className="flex items-center gap-2 bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/50 px-3 py-1.5 rounded-full shrink-0 w-fit">
            <div className="w-2 h-2 rounded-full bg-[#8697F7] animate-pulse shadow-[0_0_8px_#8697F7]" />
            <span className="text-xs font-medium text-white/80 tracking-wide uppercase">AI Live Syncing</span>
          </div>
        </div>
      </div>

      {/* Dynamic Course Tabs */}
      <div className="py-4 -mx-8 px-8 mb-6 border-b border-white/5">
        <div className="flex flex-col gap-4 max-w-5xl">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            {courses.map((course, i) => (
              <button
                key={i}
                onClick={() => setActiveCourse(course)}
                className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeCourse === course
                    ? "bg-[#8697F7] text-black shadow-[0_0_15px_rgba(134,151,247,0.3)]"
                    : "bg-zinc-900/50 border border-zinc-800/60 text-white/60 hover:text-white hover:bg-zinc-800/80"
                }`}
              >
                {course}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl">
        
        {/* Left Column: Major Note Card */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800/60 rounded-3xl p-8 relative overflow-hidden group hover:brightness-110 hover:shadow-[0_0_20px_rgba(134,151,247,0.05)] transition-all duration-300 h-full flex flex-col min-h-[400px]">
            {/* Subtle Gradient Background */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <div className="absolute top-0 right-0 w-96 h-96 bg-[#8697F7] rounded-full mix-blend-screen filter blur-[120px] opacity-20" />
            </div>

            {selectedNote ? (
              <div className="relative z-10 flex-1 flex flex-col">
                <div className="mb-6 flex justify-between items-start">
                  <span className="px-3 py-1.5 rounded-lg bg-white/5 text-[10px] font-bold text-white/60 uppercase tracking-widest border border-white/5">
                    {selectedNote.category || selectedNote.tags?.[0] || "General"}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white/40 uppercase tracking-wider">Mastery</span>
                    <div className={`px-2 py-1 rounded-md text-xs font-bold ${selectedNote.masteryScore > 50 ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'}`}>
                      {selectedNote.masteryScore || 0}%
                    </div>
                  </div>
                </div>
                
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
                  {selectedNote.title}
                </h2>

                {selectedNote.relatedConcepts && selectedNote.relatedConcepts.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-8">
                    {selectedNote.relatedConcepts.map((concept, idx) => (
                      <span key={idx} className="text-xs text-white/50 bg-white/5 px-2 py-1 rounded-md border border-white/10">
                        {concept}
                      </span>
                    ))}
                  </div>
                )}
                
                <div className="mt-auto bg-black/40 border border-[#8697F7]/20 rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#8697F7]" />
                  
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles size={16} className="text-[#8697F7]" />
                    <h4 className="text-xs font-bold text-[#8697F7] uppercase tracking-wider">
                      Intelligence Snippet
                    </h4>
                  </div>
                  
                  <p className="text-white/80 text-sm md:text-base leading-relaxed">
                    {selectedNote.aiSnippet || selectedNote.snippet || "No intelligence snippet available for this note."}
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <FileText size={32} className="text-white/20" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No Notes Yet</h3>
                <p className="text-white/40 max-w-sm mb-6">
                  Upload your syllabus or start creating notes to populate your intellectual vault for {activeCourse}.
                </p>
                <button 
                  onClick={() => setIsUploadModalOpen(true)}
                  className="bg-[#8697F7] hover:bg-[#8697F7]/90 text-black font-bold px-6 py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(134,151,247,0.3)]"
                >
                  Ingest Syllabus
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Analytics & Gaps */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* Knowledge Gap Card */}
          <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800/60 rounded-3xl p-6 relative overflow-hidden group hover:brightness-110 transition-all duration-300">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 shrink-0">
                <HelpCircle size={20} />
              </div>
              <div>
                <h3 className="text-white font-bold tracking-tight mb-2">Missing Context</h3>
                <p className="text-sm text-white/50 leading-relaxed">
                  {missingContextTopics.length > 0 
                    ? `You have low mastery or no notes on: ${missingContextTopics.slice(0, 2).join(", ")}${missingContextTopics.length > 2 ? '...' : ''}`
                    : currentData?.isIngested ? "All syllabus topics have notes with >50% mastery!" : "Ingest a syllabus to identify missing context."}
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsUploadModalOpen(true)}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-semibold px-4 py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all border border-zinc-700/50"
            >
              <FileDown size={18} className="text-white/60" />
              Ingest Syllabus
            </button>
          </div>

          {/* Cognitive Load Card */}
          <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800/60 rounded-3xl p-6 relative overflow-hidden group hover:brightness-110 transition-all duration-300 flex-1">
            <h3 className="text-white font-bold tracking-tight mb-6 flex items-center gap-2">
              <Brain size={18} className="text-[#8697F7]" />
              Cognitive Load
            </h3>
            
            <div className="space-y-6">
              {/* Mastery Progress */}
              <div>
                <div className="flex justify-between text-xs font-medium text-white/60 mb-2.5 uppercase tracking-wider">
                  <span>Mastery Progress</span>
                  <span className="text-[#8697F7]">{averageMastery}%</span>
                </div>
                <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
                  <div className="h-full bg-[#8697F7] rounded-full shadow-[0_0_10px_rgba(134,151,247,0.8)] relative transition-all duration-1000" style={{ width: `${averageMastery}%` }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/30" />
                  </div>
                </div>
              </div>

              {/* Knowledge Gaps */}
              <div>
                <div className="flex justify-between text-xs font-medium text-white/60 mb-2.5 uppercase tracking-wider">
                  <span>Knowledge Gaps</span>
                  <span className="text-pink-500">{zeroNoteTopicsCount} Topics</span>
                </div>
                <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
                  <div className="h-full bg-pink-500 rounded-full shadow-[0_0_10px_rgba(236,72,153,0.8)] relative transition-all duration-1000" style={{ width: topics.length ? `${Math.min((zeroNoteTopicsCount / topics.length) * 100, 100)}%` : '0%' }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/30" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Note Bento Grid */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-2">
          {filteredNotes.length > 0 ? (
            filteredNotes.map((note, i) => (
              <div 
                key={i} 
                onClick={() => setViewingNote(note)}
                className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800/60 rounded-3xl p-6 group hover:brightness-110 hover:shadow-[0_0_20px_rgba(134,151,247,0.05)] transition-all duration-300 flex flex-col cursor-pointer"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                    {note.category || note.course}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${note.masteryScore > 50 ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'}`}>
                    {note.masteryScore || 0}%
                  </span>
                </div>
                <h4 className="text-lg font-bold text-white mb-3 tracking-tight leading-snug group-hover:text-[#8697F7] transition-colors">
                  {note.title}
                </h4>
                <p className="text-sm text-white/50 mt-auto flex items-center gap-2 line-clamp-2">
                  <FileText size={14} className="text-white/30 shrink-0" />
                  {note.aiSnippet || note.snippet}
                </p>
              </div>
            ))
          ) : (
            <div className="col-span-full py-12 text-center border border-dashed border-white/10 rounded-3xl bg-white/[0.02]">
              <p className="text-white/40">No notes found matching your criteria.</p>
            </div>
          )}
        </div>

      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {isUploadModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isUploading && setIsUploadModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-[#111111] border border-white/10 rounded-3xl shadow-2xl p-8"
            >
              <button 
                onClick={() => !isUploading && setIsUploadModalOpen(false)} 
                className="absolute top-6 right-6 text-white/40 hover:text-white"
                disabled={isUploading}
              >
                <X size={20} />
              </button>
              
              <h2 className="text-2xl font-bold text-white mb-2">Ingest Syllabus</h2>
              <p className="text-white/50 text-sm mb-8">Upload your course syllabus to generate initial notes and identify knowledge gaps.</p>
              
              <div className="border-2 border-dashed border-white/10 rounded-2xl p-8 text-center hover:border-[#8697F7]/50 transition-colors bg-white/5 relative">
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,.pptx,.docx,.txt,.md,.json,.csv,.rtf"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  disabled={isUploading}
                />
                {isUploading ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-[#8697F7]/30 border-t-[#8697F7] rounded-full animate-spin" />
                    <p className="text-[#8697F7] font-medium text-sm">Processing with Groq AI...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-white/40">
                      <Upload size={24} />
                    </div>
                    <div>
                      <p className="text-white font-medium">Click to upload or drag and drop</p>
                      <p className="text-white/40 text-xs mt-1">TXT, PDF, DOCX (Max 10MB)</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Subtopic Detail View Slide-over */}
      <AnimatePresence>
        {viewingNote && (
          <div className="fixed inset-0 z-[100] flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingNote(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            
            {/* Slide-over Content */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-2xl h-full bg-[#050505] border-l border-white/10 shadow-2xl flex flex-col overflow-y-auto scrollbar-hide"
            >
               {/* Close button */}
               <button onClick={() => setViewingNote(null)} className="absolute top-6 right-6 text-white/40 hover:text-white z-10 bg-black/20 p-2 rounded-full backdrop-blur-md">
                 <X size={20} />
               </button>

               <div className="p-8 md:p-12 flex flex-col gap-8">
                  {/* Header */}
                  <div>
                    <span className="px-3 py-1 rounded-lg bg-white/5 text-[10px] font-bold text-white/60 uppercase tracking-widest border border-white/5 inline-block mb-4">
                      Subtopic Focus
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4">
                      {viewingNote.title}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {viewingNote.relatedConcepts?.map((concept, idx) => (
                        <span key={idx} className="text-xs text-white/50 bg-white/5 px-2 py-1 rounded-md border border-white/10">
                          {concept}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Core Thesis & Mechanics (Tier 1 & Tier 2 crossover) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-3xl p-6 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-[#8697F7]" />
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles size={16} className="text-[#8697F7]" />
                        <span className="text-sm font-bold text-[#8697F7] uppercase tracking-wider">Core Thesis</span>
                      </div>
                      <div className="text-white/90 leading-relaxed text-sm md:text-base prose prose-invert max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                          {viewingNote.coreThesis || viewingNote.content || viewingNote.snippet || ""}
                        </ReactMarkdown>
                      </div>
                    </div>

                    <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-3xl p-6 relative overflow-hidden">
                      <div className="flex items-center gap-2 mb-4">
                        <Brain size={16} className="text-white/60" />
                        <span className="text-sm font-bold text-white/60 uppercase tracking-wider">The Mechanics</span>
                      </div>
                      <div className="text-white/80 leading-relaxed text-sm md:text-base prose prose-invert max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                          {viewingNote.mechanics || "Mechanics not extracted for this note."}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>

                  {/* AI Core Summaries (Tier 2) */}
                  <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-3xl p-8 relative overflow-hidden">
                     {/* Subtle Geometric Grid Pattern */}
                     <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
                     
                     <div className="relative z-10">
                       <div className="flex items-center gap-2 mb-6">
                         <FileText size={18} className="text-white" />
                         <h3 className="text-lg font-bold text-white tracking-tight">AI Core Summaries</h3>
                       </div>
                       <div className="space-y-4">
                         {viewingNote.coreSummaries && viewingNote.coreSummaries.length > 0 ? (
                           viewingNote.coreSummaries.map((summary, idx) => (
                             <div key={idx} className="flex gap-4 items-start">
                               <span className="text-[#8697F7]/60 font-mono font-bold mt-0.5">{String(idx + 1).padStart(2, '0')}</span>
                               <div className="text-white/80 leading-relaxed text-sm prose prose-invert max-w-none">
                                 <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                                   {summary}
                                 </ReactMarkdown>
                               </div>
                             </div>
                           ))
                         ) : (
                           <div className="flex gap-4 items-start">
                             <span className="text-[#8697F7]/60 font-mono font-bold mt-0.5">01</span>
                             <div className="text-white/80 leading-relaxed text-sm prose prose-invert max-w-none">
                               <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                                 {viewingNote.content || viewingNote.snippet || ""}
                               </ReactMarkdown>
                             </div>
                           </div>
                         )}
                       </div>
                     </div>
                  </div>

                  {/* Key Variables & Worked Example */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {viewingNote.keyVariables && viewingNote.keyVariables.length > 0 && (
                      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6">
                        <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
                          <Command size={14} className="text-[#8697F7]" /> Key Variables
                        </h4>
                        <ul className="space-y-2">
                          {viewingNote.keyVariables.map((variable, idx) => (
                            <li key={idx} className="text-white/70 text-sm flex items-start gap-2">
                              <div className="w-1 h-1 rounded-full bg-[#8697F7] mt-2 shrink-0" />
                              <div className="prose prose-invert max-w-none">
                                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                                  {variable}
                                </ReactMarkdown>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {viewingNote.workedExample && (
                      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4">
                        <div className="flex items-center gap-2">
                          <Brain size={16} className="text-pink-500" />
                          <h4 className="text-white font-bold text-sm uppercase tracking-wider">Worked Example</h4>
                        </div>
                        <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50">
                          <h5 className="text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Problem</h5>
                          <div className="text-white/80 text-sm leading-relaxed prose prose-invert max-w-none">
                            <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                              {viewingNote.workedExample.problem}
                            </ReactMarkdown>
                          </div>
                        </div>
                        <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50">
                          <h5 className="text-xs font-bold text-white/50 uppercase tracking-wider mb-2">Solution</h5>
                          <div className="text-white/80 text-sm leading-relaxed prose prose-invert max-w-none">
                            <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                              {viewingNote.workedExample.solution}
                            </ReactMarkdown>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Data Analysis */}
                  {viewingNote.dataAnalysis && (
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4 mt-6">
                      <div className="flex items-center gap-2">
                        <BarChart3 size={16} className="text-[#8697F7]" />
                        <h4 className="text-white font-bold text-sm uppercase tracking-wider">Data Analysis</h4>
                      </div>
                      <div className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800/50">
                        <div className="text-white/80 text-sm leading-relaxed prose prose-invert max-w-none">
                          <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                            {viewingNote.dataAnalysis}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  )}
               </div>

               {/* Bottom Floating Bar Area */}
               <div className="sticky bottom-0 p-8 pt-20 bg-gradient-to-t from-[#050505] via-[#050505]/90 to-transparent mt-auto">
                  <div className="bg-black/60 backdrop-blur-2xl border border-white/10 rounded-2xl p-2.5 flex items-center gap-3 shadow-[0_20px_40px_rgba(0,0,0,0.5)] max-w-3xl mx-auto mb-6">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#8697F7] shrink-0">
                      <Sparkles size={18} />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Ask AI about this subtopic..." 
                      className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-white/40 text-sm font-medium"
                    />
                    <button className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold tracking-wider uppercase transition-colors flex items-center gap-2">
                      Enter
                      <CornerDownLeft size={14} />
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-6">
                    <button className="text-[10px] font-bold text-white/40 hover:text-white/80 tracking-wider uppercase transition-colors">
                      Cite Sources
                    </button>
                    <span className="text-white/20">|</span>
                    <button className="text-[10px] font-bold text-white/40 hover:text-white/80 tracking-wider uppercase transition-colors">
                      Share Insight
                    </button>
                  </div>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
