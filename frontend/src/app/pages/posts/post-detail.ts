import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PostsService } from '../../services/posts.service';
import { AuthService } from '../../services/auth.service';
import { Post, Comment } from '../../models/post.model';

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './post-detail.html',
  styleUrls: ['./post-detail.css'],
})
export class PostDetailComponent implements OnInit {
  post = signal<Post | null>(null);
  comments = signal<Comment[]>([]);
  loading = signal(true);
  loadingComments = signal(false);
  submittingComment = signal(false);
  newComment = '';
  error = signal<string | null>(null);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private postsService: PostsService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    const postId = this.route.snapshot.paramMap.get('postId');
    if (postId) {
      this.loadPost(postId);
      this.loadComments(postId);
    }
  }

  loadPost(postId: string) {
    this.loading.set(true);
    this.postsService.getPost(postId).subscribe({
      next: (post: Post) => {
        this.post.set(post);
        this.loading.set(false);
      },
      error: (error: any) => {
        console.error('Error loading post:', error);
        this.error.set('Failed to load post');
        this.loading.set(false);
      },
    });
  }

  loadComments(postId: string) {
    this.loadingComments.set(true);
    this.postsService.getPostComments(postId).subscribe({
      next: (comments: Comment[]) => {
        this.comments.set(comments);
        this.loadingComments.set(false);
      },
      error: (error: any) => {
        console.error('Error loading comments:', error);
        this.loadingComments.set(false);
      },
    });
  }

  toggleLike() {
    const currentPost = this.post();
    if (!currentPost) return;

    const wasLiked = currentPost.isLikedByCurrentUser;
    const oldLikesCount = currentPost.likesCount;

    // Optimistic update
    this.post.set({
      ...currentPost,
      isLikedByCurrentUser: !wasLiked,
      likesCount: wasLiked ? oldLikesCount - 1 : oldLikesCount + 1,
    });

    const action$ = wasLiked
      ? this.postsService.unlikePost(currentPost.postId)
      : this.postsService.likePost(currentPost.postId);

    action$.subscribe({
      error: (error: any) => {
        console.error('Error toggling like:', error);
        // Revert on error
        this.post.set({
          ...currentPost,
          isLikedByCurrentUser: wasLiked,
          likesCount: oldLikesCount,
        });
      },
    });
  }

  submitComment() {
    const currentPost = this.post();
    if (!currentPost || !this.newComment.trim()) return;

    this.submittingComment.set(true);

    this.postsService
      .createComment(currentPost.postId, { content: this.newComment.trim() })
      .subscribe({
        next: (comment: Comment) => {
          this.comments.update((comments: Comment[]) => [...comments, comment]);
          this.newComment = '';
          this.submittingComment.set(false);
          
          // Update comments count
          this.post.set({
            ...currentPost,
            commentsCount: currentPost.commentsCount + 1,
          });
        },
        error: (error: any) => {
          console.error('Error adding comment:', error);
          this.submittingComment.set(false);
        },
      });
  }

  deletePost() {
    const currentPost = this.post();
    if (!currentPost || !confirm('Are you sure you want to delete this post?'))
      return;

    this.postsService.deletePost(currentPost.postId).subscribe({
      next: () => {
        this.router.navigate(['/posts']);
      },
      error: (error: any) => {
        console.error('Error deleting post:', error);
        alert('Failed to delete post');
      },
    });
  }

  getRelativeTime(date: string): string {
    const now = new Date();
    const then = new Date(date);
    const seconds = Math.floor((now.getTime() - then.getTime()) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

    return then.toLocaleDateString();
  }

  isOwner(): boolean {
    const currentPost = this.post();
    const currentUser = this.authService.user();
    return !!(
      currentPost &&
      currentUser &&
      currentPost.userId === currentUser.userId
    );
  }

  isCommentOwner(comment: Comment): boolean {
    const currentUser = this.authService.user();
    return !!(currentUser && comment.userId === currentUser.userId);
  }

  goBack() {
    this.router.navigate(['/posts']);
  }
}
