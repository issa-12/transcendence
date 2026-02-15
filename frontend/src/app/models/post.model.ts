import { UserPublicProfile } from './user.model';
import { Book } from './book.model';

export interface Post {
  postId: string;
  userId: string;
  bookId: string;
  content: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
  isLikedByCurrentUser?: boolean;
  user?: UserPublicProfile;
  book?: Book;
}

export interface Comment {
  commentId: string;
  postId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  user?: UserPublicProfile;
}

export interface CreatePostDto {
  bookId: string;
  content: string;
}

export interface UpdatePostDto {
  content: string;
}

export interface CreateCommentDto {
  content: string;
}
