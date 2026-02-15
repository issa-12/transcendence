import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PostsService } from '../../services/posts.service';
import { BooksService } from '../../services/books.service';
import { AuthService } from '../../services/auth.service';
import { Post, CreatePostDto } from '../../models/post.model';
import { Book } from '../../models/book.model';

@Component({
  selector: 'app-posts',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './posts.html',
  styleUrls: ['./posts.css']
})
export class PostsComponent implements OnInit {
  posts = signal<Post[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  
  // Create post modal
  showCreateModal = signal(false);
  books = signal<Book[]>([]);
  selectedBookId = signal<string>('');
  postContent = signal('');
  creatingPost = signal(false);
  searchQuery = signal('');
  
  // Liked posts tracking
  likedPosts = signal<Set<string>>(new Set());

  authService = inject(AuthService);
  
  constructor(
    private postsService: PostsService,
    private booksService: BooksService
  ) {}

  ngOnInit() {
    this.loadPosts();
    if (this.authService.isAuthenticated()) {
      this.loadBooks();
    }
  }

  loadPosts() {
    this.loading.set(true);
    this.error.set(null);

    this.postsService.getPosts(1, 50).subscribe({
      next: (posts: Post[]) => {
        this.posts.set(posts);
        this.loading.set(false);
        
        // Load liked status for authenticated users
        if (this.authService.isAuthenticated()) {
          this.loadLikedStatus(posts);
        }
      },
      error: (err: any) => {
        this.error.set('Failed to load posts. Please try again.');
        this.loading.set(false);
        console.error('Error loading posts:', err);
      }
    });
  }

  loadBooks() {
    this.booksService.searchBooks({ limit: 100 }).subscribe({
      next: (response: any) => {
        this.books.set(response.data);
      },
      error: (err: any) => console.error('Error loading books:', err)
    });
  }

  loadLikedStatus(posts: Post[]) {
    posts.forEach(post => {
      this.postsService.hasLikedPost(post.postId).subscribe({
        next: (response: { hasLiked: boolean }) => {
          if (response.hasLiked) {
            const liked = new Set(this.likedPosts());
            liked.add(post.postId);
            this.likedPosts.set(liked);
          }
        },
        error: (err: any) => console.error('Error checking like status:', err)
      });
    });
  }

  get filteredBooks(): Book[] {
    const query = this.searchQuery().toLowerCase();
    if (!query) return this.books();
    
    return this.books().filter(book =>
      book.title.toLowerCase().includes(query) ||
      book.authorName.toLowerCase().includes(query)
    );
  }

  openCreateModal() {
    this.showCreateModal.set(true);
  }

  closeCreateModal() {
    this.showCreateModal.set(false);
    this.selectedBookId.set('');
    this.postContent.set('');
    this.searchQuery.set('');
  }

  selectBook(bookId: string) {
    this.selectedBookId.set(bookId);
  }

  getSelectedBook(): Book | undefined {
    return this.books().find(b => b.bookId === this.selectedBookId());
  }

  createPost() {
    if (!this.selectedBookId() || !this.postContent().trim()) return;

    this.creatingPost.set(true);

    const dto: CreatePostDto = {
      bookId: this.selectedBookId(),
      content: this.postContent().trim(),
    };

    this.postsService.createPost(dto).subscribe({
      next: (post: Post) => {
        this.posts.update(posts => [post, ...posts]);
        this.creatingPost.set(false);
        this.closeCreateModal();
      },
      error: (err: any) => {
        console.error('Error creating post:', err);
        this.creatingPost.set(false);
        alert('Failed to create post');
      }
    });
  }

  toggleLike(post: Post) {
    if (!this.authService.isAuthenticated()) {
      alert('Please login to like posts');
      return;
    }

    const isLiked = this.likedPosts().has(post.postId);

    if (isLiked) {
      this.postsService.unlikePost(post.postId).subscribe({
        next: () => {
          const liked = new Set(this.likedPosts());
          liked.delete(post.postId);
          this.likedPosts.set(liked);
          
          this.posts.update(posts =>
            posts.map(p => p.postId === post.postId
              ? { ...p, likesCount: p.likesCount - 1 }
              : p
            )
          );
        },
        error: (err: any) => console.error('Error unliking post:', err)
      });
    } else {
      this.postsService.likePost(post.postId).subscribe({
        next: () => {
          const liked = new Set(this.likedPosts());
          liked.add(post.postId);
          this.likedPosts.set(liked);
          
          this.posts.update(posts =>
            posts.map(p => p.postId === post.postId
              ? { ...p, likesCount: p.likesCount + 1 }
              : p
            )
          );
        },
        error: (err: any) => {
          if (err.status === 409) {
            // Already liked, update UI
            const liked = new Set(this.likedPosts());
            liked.add(post.postId);
            this.likedPosts.set(liked);
          }
        }
      });
    }
  }

  deletePost(post: Post) {
    if (!confirm('Delete this post?')) return;

    this.postsService.deletePost(post.postId).subscribe({
      next: () => {
        this.posts.update(posts => posts.filter(p => p.postId !== post.postId));
      },
      error: (err: any) => {
        alert('Failed to delete post');
        console.error('Error deleting post:', err);
      }
    });
  }

  isPostLiked(postId: string): boolean {
    return this.likedPosts().has(postId);
  }

  isOwnPost(post: Post): boolean {
    const currentUser = this.authService.user();
    return currentUser ? post.userId === currentUser.userId : false;
  }

  formatDate(date: string): string {
    const now = new Date();
    const postDate = new Date(date);
    const diffMs = now.getTime() - postDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return postDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: postDate.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }

  getUserInitials(name?: string): string {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }
}
