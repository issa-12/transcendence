import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Friendship } from './friendship.entity';
import { User } from '../users/user.entity';

@Injectable()
export class FriendshipsService {
  constructor(
    @InjectRepository(Friendship)
    private friendshipsRepository: Repository<Friendship>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  /**
   * Follow a user
   */
  async followUser(followerId: string, followingId: string): Promise<boolean> {
    if (followerId === followingId) {
      return false; // Can't follow yourself
    }

    // Check if already following
    const existing = await this.friendshipsRepository.findOne({
      where: { followerId, followingId },
    });
    if (existing) return false;

    const friendship = this.friendshipsRepository.create({
      followerId,
      followingId,
    });
    await this.friendshipsRepository.save(friendship);
    return true;
  }

  /**
   * Unfollow a user
   */
  async unfollowUser(
    followerId: string,
    followingId: string,
  ): Promise<boolean> {
    const result = await this.friendshipsRepository.delete({
      followerId,
      followingId,
    });
    return result.affected ? result.affected > 0 : false;
  }

  /**
   * Check if user A is following user B
   */
  async isFollowing(
    followerId: string,
    followingId: string,
  ): Promise<boolean> {
    const friendship = await this.friendshipsRepository.findOne({
      where: { followerId, followingId },
    });
    return !!friendship;
  }

  /**
   * Get list of users that the given user is following
   */
  async getFollowing(userId: string): Promise<User[]> {
    const friendships = await this.friendshipsRepository.find({
      where: { followerId: userId },
      relations: ['following'],
    });
    return friendships.map((f) => f.following);
  }

  /**
   * Get list of users following the given user (followers)
   */
  async getFollowers(userId: string): Promise<User[]> {
    const friendships = await this.friendshipsRepository.find({
      where: { followingId: userId },
      relations: ['follower'],
    });
    return friendships.map((f) => f.follower);
  }

  /**
   * Get follower and following counts
   */
  async getCounts(userId: string): Promise<{
    followersCount: number;
    followingCount: number;
  }> {
    const [followersCount, followingCount] = await Promise.all([
      this.friendshipsRepository.count({ where: { followingId: userId } }),
      this.friendshipsRepository.count({ where: { followerId: userId } }),
    ]);
    return { followersCount, followingCount };
  }

  /**
   * Get friend suggestions (users not followed yet, sorted by popularity)
   */
  async getSuggestions(userId: string, limit: number = 10): Promise<User[]> {
    // Get IDs of users already following
    const following = await this.friendshipsRepository.find({
      where: { followerId: userId },
      select: ['followingId'],
    });
    const followingIds = following.map((f) => f.followingId);
    followingIds.push(userId); // Exclude self

    // Get users with most followers (excluding already followed)
    const suggestions = await this.usersRepository
      .createQueryBuilder('user')
      .leftJoin('friendships', 'f', 'f.following_id = user.user_id')
      .where('user.user_id NOT IN (:...ids)', { ids: followingIds })
      .groupBy('user.user_id')
      .orderBy('COUNT(f.friendship_id)', 'DESC')
      .limit(limit)
      .getMany();

    return suggestions;
  }

  /**
   * Get mutual friends (users you both follow)
   */
  async getMutualFollowing(
    userId: string,
    otherUserId: string,
  ): Promise<User[]> {
    const [userFollowing, otherFollowing] = await Promise.all([
      this.getFollowing(userId),
      this.getFollowing(otherUserId),
    ]);

    const userFollowingIds = userFollowing.map((u) => u.userId);
    return otherFollowing.filter((u) => userFollowingIds.includes(u.userId));
  }
}
