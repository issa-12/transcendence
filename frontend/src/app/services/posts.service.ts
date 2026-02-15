import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Post, Comment, CreatePostDto, UpdatePostDto, CreateCommentDto } from '../models/post.model';

@Injectable({
  providedIn: 'root'
})
export class PostsService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/posts';

  // Posts
  getPosts(page: number = 1, limit: number = 20): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}?page=${page}&limit=${limit}`);
  }

  getPost(postId: string): Observable<Post> {
    return this.http.get<Post>(`${this.apiUrl}/${postId}`);
  }

  getUserPosts(userId: string): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/user/${userId}`);
  }

  getBookPosts(bookId: string): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/book/${bookId}`);
  }

  createPost(dto: CreatePostDto): Observable<Post> {
    return this.http.post<Post>(this.apiUrl, dto);
  }

  updatePost(postId: string, dto: UpdatePostDto): Observable<Post> {
    return this.http.put<Post>(`${this.apiUrl}/${postId}`, dto);
  }

  deletePost(postId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${postId}`);
  }

  // Likes
  likePost(postId: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/${postId}/like`, {});
  }

  unlikePost(postId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${postId}/like`);
  }

  hasLikedPost(postId: string): Observable<{ hasLiked: boolean }> {
    return this.http.get<{ hasLiked: boolean }>(`${this.apiUrl}/${postId}/liked`);
  }

  // Comments
  getPostComments(postId: string): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.apiUrl}/${postId}/comments`);
  }

  createComment(postId: string, dto: CreateCommentDto): Observable<Comment> {
    return this.http.post<Comment>(`${this.apiUrl}/${postId}/comments`, dto);
  }

  deleteComment(commentId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/comments/${commentId}`);
  }
}
