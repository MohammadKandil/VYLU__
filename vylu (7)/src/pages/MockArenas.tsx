import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import Groq from "groq-sdk";
import { useCourse, Note } from "../context/CourseContext";
import { Swords, Settings, Play, Brain, Target, CheckCircle, XCircle, ChevronRight, ChevronLeft, Loader2, BarChart, Shield, ListChecks, Sigma, Clock, Rocket, Zap } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

interface ExamQuestion {
  id: string;
  topic: string;
  difficulty: string;
  question_latex: string;
  type: "MCQ" | "Problem";
  options: string[];
  correct_answer: string;
  solution_path_latex: string;
  vault_ref_id: string;
}

export default function MockArenas() {
  const { courses, selectedCourse, courseData } = useCourse();
  const [activeCourse, setActiveCourse] = useState(selectedCourse || courses[0]);
  
  const currentData = courseData[activeCourse];
  const allNotesData = currentData?.notes || [];
  const availableTopics = Array.from(new Set(allNotesData.map(n => n.title).filter(Boolean)));

  // Pre-Flight Config State
  const [assessmentMode, setAssessmentMode] = useState<"Deep Logic" | "Rapid Recall">("Rapid Recall");
  const [intensity, setIntensity] = useState<number>(3); // 1 to 5
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [gradingScale, setGradingScale] = useState<number>(100);
  const [timeLimitMode, setTimeLimitMode] = useState<"Infinite" | "Timed">("Infinite");
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(60);

  // Exam State
  const [isGenerating, setIsGenerating] = useState(false);
  const [examSession, setExamSession] = useState<ExamQuestion[] | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [confidenceLevels, setConfidenceLevels] = useState<Record<string, number>>({});
  const [isExamFinished, setIsExamFinished] = useState(false);

  const triggerHaptic = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }
  };

  useEffect(() => {
    // Select all topics by default if none are selected
    if (selectedTopics.length === 0 && availableTopics.length > 0) {
      setSelectedTopics(availableTopics);
    }
  }, [availableTopics]);

  const toggleTopic = (topic: string) => {
    triggerHaptic();
    setSelectedTopics(prev => 
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  const startSimulation = async () => {
    if (selectedTopics.length === 0) {
      alert("Please select at least one topic.");
      return;
    }

    setIsGenerating(true);
    setExamSession(null);
    setIsExamFinished(false);
    setUserAnswers({});
    setConfidenceLevels({});
    setCurrentQuestionIndex(0);

    // Simulate "Building Your Arena" wait narrative (3-5 seconds)
    const waitTime = Math.floor(Math.random() * 2000) + 3000;
    
    try {
      const groqApiKey = import.meta.env.VITE_GROQ_API_KEY || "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";
      if (!groqApiKey) {
        throw new Error("GROQ_API_KEY_MISSING");
      }
      const groq = new Groq({ apiKey: groqApiKey, dangerouslyAllowBrowser: true });
      
      // Filter notes based on selected topics
      const relevantNotes = allNotesData.filter(n => selectedTopics.includes(n.title));
      const notesContext = JSON.stringify(relevantNotes.map(n => ({
        id: n.id,
        title: n.title,
        core_thesis: n.coreThesis,
        mechanics: n.mechanics,
        key_variables: n.keyVariables,
        worked_example: n.workedExample,
        data_analysis: n.dataAnalysis
      })));

      const intensityLabel = intensity === 1 ? "Foundational (Easy)" : intensity === 5 ? "Dean's Level (Hard)" : "Intermediate";

      const prompt = `
        Role: You are the VYLU Arena Architect, an expert in high-stakes academic assessment and cognitive evaluation.
        Objective: Generate a structured exam simulation based on the user's "Pre-Flight" configurations. You must prioritize the technical content of the selected "Topics Covered" from the user's Intellectual Vault.

        1. Core Simulation Logic:
        - Assessment Mode: ${assessmentMode}
          * If "Deep Logic": Generate multi-step analytical problems requiring mathematical derivations or balance sheet mechanics.
          * If "Rapid Recall": Generate high-intensity Multiple Choice Questions (MCQ) with 4 options and a single correct answer.
        - Intensity & Difficulty: Align with the "${intensityLabel}" level. For "Dean's Level," use complex distractor options and synthesis-level questions.
        - Academic Standard: Adhere to the "Ivy League Standard" for question quality and grading rigor.
        - Generate exactly ${questionCount} questions.

        2. Technical & Mathematical Formatting (LaTeX)
        - Strict LaTeX Requirement: All formulas, variables, and technical terms MUST be wrapped in LaTeX delimiters.
        - Use $$...$$ for standalone block equations and $ ... $ for inline variables.
        - Ensure all symbols (e.g., $\\Theta$, $\\Delta$, $WACC$) are rendered with mathematical precision.

        3. Feedback & Mastery Loop:
        - Worked Example Transformation: For problem-solving tasks, adapt the "Worked Examples" from the student's notes into new, unique variants with different numerical inputs.
        - Remediation: For every question, provide a detailed "Solution Path" that links back to the original concept in the Intellectual Vault.

        4. Data Output Schema (JSON):
        Return a JSON object with an array titled "exam_session". Each object must include:
        {
          "exam_session": [
            {
              "id": "unique_q_id", 
              "topic": "Topic Name", 
              "difficulty": "${intensityLabel}", 
              "question_latex": "Question text with LaTeX...", 
              "type": "${assessmentMode === "Rapid Recall" ? "MCQ" : "Problem"}", 
              "options": ["Option A", "Option B", "Option C", "Option D"], // Empty array if type is Problem
              "correct_answer": "Exact text of correct option or final numerical answer", 
              "solution_path_latex": "Step-by-step solution with LaTeX...", 
              "vault_ref_id": "ID of the related note"
            }
          ]
        }

        Intellectual Vault Context (Use Prompt Caching conceptually):
        ${notesContext}
      `;

      // Start the API call and the timer simultaneously
      const [response] = await Promise.all([
        groq.chat.completions.create({
          messages: [
            {
              role: "system",
              content: "You are the VYLU Arena Architect. Output ONLY valid JSON.",
            },
            {
              role: "user",
              content: prompt,
            }
          ],
          model: "llama-3.3-70b-versatile",
          temperature: 0.2,
          response_format: { type: "json_object" },
        }),
        new Promise(resolve => setTimeout(resolve, waitTime))
      ]);

      const responseText = response.choices[0]?.message?.content || "{}";
      
      let cleanedText = responseText.trim();
      const firstBrace = cleanedText.indexOf('{');
      const lastBrace = cleanedText.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        cleanedText = cleanedText.substring(firstBrace, lastBrace + 1);
      } else {
        cleanedText = cleanedText.replace(/```json/g, '').replace(/```/g, '').trim();
      }
      
      const parsedData = JSON.parse(cleanedText);
      if (parsedData.exam_session && Array.isArray(parsedData.exam_session)) {
        setExamSession(parsedData.exam_session);
      } else {
        throw new Error("Invalid exam format returned.");
      }

    } catch (error: any) {
      console.error("Error generating exam:", error);
      if (error.message === "GROQ_API_KEY_MISSING" || (error.error && error.error.code === 'invalid_api_key')) {
        alert("Action Required: Please set your Groq API Key in the AI Studio Secrets panel.\n\nKey name: VITE_GROQ_API_KEY");
      } else {
        alert("Failed to generate exam. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setUserAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleConfidenceSelect = (questionId: string, level: number) => {
    setConfidenceLevels(prev => ({ ...prev, [questionId]: level }));
  };

  const handleNext = () => {
    if (examSession && currentQuestionIndex < examSession.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setIsExamFinished(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const calculateScore = () => {
    if (!examSession) return 0;
    let correct = 0;
    examSession.forEach(q => {
      if (q.type === "MCQ" && userAnswers[q.id] === q.correct_answer) {
        correct++;
      } else if (q.type === "Problem" && userAnswers[q.id]?.toLowerCase().includes(q.correct_answer.toLowerCase())) {
        // Basic check for problem type, ideally would be more robust
        correct++;
      }
    });
    return (correct / examSession.length) * gradingScale;
  };

  if (isGenerating) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 h-full">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
          className="mb-6"
        >
          <Swords size={48} className="text-[#8697F7]" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white mb-2 tracking-tight">Building Your Arena...</h2>
        <p className="text-white/50 text-center max-w-md">
          The VYLU Arena Architect is performing a custom Structural Audit of your Intellectual Vault to forge your simulation.
        </p>
      </div>
    );
  }

  if (examSession && !isExamFinished) {
    const currentQ = examSession[currentQuestionIndex];
    const isAnswered = !!userAnswers[currentQ.id];
    const hasConfidence = !!confidenceLevels[currentQ.id];

    return (
      <div className="flex-1 flex flex-col p-8 h-full max-w-4xl mx-auto w-full overflow-y-auto">
        <div className="flex items-center justify-between mb-8 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#8697F7]/20 flex items-center justify-center border border-[#8697F7]/30">
              <Swords size={20} className="text-[#8697F7]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Simulation Arena</h2>
              <p className="text-sm text-white/50">Question {currentQuestionIndex + 1} of {examSession.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#8697F7] uppercase tracking-wider bg-[#8697F7]/10 px-3 py-1 rounded-full border border-[#8697F7]/20">
              {currentQ.difficulty}
            </span>
            <span className="text-xs font-bold text-pink-500 uppercase tracking-wider bg-pink-500/10 px-3 py-1 rounded-full border border-pink-500/20">
              {currentQ.type}
            </span>
          </div>
        </div>

        <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-3xl p-8 mb-6 flex-1 overflow-y-auto">
          <div className="prose prose-invert max-w-none mb-8 text-lg leading-relaxed">
            <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
              {currentQ.question_latex}
            </ReactMarkdown>
          </div>

          {currentQ.type === "MCQ" ? (
            <div className="space-y-3">
              {currentQ.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelect(currentQ.id, option)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center gap-4 ${
                    userAnswers[currentQ.id] === option
                      ? "bg-[#8697F7]/10 border-[#8697F7] text-white"
                      : "bg-zinc-950 border-zinc-800 text-white/70 hover:bg-zinc-900 hover:border-zinc-700"
                  }`}
                >
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${
                    userAnswers[currentQ.id] === option ? "border-[#8697F7] bg-[#8697F7]/20" : "border-zinc-700"
                  }`}>
                    {userAnswers[currentQ.id] === option && <div className="w-2.5 h-2.5 rounded-full bg-[#8697F7]" />}
                  </div>
                  <div className="prose prose-invert max-w-none text-sm">
                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                      {option}
                    </ReactMarkdown>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <label className="block text-sm font-medium text-white/70">Your Answer / Derivation</label>
              <textarea
                value={userAnswers[currentQ.id] || ""}
                onChange={(e) => handleAnswerSelect(currentQ.id, e.target.value)}
                className="w-full h-40 bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-white placeholder:text-white/30 focus:outline-none focus:border-[#8697F7] transition-colors resize-none font-mono text-sm"
                placeholder="Enter your final answer or steps here..."
              />
            </div>
          )}

          <div className="mt-10 pt-8 border-t border-zinc-800/50">
            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Brain size={16} className="text-white/50" />
              Student Confidence Level
            </h4>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(level => (
                <button
                  key={level}
                  onClick={() => handleConfidenceSelect(currentQ.id, level)}
                  className={`flex-1 py-3 rounded-xl border font-bold text-sm transition-all ${
                    confidenceLevels[currentQ.id] === level
                      ? "bg-white text-black border-white"
                      : "bg-zinc-950 border-zinc-800 text-white/50 hover:bg-zinc-900"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-xs text-white/30 mt-2 px-2">
              <span>Guessing</span>
              <span>Absolute Certainty</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between shrink-0">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="px-6 py-3 rounded-xl font-bold text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
          >
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={!isAnswered || !hasConfidence}
            className="px-8 py-3 rounded-xl font-bold text-sm bg-[#8697F7] text-black hover:bg-[#9ba9f9] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentQuestionIndex === examSession.length - 1 ? "Finish Simulation" : "Next Question"}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  if (isExamFinished && examSession) {
    const score = calculateScore();
    
    return (
      <div className="flex-1 flex flex-col p-8 h-full max-w-5xl mx-auto w-full overflow-y-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#8697F7]/10 border border-[#8697F7]/20 mb-6">
            <Target size={32} className="text-[#8697F7]" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4 tracking-tight">Simulation Complete</h2>
          <div className="flex items-center justify-center gap-4">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl px-8 py-4">
              <p className="text-sm text-white/50 uppercase tracking-wider font-bold mb-1">Final Score</p>
              <p className="text-4xl font-bold text-white">
                {score.toFixed(1)} <span className="text-xl text-white/30">/ {gradingScale}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart size={20} className="text-[#8697F7]" />
            Mastery Bridge & Remediation
          </h3>
          
          {examSession.map((q, idx) => {
            const isCorrect = q.type === "MCQ" 
              ? userAnswers[q.id] === q.correct_answer
              : userAnswers[q.id]?.toLowerCase().includes(q.correct_answer.toLowerCase());

            return (
              <div key={q.id} className="bg-zinc-900/40 border border-zinc-800/50 rounded-3xl p-8">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <span className="text-white/30 font-mono font-bold">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="text-xs font-bold text-white/50 uppercase tracking-wider bg-white/5 px-3 py-1 rounded-full border border-white/10">
                      {q.topic}
                    </span>
                  </div>
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${
                    isCorrect ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-red-500/10 border-red-500/20 text-red-400"
                  }`}>
                    {isCorrect ? <CheckCircle size={14} /> : <XCircle size={14} />}
                    {isCorrect ? "Mastered" : "Needs Review"}
                  </div>
                </div>

                <div className="prose prose-invert max-w-none mb-6 text-sm">
                  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                    {q.question_latex}
                  </ReactMarkdown>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-3">Your Answer</p>
                    <div className="prose prose-invert max-w-none text-sm text-white/80">
                      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                        {userAnswers[q.id] || "No answer provided"}
                      </ReactMarkdown>
                    </div>
                  </div>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5">
                    <p className="text-xs font-bold text-white/50 uppercase tracking-wider mb-3">Correct Answer</p>
                    <div className="prose prose-invert max-w-none text-sm text-[#8697F7]">
                      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                        {q.correct_answer}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>

                <div className="bg-[#8697F7]/5 border border-[#8697F7]/20 rounded-2xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-[#8697F7]" />
                  <h4 className="text-sm font-bold text-[#8697F7] uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Brain size={16} /> Solution Path
                  </h4>
                  <div className="prose prose-invert max-w-none text-sm text-white/80 leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                      {q.solution_path_latex}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex justify-center">
          <button
            onClick={() => {
              setExamSession(null);
              setIsExamFinished(false);
            }}
            className="px-8 py-4 rounded-xl font-bold text-sm bg-white text-black hover:bg-white/90 transition-colors"
          >
            Return to Pre-Flight
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-8 pb-24 max-w-7xl mx-auto w-full bg-[#050505] overflow-y-auto">
      <div className="mb-8 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight mb-2 font-sans">Configure Your Arena</h1>
          <p className="text-white/50 text-lg font-sans">Fine-tune the simulation parameters for your next high-stakes practice session.</p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 w-full mb-6">
        {/* Left/Center (Cols 1-8) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="col-span-12 lg:col-span-8 flex flex-col gap-6"
        >
          {/* Assessment Mode */}
          <div className="grid grid-cols-2 gap-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { triggerHaptic(); setAssessmentMode("Deep Logic"); }}
              className={`p-6 rounded-3xl border text-left transition-all duration-300 relative overflow-hidden group flex flex-col h-full ${
                assessmentMode === "Deep Logic"
                  ? "bg-zinc-900/60 border-[#8697F7] shadow-[0_0_30px_-10px_rgba(134,151,247,0.3)]"
                  : "bg-zinc-900/40 border-zinc-800/50 hover:border-zinc-700 backdrop-blur-md"
              }`}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-2xl bg-zinc-800/80 flex items-center justify-center">
                  <Sigma size={24} className={assessmentMode === "Deep Logic" ? "text-white" : "text-white/50"} />
                </div>
                {assessmentMode === "Deep Logic" && (
                  <motion.span 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="px-3 py-1 bg-[#8697F7] text-black text-[10px] font-bold rounded-md tracking-wider"
                  >
                    ACTIVE
                  </motion.span>
                )}
              </div>
              <h3 className="text-2xl font-bold mb-3 text-white">Deep Logic</h3>
              <p className="text-sm text-white/50 leading-relaxed mb-8 flex-1">Focus on multi-step derivations and balance sheet mechanics. Ideal for long-form case study prep.</p>
              <div className="flex items-center gap-2 mt-auto">
                <CheckCircle size={16} className={assessmentMode === "Deep Logic" ? "text-[#8697F7]" : "text-white/30"} />
                <span className={`text-xs font-bold ${assessmentMode === "Deep Logic" ? "text-white" : "text-white/30"}`}>Problem Solving focus</span>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { triggerHaptic(); setAssessmentMode("Rapid Recall"); }}
              className={`p-6 rounded-3xl border text-left transition-all duration-300 relative overflow-hidden group flex flex-col h-full ${
                assessmentMode === "Rapid Recall"
                  ? "bg-zinc-900/60 border-pink-500 shadow-[0_0_30px_-10px_rgba(236,72,153,0.3)]"
                  : "bg-zinc-900/40 border-zinc-800/50 hover:border-zinc-700 backdrop-blur-md"
              }`}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 rounded-2xl bg-zinc-800/80 flex items-center justify-center">
                  <ListChecks size={24} className={assessmentMode === "Rapid Recall" ? "text-white" : "text-white/50"} />
                </div>
                {assessmentMode === "Rapid Recall" && (
                  <motion.span 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="px-3 py-1 bg-pink-500 text-white text-[10px] font-bold rounded-md tracking-wider"
                  >
                    ACTIVE
                  </motion.span>
                )}
              </div>
              <h3 className="text-2xl font-bold mb-3 text-white">Rapid Recall</h3>
              <p className="text-sm text-white/50 leading-relaxed mb-8 flex-1">Optimized for speed and terminology recognition. High-intensity MCQ cycles.</p>
              <div className="flex items-center gap-2 mt-auto">
                <Zap size={16} className={assessmentMode === "Rapid Recall" ? "text-pink-500" : "text-white/30"} />
                <span className={`text-xs font-bold ${assessmentMode === "Rapid Recall" ? "text-white" : "text-white/30"}`}>MCQ optimized</span>
              </div>
            </motion.button>
          </div>

          {/* Grading Calibration */}
          <div className="bg-zinc-900/40 border border-zinc-800/50 backdrop-blur-md rounded-3xl p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-white">Grading Calibration</h2>
              <div className="px-4 py-2 border border-zinc-700 rounded-full bg-zinc-900/40 backdrop-blur-md">
                <span className="text-xs font-bold text-white/70 uppercase tracking-widest">
                  {gradingScale === 100 ? "Ivy League Standard" :
                   gradingScale === 50 ? "Cambridge Tripos" :
                   gradingScale === 20 ? "Grandes Écoles Standard" :
                   "TU Delft Standard"}
                </span>
              </div>
            </div>
            <div className="flex bg-zinc-900/80 rounded-2xl p-1">
              {[10, 20, 50, 100].map(scale => (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  key={scale}
                  onClick={() => { triggerHaptic(); setGradingScale(scale); }}
                  className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${
                    gradingScale === scale
                      ? "bg-[#8697F7] text-white shadow-md"
                      : "text-white/40 hover:text-white/70"
                  }`}
                >
                  x/{scale}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Intensity Level & Question Count */}
          <div className="bg-zinc-900/40 border border-zinc-800/50 backdrop-blur-md rounded-3xl p-8 grid grid-cols-2 gap-12">
            {/* Intensity Level */}
            <div className="flex flex-col justify-center">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-sm font-bold text-white/70 tracking-widest uppercase">Intensity Level</h2>
                <span className="text-sm font-bold text-[#8697F7]">
                  {intensity <= 2 ? "Foundational" : intensity >= 4 ? "Dean's Level" : "Advanced"}
                </span>
              </div>
              <div className="relative mb-2">
                <input 
                  type="range" 
                  min="1" 
                  max="5" 
                  step="0.1"
                  value={intensity}
                  onChange={(e) => { triggerHaptic(); setIntensity(parseFloat(e.target.value)); }}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer relative z-10 bg-transparent"
                  style={{
                    background: `linear-gradient(to right, #8697F7 0%, #ef4444 100%)`,
                    opacity: 0.8
                  }}
                />
                {/* Custom thumb styling via CSS would be better, but inline styles for the track work for the gradient */}
                <style>{`
                  input[type=range]::-webkit-slider-thumb {
                    appearance: none;
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    background: white;
                    cursor: pointer;
                    box-shadow: 0 0 10px rgba(0,0,0,0.5);
                    border: 2px solid #8697F7;
                  }
                  input[type=range]::-moz-range-thumb {
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    background: white;
                    cursor: pointer;
                    box-shadow: 0 0 10px rgba(0,0,0,0.5);
                    border: 2px solid #8697F7;
                  }
                `}</style>
              </div>
              <div className="flex justify-between text-[10px] font-bold text-white/30 tracking-widest uppercase mt-2">
                <span>Foundational</span>
                <span>Hard</span>
              </div>
            </div>

            {/* Question Count */}
            <div className="flex flex-col justify-center">
              <h2 className="text-sm font-bold text-white/70 tracking-widest uppercase mb-6">Question Count</h2>
              <div className="flex gap-3">
                {[10, 25, 50].map(count => (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    key={count}
                    onClick={() => { triggerHaptic(); setQuestionCount(count); }}
                    className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${
                      questionCount === count
                        ? "bg-[#8697F7] text-white shadow-md"
                        : "bg-zinc-900/80 text-white/40 hover:text-white/70"
                    }`}
                  >
                    {count}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Column (Cols 9-12) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="col-span-12 lg:col-span-4 bg-zinc-900/40 border border-zinc-800/50 backdrop-blur-md rounded-3xl p-8 flex flex-col"
        >
          {/* Topics Covered */}
          <div className="mb-8 flex-1 flex flex-col min-h-0">
            <h2 className="text-xl font-bold text-white mb-1">Topics Covered</h2>
            <p className="text-xs text-white/40 mb-6">Selected from {activeCourse || "Vault"}</p>
            
            <div className="flex-1 overflow-y-auto space-y-2 pr-2">
              {availableTopics.length > 0 ? (
                availableTopics.map((topic, idx) => (
                  <label key={idx} className="flex items-center gap-4 p-3 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:bg-zinc-800/50 cursor-pointer transition-colors group">
                    <div className="relative flex items-center justify-center">
                      <input 
                        type="checkbox" 
                        checked={selectedTopics.includes(topic)}
                        onChange={() => toggleTopic(topic)}
                        className="peer appearance-none w-5 h-5 border-2 border-zinc-700 rounded-md bg-zinc-950 checked:bg-[#8697F7] checked:border-[#8697F7] transition-all cursor-pointer"
                      />
                      <CheckCircle size={14} className="absolute text-black opacity-0 peer-checked:opacity-100 pointer-events-none" />
                    </div>
                    <span className={`text-sm transition-colors ${selectedTopics.includes(topic) ? "text-white font-medium" : "text-white/60 group-hover:text-white/80"}`}>
                      {topic}
                    </span>
                  </label>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-white/40 text-sm">No topics available. Please ingest a syllabus first.</p>
                </div>
              )}
            </div>
          </div>

          {/* Exam Duration */}
          <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-2xl p-6 mt-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xs font-bold text-white/70 tracking-widest uppercase">Exam Duration</h2>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Infinite</span>
                <button 
                  onClick={() => { triggerHaptic(); setTimeLimitMode(timeLimitMode === "Infinite" ? "Timed" : "Infinite"); }}
                  className={`w-8 h-4 rounded-full relative transition-colors ${timeLimitMode === "Infinite" ? "bg-[#8697F7]" : "bg-zinc-700"}`}
                >
                  <div className={`w-3 h-3 rounded-full bg-white absolute top-0.5 transition-all ${timeLimitMode === "Infinite" ? "right-0.5" : "left-0.5"}`} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-6">
              {[30, 60, 90, 'Custom'].map(val => (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  key={val}
                  onClick={() => {
                    triggerHaptic();
                    if (val !== 'Custom') {
                      setTimeLimitMode("Timed");
                      setTimeLimitMinutes(val as number);
                    }
                  }}
                  className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                    timeLimitMode === "Timed" && timeLimitMinutes === val
                      ? "bg-[#8697F7]/10 border-[#8697F7] text-[#8697F7]"
                      : "bg-zinc-950 border-zinc-800 text-white/50 hover:border-zinc-700"
                  }`}
                >
                  {val}{typeof val === 'number' ? 'm' : ''}
                </motion.button>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold text-white">
                {timeLimitMode === "Infinite" ? "∞" : `${timeLimitMinutes}:00`}
              </span>
              <Clock size={24} className="text-white/30" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Bar */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="flex items-center justify-between pt-6 mt-auto shrink-0"
      >
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-[#050505] flex items-center justify-center overflow-hidden">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-[#050505] flex items-center justify-center overflow-hidden">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka" alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-[#050505] flex items-center justify-center text-[10px] font-bold text-white">
              +12
            </div>
          </div>
          <span className="text-sm text-white/40">14 students recently completed this configuration</span>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => { triggerHaptic(); startSimulation(); }}
          disabled={selectedTopics.length === 0}
          className="px-8 py-4 rounded-2xl font-bold text-[#050505] bg-[#B4C4FF] hover:bg-[#8697F7] transition-all flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <span className="text-sm tracking-wide">START EXAM SIMULATION</span>
          <Rocket size={18} className="text-[#050505]" />
        </motion.button>
      </motion.div>
    </div>
  );
}
