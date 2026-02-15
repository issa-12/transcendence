import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { UsersService } from './users.service';
import { User } from './user.entity';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Get current authenticated user's profile
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyProfile(@CurrentUser() user: User) {
    return {
      userId: user.userId,
      email: user.email,
      name: user.name,
      aboutMe: user.aboutMe,
      profilePictureUrl: user.profilePictureUrl,
      createdAt: user.createdAt,
    };
  }

  /**
   * Get a user's public profile by ID
   */
  @Get(':userId')
  async getUserProfile(@Param('userId') userId: string) {
    const user = await this.usersService.findById(userId);
    
    if (!user) {
      return { error: 'User not found' };
    }

    // Return only public information
    return {
      userId: user.userId,
      name: user.name,
      aboutMe: user.aboutMe,
      profilePictureUrl: user.profilePictureUrl,
      createdAt: user.createdAt,
    };
  }
}
