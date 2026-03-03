import { Injectable } from '@nestjs/common';
import { DataStoreService } from '../database/data-store.service';

@Injectable()
export class RoadmapService {
  constructor(private readonly dataStore: DataStoreService) {}

  getRoadmap(userId: string) {
    const completedLessonIds = new Set(
      this.dataStore.lessonAttempts
        .filter(
          (attempt) =>
            attempt.userId === userId && attempt.status === 'completed',
        )
        .map((attempt) => attempt.lessonId),
    );

    const courses = this.dataStore.courses.map((course) => {
      const lessons = this.dataStore.lessons
        .filter((lesson) => lesson.courseId === course.id)
        .sort((a, b) => a.order - b.order)
        .map((lesson, index, all) => {
          const completed = completedLessonIds.has(lesson.id);
          const prevLesson = all[index - 1];
          const unlocked =
            completed || !prevLesson || completedLessonIds.has(prevLesson.id);

          return {
            lessonId: lesson.id,
            title: lesson.title,
            targetPattern: lesson.targetPattern,
            durationMinutes: lesson.durationMinutes,
            unlockStatus: completed
              ? 'completed'
              : unlocked
                ? 'unlocked'
                : 'locked',
          };
        });

      return {
        courseId: course.id,
        title: course.title,
        description: course.description,
        level: course.level,
        weeks: course.weeks,
        lessons,
      };
    });

    const currentLesson = courses
      .flatMap((course) => course.lessons)
      .find((lesson) => lesson.unlockStatus === 'unlocked');

    return {
      courses,
      currentLessonId: currentLesson?.lessonId ?? null,
    };
  }
}
