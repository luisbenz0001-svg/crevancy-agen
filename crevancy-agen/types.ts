
export interface Persona {
  id: string;
  name: string;
  role: string;
  company: string;
  industry: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  iconId: string;
  description: string;
  systemInstruction: string;
  voiceName: string;
  isCustom?: boolean;
  // Detailed Personality Settings
  tone?: string;
  mindset?: string;
  vibe?: string;
  resistanceLevel?: 'Low' | 'Medium' | 'High';
  // Granular Controls
  humorLevel?: 'Dry' | 'Professional' | 'Witty';
  verbosity?: 'Concise' | 'Balanced' | 'Elaborate';
  negotiationStyle?: 'Hardball' | 'Win-Win' | 'Passive' | 'Analytical';
}

export enum CallState {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  ACTIVE = 'ACTIVE',
  ENDED = 'ENDED',
  PROCESSING_SUMMARY = 'PROCESSING_SUMMARY',
  VIEWING_SUMMARY = 'VIEWING_SUMMARY'
}

export type AppView = 'DASHBOARD' | 'AGENTS' | 'HISTORY' | 'ANALYTICS' | 'SETTINGS' | 'ASSISTANT';

export interface TranscriptItem {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface CallSummaryData {
  score: number;
  strengths: string[];
  weaknesses: string[];
  keyTakeaways: string;
  coachingTip: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  personaId: string;
  personaName: string;
  iconId: string;
  transcript: TranscriptItem[];
  summary: CallSummaryData;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
}