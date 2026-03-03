import { Injectable } from '@nestjs/common';
import { DataStoreService } from '../database/data-store.service';

@Injectable()
export class ProgressService {
  constructor(private readonly dataStore: DataStoreService) {}

  getDashboard(userId: string) {
    const attempts = this.dataStore.lessonAttempts.filter(
      (attempt) => attempt.userId === userId,
    );
    const completedAttempts = attempts.filter(
      (attempt) => attempt.status === 'completed',
    );

    const uniqueCompletedLessons = new Set(
      completedAttempts.map((attempt) => attempt.lessonId),
    );

    const averageScore =
      completedAttempts.length > 0
        ? Math.round(
            completedAttempts.reduce(
              (sum, item) => sum + (item.score ?? 0),
              0,
            ) / completedAttempts.length,
          )
        : 0;

    const speechAttempts = this.dataStore.speechAttempts.filter(
      (attempt) => attempt.userId === userId,
    );

    const weakPointCounter = new Map<string, number>();
    speechAttempts.forEach((attempt) => {
      attempt.errors.forEach((error) => {
        weakPointCounter.set(error, (weakPointCounter.get(error) ?? 0) + 1);
      });
    });

    const weakPoints = [...weakPointCounter.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([label, count]) => ({ label, count }));

    const streak = this.dataStore.ensureStreak(userId);

    return {
      completedLessons: uniqueCompletedLessons.size,
      totalLessons: this.dataStore.lessons.length,
      completionRate: Math.round(
        (uniqueCompletedLessons.size / this.dataStore.lessons.length) * 100,
      ),
      averageScore,
      streak: {
        currentDays: streak.currentDays,
        longestDays: streak.longestDays,
        lastCheckinDate: streak.lastCheckinDate,
      },
      weakPoints,
    };
  }
}
