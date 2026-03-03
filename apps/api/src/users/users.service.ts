import { Injectable, NotFoundException } from '@nestjs/common';
import { DataStoreService } from '../database/data-store.service';
import { UpdateMeDto } from './dto/update-me.dto';

@Injectable()
export class UsersService {
  constructor(private readonly dataStore: DataStoreService) {}

  getMe(userId: string) {
    const user = this.dataStore.users.get(userId);
    const profile = this.dataStore.userProfiles.get(userId);

    if (!user || !profile) {
      throw new NotFoundException('用户不存在');
    }

    return {
      userId: user.id,
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      registerSource: user.registerSource,
      status: user.status,
      learningGoal: profile.learningGoal,
      dailyGoalMinutes: profile.dailyGoalMinutes,
      level: profile.level,
      createdAt: user.createdAt,
      updatedAt: profile.updatedAt,
    };
  }

  updateMe(userId: string, dto: UpdateMeDto) {
    const profile = this.dataStore.userProfiles.get(userId);
    if (!profile) {
      throw new NotFoundException('用户资料不存在');
    }

    const nextProfile = {
      ...profile,
      learningGoal: dto.learningGoal ?? profile.learningGoal,
      dailyGoalMinutes: dto.dailyGoalMinutes ?? profile.dailyGoalMinutes,
      updatedAt: new Date().toISOString(),
    };

    this.dataStore.userProfiles.set(userId, nextProfile);
    return nextProfile;
  }
}
