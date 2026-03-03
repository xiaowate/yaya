import {
  DialogueMessageResponse,
  DialogueSessionResponse,
  LessonResponse,
  LoginResponse,
  RoadmapResponse,
  SpeechEvaluateResponse,
} from '../types/api';
import {apiRequest} from './client';

export const mobileLogin = (code: string) =>
  apiRequest<LoginResponse>('/auth/wechat/mobile-login', {
    method: 'POST',
    body: {code},
  });

export const getRoadmap = (accessToken: string) =>
  apiRequest<RoadmapResponse>('/roadmap', {
    accessToken,
  });

export const getLesson = (accessToken: string, lessonId: string) =>
  apiRequest<LessonResponse>(`/lessons/${lessonId}`, {
    accessToken,
  });

export const startLesson = (accessToken: string, lessonId: string) =>
  apiRequest<{attemptId: string; status: string}>(
    `/lessons/${lessonId}/start`,
    {
      method: 'POST',
      accessToken,
    },
  );

export const completeLesson = (
  accessToken: string,
  lessonId: string,
  score: number,
) =>
  apiRequest(`/lessons/${lessonId}/complete`, {
    method: 'POST',
    accessToken,
    body: {
      durationSeconds: 600,
      score,
    },
  });

export const createSpeechUploadUrl = (accessToken: string, fileName: string) =>
  apiRequest<{fileUrl: string}>('/speech/upload-url', {
    method: 'POST',
    accessToken,
    body: {fileName},
  });

export const evaluateSpeech = (
  accessToken: string,
  params: {
    lessonId: string;
    sentenceId: string;
    audioUrl: string;
  },
) =>
  apiRequest<SpeechEvaluateResponse>('/speech/evaluate', {
    method: 'POST',
    accessToken,
    body: params,
  });

export const createDialogueSession = (accessToken: string, lessonId: string) =>
  apiRequest<DialogueSessionResponse>('/dialogue/sessions', {
    method: 'POST',
    accessToken,
    body: {lessonId},
  });

export const sendDialogueMessage = (
  accessToken: string,
  sessionId: string,
  content: string,
) =>
  apiRequest<DialogueMessageResponse>(
    `/dialogue/sessions/${sessionId}/messages`,
    {
      method: 'POST',
      accessToken,
      body: {content},
    },
  );

export const getDashboard = (accessToken: string) =>
  apiRequest<{
    completedLessons: number;
    totalLessons: number;
    completionRate: number;
    averageScore: number;
    streak: {
      currentDays: number;
    };
  }>('/progress/dashboard', {
    accessToken,
  });

export const checkinReview = (accessToken: string) =>
  apiRequest<{streak: {currentDays: number}}>('/review/checkin', {
    method: 'POST',
    accessToken,
    body: {},
  });
