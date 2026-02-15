import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  HttpStatus,
  HttpException,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';
import { FriendshipsService } from './friendships.service';

@Controller('friendships')
export class FriendshipsController {
  constructor(private readonly friendshipsService: FriendshipsService) {}

  /**
   * Follow a user
   */
  @Post(':userId/follow')
  @UseGuards(JwtAuthGuard)
  async followUser(
    @CurrentUser() currentUser: User,
    @Param('userId') userId: string,
  ) {
    const success = await this.friendshipsService.followUser(
      currentUser.userId,
      userId,
    );
    if (!success) {
      throw new HttpException(
        'Already following or invalid user',
        HttpStatus.CONFLICT,
      );
    }
    return { message: 'User followed successfully' };
  }

  /**
   * Unfollow a user
   */
  @Delete(':userId/unfollow')
  @UseGuards(JwtAuthGuard)
  async unfollowUser(
    @CurrentUser() currentUser: User,
    @Param('userId') userId: string,
  ) {
    const success = await this.friendshipsService.unfollowUser(
      currentUser.userId,
      userId,
    );
    if (!success) {
      throw new HttpException('Not following this user', HttpStatus.NOT_FOUND);
    }
    return { message: 'User unfollowed successfully' };
  }

  /**
   * Check if following a user
   */
  @Get(':userId/following')
  @UseGuards(JwtAuthGuard)
  async isFollowing(
    @CurrentUser() currentUser: User,
    @Param('userId') userId: string,
  ) {
    const isFollowing = await this.friendshipsService.isFollowing(
      currentUser.userId,
      userId,
    );
    return { isFollowing };
  }

  /**
   * Get users that the given user is following
   */
  @Get(':userId/following-list')
  async getFollowing(@Param('userId') userId: string) {
    return this.friendshipsService.getFollowing(userId);
  }

  /**
   * Get users following the given user
   */
  @Get(':userId/followers')
  async getFollowers(@Param('userId') userId: string) {
    return this.friendshipsService.getFollowers(userId);
  }

  /**
   * Get follower/following counts for a user
   */
  @Get(':userId/counts')
  async getCounts(@Param('userId') userId: string) {
    return this.friendshipsService.getCounts(userId);
  }

  /**
   * Get friend suggestions
   */
  @Get('suggestions')
  @UseGuards(JwtAuthGuard)
  async getSuggestions(
    @CurrentUser() currentUser: User,
    @Query('limit') limit?: string,
  ) {
    const limitNum = limit ? parseInt(limit) : 10;
    return this.friendshipsService.getSuggestions(currentUser.userId, limitNum);
  }

  /**
   * Get mutual following (friends in common)
   */
  @Get(':userId/mutual')
  @UseGuards(JwtAuthGuard)
  async getMutualFollowing(
    @CurrentUser() currentUser: User,
    @Param('userId') userId: string,
  ) {
    return this.friendshipsService.getMutualFollowing(
      currentUser.userId,
      userId,
    );
  }
}
