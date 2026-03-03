import {create} from 'zustand';

type LearningState = {
  selectedLessonId: string | null;
  dialogueSessionId: string | null;
  lastSpeechScore: number | null;
  setSelectedLessonId: (lessonId: string | null) => void;
  setDialogueSessionId: (sessionId: string | null) => void;
  setLastSpeechScore: (score: number | null) => void;
  reset: () => void;
};

export const useLearningStore = create<LearningState>(set => ({
  selectedLessonId: null,
  dialogueSessionId: null,
  lastSpeechScore: null,
  setSelectedLessonId: lessonId => set({selectedLessonId: lessonId}),
  setDialogueSessionId: sessionId => set({dialogueSessionId: sessionId}),
  setLastSpeechScore: score => set({lastSpeechScore: score}),
  reset: () =>
    set({
      selectedLessonId: null,
      dialogueSessionId: null,
      lastSpeechScore: null,
    }),
}));
