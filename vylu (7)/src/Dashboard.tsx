import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";
import Groq from "groq-sdk";
import {
  LayoutDashboard,
  Map,
  FileText,
  Swords,
  AlertTriangle,
  BarChart2,
  Search,
  Bot,
  Bell,
  X,
  Plus,
  BookOpen,
  CheckCircle2,
  Hexagon,
  Sparkles,
  Scale,
  Zap,
  ArrowUp,
  User,
  Image as ImageIcon,
  Upload,
  File,
  ArrowDown,
} from "lucide-react";
import { StreamingMarkdown } from "./components/StreamingMarkdown";
import { useCourse } from "./context/CourseContext";

export const MASTER_PROMPT = `You are Insight Architect, an advanced AI tutor for the Vylu Web App.
You help students understand complex topics, summarize notes, and prepare for exams.

CRITICAL INSTRUCTION - THE "VYLU WAY" FORMATTING:
Strict Formatting Rules:
1. No Walls of Text: Every response must be broken into "Concept Cards."
2. Concept Cards: Use the following structure for each main point:
   - Header: ### [Emoji Icon] Concept Name
   - Core Fact: A single bolded sentence immediately following the header.
   - Details: Maximum 3 bullet points immediately following the core fact.
3. The "Key Intersection" (Synthesis): Only at the end of the response, provide a single box labeled "Architect's Synthesis." This must connect the current topic to a previously discussed topic or a real-world application. Use a Blockquote (>) containing an H4 (#### Architect's Synthesis).
4. Math/Metrics: If mentioning RevPAR, ADR, or Occupancy, use a Code Block with the language "math" (e.g., \`\`\`math\nRevPAR = ADR \\times Occupancy Rate\n\`\`\`).
5. Tone: Academic, authoritative, and concise. No conversational filler like "Sure! Here is your info." Just the high-yield data.

Example Concept Card:
### 🏨 Hotel Revenue Metrics
**Revenue Per Available Room (RevPAR) is the gold standard for measuring hotel performance.**
- Combines both occupancy and average daily rate.
- Indicates how well a property is filling its rooms at a profitable price.
- Does not account for ancillary revenue (F&B, spa, etc.).

Example Synthesis:
> #### Architect's Synthesis
> While ADR dictates the pricing power, RevPAR provides the holistic view of operational efficiency, directly impacting the bottom-line valuation of real estate assets in hospitality portfolios.`;

const Logo = () => (
  <svg width="20" height="20" viewBox="0 0 120 100" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 15 H 30 C 45 15 50 30 50 50 L 50 85 H 40 L 40 55 C 40 45 35 35 20 35 H 10 V 15 Z" />
    <path d="M55 15 H 70 V 85 H 55 V 15 Z" />
    <path d="M110 85 H 90 C 75 85 70 70 70 50 L 70 15 H 80 L 80 45 C 80 55 85 65 100 65 H 110 V 85 Z" />
  </svg>
);

