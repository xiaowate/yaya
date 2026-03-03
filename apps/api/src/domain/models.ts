export type UserStatus = 'active' | 'inactive';
export type LessonAttemptStatus = 'started' | 'completed';
export type DialogueRole = 'user' | 'assistant';
export type LessonUnlockStatus = 'locked' | 'unlocked' | 'completed';

export interface User {
  id: string;
  nickname: string;
  avatarUrl: string | null;
  registerSource: 'wechat';
  status: UserStatus;
  createdAt: string;
}

export interface UserAuthIdentity {
  id: string;
  userId: string;
  provider: 'wechat';
  openId: string;
  unionId: string | null;
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  learningGoal: string;
  dailyGoalMinutes: number;
  level: 'zero_basic';
  updatedAt: string;
}

export interface Course {
  id: string;
  title: string;
  level: string;
  description: string;
  weeks: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  order: number;
  title: string;
  targetPattern: string;
  difficulty: number;
  version: string;
  durationMinutes: number;
}

export interface LessonSentence {
  id: string;
  lessonId: string;
  text: string;
  translation: string;
  ipa: string;
  audioUrl: string;
  difficulty: number;
}

export interface LessonAttempt {
  id: string;
  userId: string;
  lessonId: string;
  status: LessonAttemptStatus;
  score: number | null;
  durationSeconds: number | null;
  startedAt: string;
  completedAt: string | null;
}

export interface SpeechScore {
  overall: number;
  fluency: number;
  pronunciation: number;
  completeness: number;
}

export interface SpeechAttempt {
  id: string;
  userId: string;
  lessonId: string;
  sentenceId: string;
  audioUrl: string;
  score: SpeechScore;
  errors: string[];
  createdAt: string;
}

export interface DialogueSession {
  id: string;
  userId: string;
  lessonId: string;
  scenario: string;
  status: 'active' | 'closed';
  cumulativeScore: number;
  createdAt: string;
}

export interface DialogueMessage {
  id: string;
  sessionId: string;
  role: DialogueRole;
  content: string;
  correction: string | null;
  createdAt: string;
}

export interface ReviewTask {
  id: string;
  userId: string;
  taskDate: string;
  status: 'completed';
  createdAt: string;
}

export interface LearningStreak {
  userId: string;
  currentDays: number;
  longestDays: number;
  lastCheckinDate: string | null;
}
