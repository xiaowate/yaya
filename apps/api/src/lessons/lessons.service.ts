import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataStoreService } from '../database/data-store.service';
import { CompleteLessonDto } from './dto/complete-lesson.dto';

@Injectable()
export class LessonsService {
  constructor(private readonly dataStore: DataStoreService) {}

  getLesson(lessonId: string) {
    const lesson = this.dataStore.lessons.find((item) => item.id === lessonId);
    if (!lesson) {
      throw new NotFoundException('课时不存在');
    }

    const sentences = this.dataStore.lessonSentences.filter(
      (sentence) => sentence.lessonId === lessonId,
    );

    return {
      ...lesson,
      sentences,
    };
  }

  startLesson(userId: string, lessonId: string) {
    const lesson = this.dataStore.lessons.find((item) => item.id === lessonId);
    if (!lesson) {
      throw new NotFoundException('课时不存在');
    }

    const attempt = {
      id: randomUUID(),
      userId,
      lessonId,
      status: 'started' as const,
      score: null,
      durationSeconds: null,
      startedAt: new Date().toISOString(),
      completedAt: null,
    };

    this.dataStore.lessonAttempts.push(attempt);

    return {
      attemptId: attempt.id,
      lessonId,
      status: attempt.status,
      startedAt: attempt.startedAt,
    };
  }

  completeLesson(userId: string, lessonId: string, dto: CompleteLessonDto) {
    const lesson = this.dataStore.lessons.find((item) => item.id === lessonId);
    if (!lesson) {
      throw new NotFoundException('课时不存在');
    }

    const now = new Date().toISOString();
    const existing = [...this.dataStore.lessonAttempts]
      .reverse()
      .find(
        (attempt) =>
          attempt.userId === userId &&
          attempt.lessonId === lessonId &&
          attempt.status === 'started',
      );

    const attempt = existing ?? {
      id: randomUUID(),
      userId,
      lessonId,
      status: 'started' as const,
      score: null,
      durationSeconds: null,
      startedAt: now,
      completedAt: null,
    };

    attempt.status = 'completed';
    attempt.score = dto.score;
    attempt.durationSeconds = dto.durationSeconds;
    attempt.completedAt = now;

    if (!existing) {
      this.dataStore.lessonAttempts.push(attempt);
    }

    return {
      attemptId: attempt.id,
      lessonId,
      status: attempt.status,
      score: attempt.score,
      durationSeconds: attempt.durationSeconds,
      completedAt: attempt.completedAt,
      speechAttemptIds: dto.speechAttemptIds ?? [],
    };
  }
}
