import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';
import { PostsService } from './posts.service';
import { CreatePostDto, UpdatePostDto, CreateCommentDto } from './dto/post.dto';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  /**
   * Get all posts (feed)
   */
  @Get()
  async getPosts(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @CurrentUser() user?: User,
  ) {
    const pageNum = page ? parseInt(page) : 1;
    const limitNum = limit ? parseInt(limit) : 20;
    const posts = await this.postsService.getPosts(pageNum, limitNum);
    
    // Add isLikedByCurrentUser for authenticated users
    if (user) {
      return Promise.all(
        posts.map(async (post) => ({
          ...post,
          isLikedByCurrentUser: await this.postsService.hasUserLikedPost(
            post.postId,
            user.userId,
          ),
        })),
      );
    }
    
    return posts;
  }

  /**
   * Create a new post
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  async createPost(@CurrentUser() user: User, @Body() dto: CreatePostDto) {
    return this.postsService.createPost(user.userId, dto);
  }

  /**
   * Get a specific post
   */
  @Get(':postId')
  async getPost(@Param('postId') postId: string, @CurrentUser() user?: User) {
    const post = await this.postsService.getPost(postId);
    if (!post) {
      throw new HttpException('Post not found', HttpStatus.NOT_FOUND);
    }
    
    // Add isLikedByCurrentUser for authenticated users
    if (user) {
      return {
        ...post,
        isLikedByCurrentUser: await this.postsService.hasUserLikedPost(
          post.postId,
          user.userId,
        ),
      };
    }
    
    return post;
  }

  /**
   * Update a post
   */
  @Put(':postId')
  @UseGuards(JwtAuthGuard)
  async updatePost(
    @CurrentUser() user: User,
    @Param('postId') postId: string,
    @Body() dto: UpdatePostDto,
  ) {
    const post = await this.postsService.updatePost(postId, user.userId, dto);
    if (!post) {
      throw new HttpException('Post not found', HttpStatus.NOT_FOUND);
    }
    return post;
  }

  /**
   * Delete a post
   */
  @Delete(':postId')
  @UseGuards(JwtAuthGuard)
  async deletePost(
    @CurrentUser() user: User,
    @Param('postId') postId: string,
  ) {
    const deleted = await this.postsService.deletePost(postId, user.userId);
    if (!deleted) {
      throw new HttpException('Post not found', HttpStatus.NOT_FOUND);
    }
    return { message: 'Post deleted successfully' };
  }

  /**
   * Get user's posts
   */
  @Get('user/:userId')
  async getUserPosts(@Param('userId') userId: string) {
    return this.postsService.getUserPosts(userId);
  }

  /**
   * Get posts about a book
   */
  @Get('book/:bookId')
  async getBookPosts(@Param('bookId') bookId: string) {
    return this.postsService.getBookPosts(bookId);
  }

  /**
   * Like a post
   */
  @Post(':postId/like')
  @UseGuards(JwtAuthGuard)
  async likePost(@CurrentUser() user: User, @Param('postId') postId: string) {
    const liked = await this.postsService.likePost(postId, user.userId);
    if (!liked) {
      throw new HttpException('Already liked', HttpStatus.CONFLICT);
    }
    return { message: 'Post liked successfully' };
  }

  /**
   * Unlike a post
   */
  @Delete(':postId/like')
  @UseGuards(JwtAuthGuard)
  async unlikePost(@CurrentUser() user: User, @Param('postId') postId: string) {
    const unliked = await this.postsService.unlikePost(postId, user.userId);
    if (!unliked) {
      throw new HttpException('Not liked yet', HttpStatus.NOT_FOUND);
    }
    return { message: 'Post unliked successfully' };
  }

  /**
   * Check if user has liked a post
   */
  @Get(':postId/liked')
  @UseGuards(JwtAuthGuard)
  async hasLiked(@CurrentUser() user: User, @Param('postId') postId: string) {
    const hasLiked = await this.postsService.hasUserLikedPost(
      postId,
      user.userId,
    );
    return { hasLiked };
  }

  /**
   * Get comments for a post
   */
  @Get(':postId/comments')
  async getComments(@Param('postId') postId: string) {
    return this.postsService.getPostComments(postId);
  }

  /**
   * Create a comment on a post
   */
  @Post(':postId/comments')
  @UseGuards(JwtAuthGuard)
  async createComment(
    @CurrentUser() user: User,
    @Param('postId') postId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.postsService.createComment(postId, user.userId, dto);
  }

  /**
   * Delete a comment
   */
  @Delete('comments/:commentId')
  @UseGuards(JwtAuthGuard)
  async deleteComment(
    @CurrentUser() user: User,
    @Param('commentId') commentId: string,
  ) {
    const deleted = await this.postsService.deleteComment(
      commentId,
      user.userId,
    );
    if (!deleted) {
      throw new HttpException('Comment not found', HttpStatus.NOT_FOUND);
    }
    return { message: 'Comment deleted successfully' };
  }
}
