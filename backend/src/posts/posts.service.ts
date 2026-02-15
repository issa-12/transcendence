import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './post.entity';
import { PostLike } from './post-like.entity';
import { Comment } from './comment.entity';
import { CreatePostDto, UpdatePostDto, CreateCommentDto } from './dto/post.dto';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
    @InjectRepository(PostLike)
    private postLikesRepository: Repository<PostLike>,
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
  ) {}

  /**
   * Create a new post
   */
  async createPost(userId: string, dto: CreatePostDto): Promise<Post> {
    const post = this.postsRepository.create({
      userId,
      bookId: dto.bookId,
      content: dto.content,
    });
    return this.postsRepository.save(post);
  }

  /**
   * Get all posts (feed) with pagination
   */
  async getPosts(page: number = 1, limit: number = 20): Promise<Post[]> {
    return this.postsRepository.find({
      relations: ['user', 'book', 'book.genres'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  /**
   * Get a single post by ID
   */
  async getPost(postId: string): Promise<Post | null> {
    return this.postsRepository.findOne({
      where: { postId },
      relations: ['user', 'book', 'book.genres'],
    });
  }

  /**
   * Get posts by user
   */
  async getUserPosts(userId: string): Promise<Post[]> {
    return this.postsRepository.find({
      where: { userId },
      relations: ['user', 'book', 'book.genres'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get posts about a specific book
   */
  async getBookPosts(bookId: string): Promise<Post[]> {
    return this.postsRepository.find({
      where: { bookId },
      relations: ['user', 'book'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Update a post
   */
  async updatePost(
    postId: string,
    userId: string,
    dto: UpdatePostDto,
  ): Promise<Post | null> {
    const post = await this.postsRepository.findOne({
      where: { postId, userId },
    });
    if (!post) return null;

    post.content = dto.content;
    return this.postsRepository.save(post);
  }

  /**
   * Delete a post
   */
  async deletePost(postId: string, userId: string): Promise<boolean> {
    const result = await this.postsRepository.delete({ postId, userId });
    return result.affected ? result.affected > 0 : false;
  }

  /**
   * Like a post
   */
  async likePost(postId: string, userId: string): Promise<boolean> {
    // Check if already liked
    const existingLike = await this.postLikesRepository.findOne({
      where: { postId, userId },
    });
    if (existingLike) return false;

    // Create like
    const like = this.postLikesRepository.create({ postId, userId });
    await this.postLikesRepository.save(like);

    // Increment likes count
    await this.postsRepository.increment({ postId }, 'likesCount', 1);
    return true;
  }

  /**
   * Unlike a post
   */
  async unlikePost(postId: string, userId: string): Promise<boolean> {
    const result = await this.postLikesRepository.delete({ postId, userId });
    if (result.affected && result.affected > 0) {
      // Decrement likes count
      await this.postsRepository.decrement({ postId }, 'likesCount', 1);
      return true;
    }
    return false;
  }

  /**
   * Check if user has liked a post
   */
  async hasUserLikedPost(postId: string, userId: string): Promise<boolean> {
    const like = await this.postLikesRepository.findOne({
      where: { postId, userId },
    });
    return !!like;
  }

  /**
   * Get comments for a post
   */
  async getPostComments(postId: string): Promise<Comment[]> {
    return this.commentsRepository.find({
      where: { postId },
      relations: ['user'],
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Create a comment on a post
   */
  async createComment(
    postId: string,
    userId: string,
    dto: CreateCommentDto,
  ): Promise<Comment> {
    const comment = this.commentsRepository.create({
      postId,
      userId,
      content: dto.content,
    });
    await this.commentsRepository.save(comment);

    // Increment comments count
    await this.postsRepository.increment({ postId }, 'commentsCount', 1);
    return comment;
  }

  /**
   * Delete a comment
   */
  async deleteComment(
    commentId: string,
    userId: string,
  ): Promise<boolean> {
    const comment = await this.commentsRepository.findOne({
      where: { commentId, userId },
    });
    if (!comment) return false;

    await this.commentsRepository.delete({ commentId });

    // Decrement comments count
    await this.postsRepository.decrement(
      { postId: comment.postId },
      'commentsCount',
      1,
    );
    return true;
  }
}