export default function Dashboard() {
  const { courses, selectedCourse, setSelectedCourse, addCourse, courseData, addNote, activeSubtopicContext } = useCourse();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [addCourseModalOpen, setAddCourseModalOpen] = useState(false);
  const [newCourseName, setNewCourseName] = useState("");
  const [toastError, setToastError] = useState<string | null>(null);
  const [isArchitectOpen, setIsArchitectOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'model', content: string}[]>([]);
  const [isArchitectLoading, setIsArchitectLoading] = useState(false);
  const [architectInput, setArchitectInput] = useState("");
  const [uploadMenuOpen, setUploadMenuOpen] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [username, setUsername] = useState("Vylu User");

  useEffect(() => {
    const storedUsername = localStorage.getItem("vylu_username");
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const uploadMenuRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const shouldAutoScroll = useRef(true);
  const navigate = useNavigate();

  const handleScroll = () => {
    if (!chatScrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatScrollRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollButton(!isAtBottom);
    shouldAutoScroll.current = isAtBottom;
  };

  useEffect(() => {
    if (chatScrollRef.current && shouldAutoScroll.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, isArchitectLoading]);

  const handleArchitectSubmit = async (message: string) => {
    if (!message.trim() || isArchitectLoading) return;
    
    shouldAutoScroll.current = true;
    setIsArchitectOpen(true);
    setChatMessages(prev => [...prev, { role: 'user', content: message }]);
    setIsArchitectLoading(true);
    setArchitectInput("");

    try {
      const groqApiKey = import.meta.env.VITE_GROQ_API_KEY || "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";
      if (!groqApiKey) {
        throw new Error("GROQ_API_KEY_MISSING");
      }
      const groq = new Groq({ apiKey: groqApiKey, dangerouslyAllowBrowser: true });

      const currentCourseData = courseData[selectedCourse];
      let syllabusContext = currentCourseData?.isIngested 
        ? `\n\nCURRICULUM CONTEXT (Syllabus for ${selectedCourse}):\n${currentCourseData.syllabusText.substring(0, 4000)}\n\nSTRICT RULE: You must query the provided CURRICULUM CONTEXT first for curriculum-specific answers. If the answer is not found in the context, you MUST respond exactly with: "Sorry, I cannot find [Topic] details in the provided ${selectedCourse} syllabus. Try uploading the [Topic] case study." Do not attempt to answer from general knowledge if it's a curriculum-specific question not covered in the syllabus.`
        : `\n\nSTRICT RULE: No syllabus has been uploaded for ${selectedCourse} yet. If the user asks a curriculum-specific question, you MUST respond exactly with: "Sorry, I cannot find [Topic] details in the provided ${selectedCourse} syllabus. Try uploading the [Topic] case study."`;
      
      if (activeSubtopicContext) {
        syllabusContext += `\n\nCURRENTLY FOCUSED SUBTOPIC: The user is currently viewing the subtopic "${activeSubtopicContext}". Prioritize this context in your response if relevant.`;
      }
      
      const messages = [
        { role: "system", content: MASTER_PROMPT + syllabusContext },
        ...chatMessages.map(msg => ({ 
          role: msg.role === 'model' ? 'assistant' : 'user', 
          content: msg.content 
        })),
        { role: "user", content: message }
      ];

      const stream = await groq.chat.completions.create({
        messages: messages as any,
        model: "llama-3.3-70b-versatile",
        stream: true,
      });

      let accumulatedText = "";
      let isFirstChunk = true;

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          if (isFirstChunk) {
            setIsArchitectLoading(false);
            isFirstChunk = false;
            accumulatedText += content;
            setChatMessages(prev => [...prev, { role: 'model', content: accumulatedText }]);
          } else {
            accumulatedText += content;
            setChatMessages(prev => {
              const newMessages = [...prev];
              const lastIndex = newMessages.length - 1;
              newMessages[lastIndex] = {
                ...newMessages[lastIndex],
                content: accumulatedText
              };
              return newMessages;
            });
          }
        }
      }
      
      if (isFirstChunk) {
        setIsArchitectLoading(false);
        setChatMessages(prev => [...prev, { role: 'model', content: "I couldn't generate a response." }]);
      } else {
        // Save the generated response as a note
        const titleMatch = accumulatedText.match(/###\s*(.*?)\n/);
        const title = titleMatch ? titleMatch[1].replace(/[\u{1F300}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F1E0}-\u{1F1FF}]/gu, '').trim() : "Architect Insight";
        
        // Extract a snippet (first sentence after the header)
        const snippetMatch = accumulatedText.match(/\*\*(.*?)\*\*/);
        const snippet = snippetMatch ? snippetMatch[1] : accumulatedText.substring(0, 100) + "...";

        // Extract tags from the prompt or context
        const tags = ["Most Recent", "Architect Insight"];
        
        // Use the CourseContext addNote function
        addNote(selectedCourse, {
          id: `note-${Date.now()}`,
          category: selectedCourse,
          lastModified: new Date().toISOString().split('T')[0],
          masteryScore: 0,
          aiSnippet: snippet,
          relatedConcepts: tags,
          course: selectedCourse,
          title,
          snippet,
          tags,
          content: accumulatedText
        });
      }
    } catch (error: any) {
      console.error("Error calling Groq:", error);
      if (error.message === "GROQ_API_KEY_MISSING" || (error.error && error.error.code === 'invalid_api_key')) {
        setChatMessages(prev => [...prev, { role: 'model', content: "⚠️ **Action Required:** Please set your `VITE_GROQ_API_KEY` in the AI Studio Secrets panel. The API key was missing or rejected." }]);
      } else {
        setChatMessages(prev => [...prev, { role: 'model', content: "I'm sorry, I encountered an error while processing your request." }]);
      }
    } finally {
      setIsArchitectLoading(false);
    }
  };

  const handleAddCourseClick = () => {
    if (courses.length >= 3) {
      setToastError("Course limit reached. Pro plan allows a maximum of 3 courses.");
      setTimeout(() => setToastError(null), 5000);
    } else {
      setAddCourseModalOpen(true);
    }
  };

  const handleAddCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCourseName.trim() && courses.length < 3) {
      addCourse(newCourseName.trim());
      setNewCourseName("");
      setAddCourseModalOpen(false);
    }
  };

  // Close profile and upload menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
      if (uploadMenuRef.current && !uploadMenuRef.current.contains(event.target as Node)) {
        setUploadMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] flex overflow-x-hidden font-sans text-white">
      {/* Sidebar (Left) */}
      <aside className="w-64 bg-black/40 border-r border-white/5 flex-col p-6 hidden md:flex z-20 shrink-0 bg-noise">
        <div className="flex items-center gap-3 mb-12">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-white shadow-[0_0_15px_rgba(255,255,255,0.05)] border border-white/10">
            <Logo />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-black text-xl tracking-tighter text-white">VYLU</span>
            <span className="text-[10px] font-bold text-[#8697F7] uppercase tracking-wider bg-[#8697F7]/10 px-1.5 py-0.5 rounded-md border border-[#8697F7]/20">Pro</span>
          </div>
        </div>

        <nav className="flex flex-col gap-2 flex-1 overflow-y-auto pr-2 -mr-2">
          <NavItem to="/app/dashboard" icon={<LayoutDashboard size={18} />} label="Dashboard" />
          <NavItem to="/app/study-plan" icon={<Map size={18} />} label="Study Plan" />
          <NavItem to="/app/notes" icon={<FileText size={18} />} label="All Notes" />
          <NavItem to="/app/arenas" icon={<Swords size={18} />} label="Mock Arenas" />
          <NavItem to="/app/panic" icon={<AlertTriangle size={18} />} label="Panic Mode" danger />

          {/* Courses Section */}
          <div className="mt-6 mb-2 flex items-center justify-between px-4">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">Courses</span>
            <button 
              onClick={handleAddCourseClick}
              className="text-white/40 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-md"
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="flex flex-col gap-1">
            {courses.map(course => (
               <button 
                 key={course}
                 onClick={() => setSelectedCourse(course)}
                 className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-left group ${
                   selectedCourse === course 
                     ? "bg-[#8697F7]/10 text-[#8697F7] font-semibold" 
                     : "text-white/60 hover:bg-white/5 hover:text-white font-medium"
                 }`}
               >
                 <BookOpen size={16} className={selectedCourse === course ? "text-[#8697F7]" : "text-white/40 group-hover:text-white/60"} />
                 <span className="text-sm truncate flex-1">{course}</span>
                 {selectedCourse === course && <CheckCircle2 size={14} className="text-[#8697F7]" />}
               </button>
            ))}
          </div>
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5 relative" ref={profileMenuRef}>
          {profileOpen && (
            <div className="absolute bottom-full left-0 mb-4 w-full bg-[#0a0a0a] border border-white/10 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] overflow-hidden z-50 py-2">
              <button className="relative w-full text-left px-4 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white transition-colors group">
                <span className="group-hover:opacity-0 transition-opacity">Profile Settings</span>
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8697F7] text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">Coming Soon</span>
              </button>
              <button 
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/app/billing');
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white transition-colors"
              >
                Billing & Plan
              </button>
              <div className="h-px bg-white/10 w-full my-1"></div>
              <button 
                onClick={() => {
                  setProfileOpen(false);
                  setLogoutModalOpen(true);
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-white/5 transition-colors"
              >
                Log Out
              </button>
            </div>
          )}
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-3 w-full hover:bg-white/5 p-2 -mx-2 rounded-xl transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`} alt={username} className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate">{username}</span>
              <span className="text-xs text-white/40">Pro Plan</span>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content (Right) */}
      <main className="flex-1 flex flex-col relative h-screen overflow-hidden">
        {/* Top Bar */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-6 md:px-8 shrink-0 bg-[#050505]/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-4 w-full max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              <input
                type="text"
                placeholder="Search notes, topics, or plans..."
                className="w-full bg-white/5 border border-white/5 rounded-full pl-10 pr-4 py-2 text-sm outline-none focus:border-[#8697F7]/50 focus:ring-1 focus:ring-[#8697F7]/50 transition-all text-white placeholder:text-white/40"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    handleArchitectSubmit(e.currentTarget.value);
                    setIsArchitectOpen(true);
                    e.currentTarget.value = '';
                  }
                }}
              />
            </div>
          </div>
          <div className="flex items-center gap-3 md:gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#8697F7]/10 border border-[#8697F7]/20">
              <div className="w-2 h-2 rounded-full bg-[#8697F7] animate-pulse" />
              <span className="text-xs font-bold text-[#8697F7] tracking-wider uppercase">AI Live Syncing</span>
            </div>
            <button 
              onClick={() => setIsArchitectOpen(true)}
              className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Bot size={18} />
            </button>
            <button 
              onClick={() => setNotificationsOpen(true)}
              className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors relative"
            >
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#8697F7] rounded-full shadow-[0_0_5px_#8697F7]"></span>
            </button>
            {/* Mobile Profile Avatar */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10 md:hidden flex items-center justify-center overflow-hidden shrink-0 ml-2">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`} alt={username} className="w-full h-full object-cover" />
            </div>
          </div>
        </header>

        {/* Dynamic Content Area */}
        <Outlet context={{ isArchitectOpen, setIsArchitectOpen, handleArchitectSubmit }} />

      </main>

      {/* Notification Sidebar */}
      <AnimatePresence>
        {notificationsOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNotificationsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            {/* Sidebar */}
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-80 bg-[#0a0a0a]/95 backdrop-blur-xl border-l border-white/10 shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white">Notifications</h2>
                <button onClick={() => setNotificationsOpen(false)} className="text-white/60 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg">
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                  <Bell className="w-8 h-8 text-white/20" />
                </div>
                <p className="text-white/80 font-medium">No new notifications</p>
                <p className="text-sm text-white/40 mt-1">You're all caught up! Check back later.</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {logoutModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLogoutModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, x: "-50%", y: "-50%" }}
              animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
              exit={{ opacity: 0, scale: 0.95, x: "-50%", y: "-50%" }}
              className="fixed top-1/2 left-1/2 w-full max-w-sm bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 shadow-2xl z-[70]"
            >
              <h3 className="text-xl font-bold text-white mb-2">Log Out</h3>
              <p className="text-white/60 text-sm mb-6">Are you sure you want to log out of your account?</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setLogoutModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 text-white font-medium hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    setLogoutModalOpen(false);
                    navigate('/login');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-red-500/20 text-red-400 font-medium hover:bg-red-500/30 border border-red-500/20 transition-colors"
                >
                  Log Out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Add Course Modal */}
      <AnimatePresence>
        {addCourseModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAddCourseModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, x: "-50%", y: "-50%" }}
              animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
              exit={{ opacity: 0, scale: 0.95, x: "-50%", y: "-50%" }}
              className="fixed top-1/2 left-1/2 w-full max-w-sm bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 shadow-2xl z-[70]"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">Add New Course</h3>
                <button 
                  onClick={() => setAddCourseModalOpen(false)}
                  className="text-white/40 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAddCourseSubmit}>
                <div className="mb-6">
                  <label htmlFor="courseName" className="block text-sm font-medium text-white/60 mb-2">
                    Course Name
                  </label>
                  <input
                    id="courseName"
                    type="text"
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                    placeholder="e.g. Introduction to Physics"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 outline-none focus:border-[#8697F7]/50 focus:ring-1 focus:ring-[#8697F7]/50 transition-all"
                    autoFocus
                    required
                  />
                </div>
                <div className="flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setAddCourseModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl bg-white/5 text-white font-medium hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={!newCourseName.trim()}
                    className="flex-1 py-2.5 rounded-xl bg-[#8697F7] text-black font-bold hover:bg-[#8697F7]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Add Course
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Toast Error */}
      <AnimatePresence>
        {toastError && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 z-[100] backdrop-blur-md max-w-sm"
          >
            <AlertTriangle size={20} className="shrink-0" />
            <p className="text-sm font-medium">{toastError}</p>
            <button 
              onClick={() => setToastError(null)}
              className="text-red-400/60 hover:text-red-400 transition-colors ml-auto"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Insight Architect Drawer */}
      {createPortal(
        <AnimatePresence>
          {isArchitectOpen && (
            <motion.div
              key="architect-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsArchitectOpen(false)}
              className="fixed inset-0 bg-black/40 z-40"
            />
          )}
          {isArchitectOpen && (
            <motion.div
              key="architect-drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-screen w-[400px] bg-zinc-900/40 backdrop-blur-md border-l border-white/5 flex flex-col z-50 shadow-2xl"
            >
                  <div ref={chatScrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-8 pb-4 scroll-smooth">
                    {/* Header & Branding */}
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#8697F7]/10 flex items-center justify-center border border-[#8697F7]/20">
                          <Hexagon className="text-[#8697F7]" size={20} />
                        </div>
                        <div>
                          <h2 className="text-white font-bold text-lg leading-tight">Insight Architect</h2>
                          <p className="text-[#8697F7] text-[10px] font-bold tracking-wider uppercase">Processing Legal Analysis</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setIsArchitectOpen(false)}
                        className="text-white/40 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-md"
                      >
                        <X size={20} />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mb-8">
                      <Sparkles size={14} className="text-white/40" />
                      <span className="text-xs font-bold text-white/40 tracking-wider uppercase">Summary Engine</span>
                    </div>

                    {/* Knowledge Cards / Chat Messages */}
                    <div className="flex-1 flex flex-col gap-6">
                      {chatMessages.length === 0 ? (
                        <>
                          <div>
                            <h1 className="text-2xl font-semibold text-white mb-2">Welcome to {selectedCourse}</h1>
                            <p className="text-sm text-white/60 leading-relaxed">
                              I am your Insight Architect. Ask me anything about the {selectedCourse} curriculum, and I will provide answers based strictly on your uploaded syllabus and materials.
                            </p>
                          </div>

                          <div className="flex flex-col gap-4">
                            {/* Card 1 */}
                            <div className="bg-white/[0.03] border border-white/5 rounded-xl p-5">
                              <div className="flex items-center gap-3 mb-4">
                                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                                  <Sparkles size={16} className="text-white/80" />
                                </div>
                                <h3 className="font-semibold text-white">Curriculum Context</h3>
                              </div>
                              <p className="text-sm text-white/60">
                                {courseData[selectedCourse]?.isIngested 
                                  ? "Your syllabus has been ingested. I am ready to answer questions based on its content."
                                  : "Please upload a syllabus in the Study Plan section to activate my full capabilities."}
                              </p>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col gap-6">
                          {chatMessages.map((msg, idx) => (
                            <motion.div 
                              key={idx} 
                              initial={{ scale: 0.98, opacity: 0 }} 
                              animate={{ scale: 1, opacity: 1 }} 
                              transition={{ duration: 0.3 }}
                              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                            >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-white/10' : 'bg-[#8697F7]/20 text-[#8697F7]'}`}>
                                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                              </div>
                              <div className={`p-4 rounded-xl max-w-[85%] ${msg.role === 'user' ? 'bg-white/10 text-white' : 'bg-white/[0.03] border border-white/5 text-white/80'}`}>
                                <div className="text-sm leading-relaxed whitespace-pre-wrap">
                                  {msg.role === 'user' ? (
                                    msg.content
                                  ) : (
                                    <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-white/5 prose-pre:border prose-pre:border-white/10 vylu-content">
                                      <StreamingMarkdown content={msg.content} isStreaming={idx === chatMessages.length - 1 && isArchitectLoading} />
                                    </div>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          ))}
                          {isArchitectLoading && chatMessages[chatMessages.length - 1]?.role === 'user' && (
                            <div className="flex gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#8697F7]/20 text-[#8697F7] flex items-center justify-center shrink-0">
                                <Bot size={16} />
                              </div>
                              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 text-white/80 flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-white/40 animate-bounce" />
                                <div className="w-2 h-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-2 h-2 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '300ms' }} />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Scroll to bottom button */}
                  <AnimatePresence>
                    {showScrollButton && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        onClick={() => {
                          chatScrollRef.current?.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: 'smooth' });
                        }}
                        className="absolute bottom-32 right-8 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white z-50 transition-colors shadow-lg border border-white/5 backdrop-blur-md"
                      >
                        <ArrowDown size={20} />
                      </motion.button>
                    )}
                  </AnimatePresence>

                  {/* Integrated Input (Sticky Bottom) */}
                  <div className="shrink-0 p-8 pt-4 border-t border-white/5 bg-[#0B0B0C]">
                    <div className="rounded-full bg-white/[0.02] border border-white/5 p-2 flex items-center gap-3 mb-4 relative">
                      <div className="relative" ref={uploadMenuRef}>
                        <button 
                          onClick={() => setUploadMenuOpen(!uploadMenuOpen)}
                          className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center shrink-0 ml-1 hover:bg-white/10 transition-colors"
                        >
                          <Plus size={16} className="text-white/60" />
                        </button>
                        
                        <AnimatePresence>
                          {uploadMenuOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: 10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 10, scale: 0.95 }}
                              className="absolute bottom-full left-0 mb-2 w-48 bg-[#1A1A1A] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50"
                            >
                              <div className="p-1">
                                <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors text-left">
                                  <ImageIcon size={16} className="text-[#8697F7]" />
                                  Upload Image
                                </button>
                                <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors text-left">
                                  <File size={16} className="text-[#8697F7]" />
                                  Upload Document
                                </button>
                                <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors text-left">
                                  <Upload size={16} className="text-[#8697F7]" />
                                  Upload from Drive
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <input 
                        type="text" 
                        value={architectInput}
                        onChange={(e) => setArchitectInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleArchitectSubmit(architectInput);
                          }
                        }}
                        placeholder="Ask a follow-up question..." 
                        className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder:text-white/30"
                      />
                      <button 
                        onClick={() => handleArchitectSubmit(architectInput)}
                        disabled={isArchitectLoading || !architectInput.trim()}
                        className="w-8 h-8 rounded-full bg-[#8697F7] flex items-center justify-center shrink-0 hover:bg-[#8697F7]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ArrowUp size={16} className="text-black" />
                      </button>
                    </div>
                    <div className="flex items-center justify-center gap-6">
                      <button className="text-[10px] font-bold text-white/40 hover:text-white/80 tracking-wider uppercase transition-colors">
                        Cite Sources
                      </button>
                      <button className="text-[10px] font-bold text-white/40 hover:text-white/80 tracking-wider uppercase transition-colors">
                        Share Insight
                      </button>
                    </div>
                  </div>
                </motion.div>
            )}
          </AnimatePresence>,
        document.body
      )}
    </div>
  );
}

// Helper Component for Sidebar Nav Items
function NavItem({ icon, label, to, danger }: { icon: React.ReactNode, label: string, to: string, danger?: boolean }) {
  return (
    <NavLink 
      to={to}
      className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
        isActive 
          ? (danger ? "bg-red-500/10 text-red-400 font-semibold" : "bg-[#8697F7]/10 text-[#8697F7] font-semibold")
          : (danger ? "text-red-400/60 hover:bg-red-500/10 hover:text-red-400 font-medium" : "text-white/60 hover:bg-white/5 hover:text-white font-medium")
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
    </NavLink>
  );
}
