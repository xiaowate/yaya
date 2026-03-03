import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DataStoreService } from '../database/data-store.service';
import { CheckinReviewDto } from './dto/checkin-review.dto';

@Injectable()
export class ReviewService {
  constructor(private readonly dataStore: DataStoreService) {}

  checkin(userId: string, dto: CheckinReviewDto) {
    const taskDate = dto.taskDate?.slice(0, 10) ?? this.getTodayDate();
    const existingTask = this.dataStore.reviewTasks.find(
      (task) => task.userId === userId && task.taskDate === taskDate,
    );

    if (existingTask) {
      const streak = this.dataStore.ensureStreak(userId);
      return {
        taskId: existingTask.id,
        taskDate,
        status: existingTask.status,
        streak,
      };
    }

    const task = {
      id: randomUUID(),
      userId,
      taskDate,
      status: 'completed' as const,
      createdAt: new Date().toISOString(),
    };

    this.dataStore.reviewTasks.push(task);

    const streak = this.dataStore.ensureStreak(userId);
    const yesterday = this.getRelativeDate(taskDate, -1);

    if (streak.lastCheckinDate === taskDate) {
      // do nothing
    } else if (streak.lastCheckinDate === yesterday) {
      streak.currentDays += 1;
    } else {
      streak.currentDays = 1;
    }

    streak.lastCheckinDate = taskDate;
    streak.longestDays = Math.max(streak.longestDays, streak.currentDays);

    return {
      taskId: task.id,
      taskDate,
      status: task.status,
      streak,
    };
  }

  private getTodayDate() {
    return new Date().toISOString().slice(0, 10);
  }

  private getRelativeDate(baseDate: string, offsetDays: number) {
    const date = new Date(`${baseDate}T00:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() + offsetDays);
    return date.toISOString().slice(0, 10);
  }
}
