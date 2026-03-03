import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  Course,
  DialogueMessage,
  DialogueSession,
  LearningStreak,
  Lesson,
  LessonAttempt,
  LessonSentence,
  ReviewTask,
  SpeechAttempt,
  User,
  UserAuthIdentity,
  UserProfile,
} from '../domain/models';

@Injectable()
export class DataStoreService {
  readonly users = new Map<string, User>();
  readonly userProfiles = new Map<string, UserProfile>();
  readonly userAuthIdentities = new Map<string, UserAuthIdentity>();
  readonly refreshTokens = new Map<string, string>();
  readonly courses: Course[] = [];
  readonly lessons: Lesson[] = [];
  readonly lessonSentences: LessonSentence[] = [];
  readonly lessonAttempts: LessonAttempt[] = [];
  readonly speechAttempts: SpeechAttempt[] = [];
  readonly dialogueSessions: DialogueSession[] = [];
  readonly dialogueMessages: DialogueMessage[] = [];
  readonly reviewTasks: ReviewTask[] = [];
  readonly streaks = new Map<string, LearningStreak>();

  constructor() {
    this.seedCourseContent();
  }

  getOrCreateUserByWechatIdentity(identityPayload: {
    openId: string;
    unionId: string | null;
    nickname?: string;
    avatarUrl?: string | null;
  }) {
    const openId = identityPayload.openId;
    const existingIdentity = this.userAuthIdentities.get(openId);

    if (existingIdentity) {
      const user = this.users.get(existingIdentity.userId);
      if (!user) {
        throw new Error('Identity points to missing user');
      }
      return user;
    }

    const now = new Date().toISOString();
    const user: User = {
      id: randomUUID(),
      nickname: identityPayload.nickname ?? '英语新手',
      avatarUrl: identityPayload.avatarUrl ?? null,
      registerSource: 'wechat',
      status: 'active',
      createdAt: now,
    };

    const authIdentity: UserAuthIdentity = {
      id: randomUUID(),
      userId: user.id,
      provider: 'wechat',
      openId,
      unionId: identityPayload.unionId,
      createdAt: now,
    };

    const profile: UserProfile = {
      userId: user.id,
      learningGoal: '开口说基础句',
      dailyGoalMinutes: 15,
      level: 'zero_basic',
      updatedAt: now,
    };

    this.users.set(user.id, user);
    this.userAuthIdentities.set(openId, authIdentity);
    this.userProfiles.set(user.id, profile);
    this.ensureStreak(user.id);

    return user;
  }

  ensureStreak(userId: string) {
    const existing = this.streaks.get(userId);
    if (existing) {
      return existing;
    }

    const streak: LearningStreak = {
      userId,
      currentDays: 0,
      longestDays: 0,
      lastCheckinDate: null,
    };
    this.streaks.set(userId, streak);
    return streak;
  }

  private seedCourseContent() {
    const courseId = 'course_zero_basic';

    this.courses.push({
      id: courseId,
      title: '英语开口 0-1 入门',
      level: 'A0',
      description: '聚焦生活高频句型，先敢开口再逐步纠错。',
      weeks: 8,
    });

    const lessonSeed: Array<Omit<Lesson, 'courseId'>> = [
      {
        id: 'lesson_001',
        order: 1,
        title: '打招呼与自我介绍',
        targetPattern: 'Hi, I am ...',
        difficulty: 1,
        version: 'v1',
        durationMinutes: 10,
      },
      {
        id: 'lesson_002',
        order: 2,
        title: '问路与方向',
        targetPattern: 'How can I get to ...?',
        difficulty: 1,
        version: 'v1',
        durationMinutes: 10,
      },
      {
        id: 'lesson_003',
        order: 3,
        title: '咖啡店点单',
        targetPattern: 'Can I have ...?',
        difficulty: 2,
        version: 'v1',
        durationMinutes: 11,
      },
      {
        id: 'lesson_004',
        order: 4,
        title: '时间与约会',
        targetPattern: 'Are you free at ...?',
        difficulty: 2,
        version: 'v1',
        durationMinutes: 11,
      },
      {
        id: 'lesson_005',
        order: 5,
        title: '表达需求与帮助',
        targetPattern: 'Could you help me with ...?',
        difficulty: 3,
        version: 'v1',
        durationMinutes: 12,
      },
    ];

    lessonSeed.forEach((item) => {
      this.lessons.push({
        ...item,
        courseId,
      });
    });

    this.lessonSentences.push(
      {
        id: 'sentence_001',
        lessonId: 'lesson_001',
        text: 'Hi, I am Lily. Nice to meet you.',
        translation: '你好，我是 Lily，很高兴认识你。',
        ipa: '/haɪ aɪ æm ˈlɪli naɪs tə miːt juː/',
        audioUrl: 'https://cdn.example.com/audio/sentence_001.mp3',
        difficulty: 1,
      },
      {
        id: 'sentence_002',
        lessonId: 'lesson_002',
        text: 'How can I get to the subway station?',
        translation: '去地铁站怎么走？',
        ipa: '/haʊ kæn aɪ ɡet tə ðə ˈsʌbweɪ ˈsteɪʃən/',
        audioUrl: 'https://cdn.example.com/audio/sentence_002.mp3',
        difficulty: 1,
      },
      {
        id: 'sentence_003',
        lessonId: 'lesson_003',
        text: 'Can I have a latte, please?',
        translation: '请给我一杯拿铁。',
        ipa: '/kæn aɪ hæv ə ˈlɑːteɪ pliːz/',
        audioUrl: 'https://cdn.example.com/audio/sentence_003.mp3',
        difficulty: 2,
      },
      {
        id: 'sentence_004',
        lessonId: 'lesson_004',
        text: 'Are you free at seven tonight?',
        translation: '你今晚七点有空吗？',
        ipa: '/ɑːr juː friː æt ˈsevən təˈnaɪt/',
        audioUrl: 'https://cdn.example.com/audio/sentence_004.mp3',
        difficulty: 2,
      },
      {
        id: 'sentence_005',
        lessonId: 'lesson_005',
        text: 'Could you help me with this form?',
        translation: '你可以帮我填这个表吗？',
        ipa: '/kʊd juː help miː wɪð ðɪs fɔːrm/',
        audioUrl: 'https://cdn.example.com/audio/sentence_005.mp3',
        difficulty: 3,
      },
    );
  }
}
