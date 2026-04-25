import React, { createContext, useContext, useState, ReactNode } from 'react';
import Groq from "groq-sdk";

export interface Note {
  id: string;
  title: string;
  category: string;
  lastModified: string;
  masteryScore: number;
  content: string;
  aiSnippet: string;
  relatedConcepts: string[];
  coreThesis?: string;
  mechanics?: string;
  keyVariables?: string[];
  coreSummaries?: string[];
  historicalContext?: string;
  dataAnalysis?: string;
  workedExample?: {
    problem: string;
    solution: string;
  };
  formulaRelationships?: string[];
  course?: string; // keeping for backward compatibility
  snippet?: string; // keeping for backward compatibility
  tags?: string[]; // keeping for backward compatibility
}

export interface CourseData {
  isIngested: boolean;
  syllabusText: string;
  roadmap: any;
  topics: string[];
  masteryAlert: {
    topic: string;
    recallRate: number;
    description: string;
  } | null;
  notes: Note[];
  missingContext: string[];
}

interface CourseContextType {
  courses: string[];
  selectedCourse: string;
  courseData: Record<string, CourseData>;
  addCourse: (name: string) => void;
  setSelectedCourse: (name: string) => void;
  ingestSyllabus: (courseName: string, text: string) => Promise<void>;
  addNote: (courseName: string, note: Note) => void;
  activeSubtopicContext: string | null;
  setActiveSubtopicContext: (context: string | null) => void;
}

const CourseContext = createContext<CourseContextType | undefined>(undefined);

const defaultCourseData: CourseData = {
  isIngested: false,
  syllabusText: "",
  roadmap: null,
  topics: [],
  masteryAlert: null,
  notes: [],
  missingContext: []
};

export function CourseProvider({ children }: { children: ReactNode }) {
  const [courses, setCourses] = useState<string[]>(["FIN 101: Corporate Finance"]);
  const [selectedCourse, setSelectedCourse] = useState<string>("FIN 101: Corporate Finance");
  const [activeSubtopicContext, setActiveSubtopicContext] = useState<string | null>(null);
  const [courseData, setCourseData] = useState<Record<string, CourseData>>({
    "FIN 101: Corporate Finance": { 
      ...defaultCourseData,
      notes: []
    }
  });

  const addCourse = (name: string) => {
    if (!courses.includes(name)) {
      setCourses(prev => [...prev, name]);
      setCourseData(prev => ({ ...prev, [name]: { ...defaultCourseData } }));
      setSelectedCourse(name);
    }
  };

  const ingestSyllabus = async (courseName: string, text: string) => {
    try {
      let cleanedText = "";
      if (text.startsWith("JSON_PAYLOAD_FROM_BACKEND::: ")) {
         cleanedText = text.replace("JSON_PAYLOAD_FROM_BACKEND::: ", "").trim();
      } else {
        const groqApiKey = import.meta.env.VITE_GROQ_API_KEY || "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";
        if (!groqApiKey) {
          throw new Error("GROQ_API_KEY_MISSING");
        }
        const groq = new Groq({ apiKey: groqApiKey, dangerouslyAllowBrowser: true });

        const prompt = `
          Task: Deconstruct the uploaded document into high-density Atomic Learning Blocks for the VYLU Intellectual Vault.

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
            "course_name": "${courseName}",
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
          }

          Document Text:
          ${text.substring(0, 15000)}
        `;

        const response = await groq.chat.completions.create({
          messages: [
            {
              role: "system",
              content: "You are a Senior Academic Auditor and LaTeX Specialist. Your goal is to extract technical mechanics into the VYLU Vault using strict extraction and high-fidelity LaTeX. You must output ONLY valid JSON.",
            },
            {
              role: "user",
              content: prompt,
            }
          ],
          model: "llama-3.3-70b-versatile",
          temperature: 0.1,
          response_format: { type: "json_object" },
        });

        const responseText = response.choices[0]?.message?.content || "{}";
        cleanedText = responseText.trim();
      }
      
      // Robust JSON extraction: find the first '{' and the last '}'
      const firstBrace = cleanedText.indexOf('{');
      const lastBrace = cleanedText.lastIndexOf('}');
      
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        cleanedText = cleanedText.substring(firstBrace, lastBrace + 1);
      } else {
        // Fallback to basic cleanup if braces aren't found as expected
        cleanedText = cleanedText.replace(/```json/g, '').replace(/```/g, '').trim();
      }
      
      const parsedData = JSON.parse(cleanedText);

      const generatedNotes = (parsedData.notes || []).map((note: any, index: number) => ({
        id: `note-${Date.now()}-${index}`,
        title: note.title || "Untitled Note",
        category: parsedData.course_name || courseName,
        lastModified: new Date().toISOString().split('T')[0],
        masteryScore: note.mastery || 0,
        content: note.snippet || "",
        aiSnippet: note.snippet || "",
        relatedConcepts: [],
        coreThesis: note.core_thesis,
        mechanics: note.the_mechanics,
        coreSummaries: [],
        keyVariables: note.key_variables || [],
        historicalContext: "",
        dataAnalysis: note.data_analysis || "",
        workedExample: note.worked_example,
        course: courseName
      }));

      setCourseData(prev => ({
        ...prev,
        [courseName]: {
          ...prev[courseName],
          isIngested: true,
          syllabusText: text,
          topics: Array.from(new Set([...(prev[courseName].topics || []), ...generatedNotes.map((n: any) => n.title)])),
          notes: [...prev[courseName].notes, ...generatedNotes]
        }
      }));
    } catch (error: any) {
      console.error("Failed to ingest syllabus:", error);
      if (error.message === "GROQ_API_KEY_MISSING" || (error.error && error.error.code === 'invalid_api_key')) {
        alert("Action Required: Please set your Groq API Key in the AI Studio Secrets panel.\n\nKey name: VITE_GROQ_API_KEY");
      } else {
        alert("Failed to process syllabus. Please ensure your API key is valid and try again.");
      }
    }
  };

  const addNote = (courseName: string, note: Note) => {
    setCourseData(prev => ({
      ...prev,
      [courseName]: {
        ...prev[courseName],
        notes: [...prev[courseName].notes, note]
      }
    }));
  };

  return (
    <CourseContext.Provider value={{ courses, selectedCourse, courseData, addCourse, setSelectedCourse, ingestSyllabus, addNote, activeSubtopicContext, setActiveSubtopicContext }}>
      {children}
    </CourseContext.Provider>
  );
}

export function useCourse() {
  const context = useContext(CourseContext);
  if (context === undefined) {
    throw new Error('useCourse must be used within a CourseProvider');
  }
  return context;
}
