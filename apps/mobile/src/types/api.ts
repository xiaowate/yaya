export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  userProfile: {
    userId: string;
    nickname: string;
    avatarUrl: string | null;
    learningGoal: string;
    dailyGoalMinutes: number;
    level: string;
  };
}

export interface RoadmapLesson {
  lessonId: string;
  title: string;
  targetPattern: string;
  durationMinutes: number;
  unlockStatus: 'locked' | 'unlocked' | 'completed';
}

export interface RoadmapResponse {
  courses: Array<{
    courseId: string;
    title: string;
    description: string;
    level: string;
    weeks: number;
    lessons: RoadmapLesson[];
  }>;
  currentLessonId: string | null;
}

export interface LessonResponse {
  id: string;
  title: string;
  targetPattern: string;
  durationMinutes: number;
  sentences: Array<{
    id: string;
    text: string;
    translation: string;
    ipa: string;
    audioUrl: string;
    difficulty: number;
  }>;
}

export interface SpeechEvaluateResponse {
  attemptId: string;
  sentence: string;
  score: {
    overall: number;
    fluency: number;
    pronunciation: number;
    completeness: number;
  };
  errors: string[];
  suggestion: string;
}

export interface DialogueSessionResponse {
  sessionId: string;
  lessonId: string;
  scenario: string;
  status: 'active' | 'closed';
}

export interface DialogueMessageResponse {
  sessionId: string;
  cumulativeScore: number;
  assistantMessage: {
    content: string;
    correction: string;
  };
}
