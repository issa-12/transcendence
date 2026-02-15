import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { UsersService } from '../../services/users.service';
import { UserBooksService } from '../../services/user-books.service';
import { FriendshipsService, FriendshipCounts } from '../../services/friendships.service';
import { AuthService } from '../../services/auth.service';
import { UserPublicProfile } from '../../models/user.model';
import { UserBook, UserBookStats } from '../../models/user-book.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class ProfileComponent implements OnInit {
  profile = signal<UserPublicProfile | null>(null);
  userBooks = signal<UserBook[]>([]);
  stats = signal<UserBookStats | null>(null);
  friendshipCounts = signal<FriendshipCounts>({ followersCount: 0, followingCount: 0 });
  isFollowing = signal(false);
  loading = signal(true);
  error = signal<string | null>(null);
  followLoading = signal(false);
  
  userId = signal<string | null>(null);
  isOwnProfile = computed(() => {
    const currentUser = this.authService.user();
    return currentUser && this.userId() === currentUser.userId;
  });

  // Filtered books by status
  readBooks = computed(() => 
    this.userBooks().filter((b: UserBook) => b.statusId === 1)
  );
  
  currentlyReadingBooks = computed(() => 
    this.userBooks().filter((b: UserBook) => b.statusId === 2)
  );
  
  wantToReadBooks = computed(() => 
    this.userBooks().filter((b: UserBook) => b.statusId === 3)
  );

  constructor(
    private route: ActivatedRoute,
    private usersService: UsersService,
    private userBooksService: UserBooksService,
    private friendshipsService: FriendshipsService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    const userId = this.route.snapshot.paramMap.get('userId');
    if (userId) {
      this.userId.set(userId);
      this.loadProfile(userId);
      this.loadUserBooks(userId);
      this.loadStats(userId);
      this.loadFriendshipData(userId);
    }
  }

  loadProfile(userId: string) {
    this.loading.set(true);
    this.error.set(null);
    
    this.usersService.getUserProfile(userId).subscribe({
      next: (profile: UserPublicProfile) => {
        this.profile.set(profile);
        this.loading.set(false);
      },
      error: (err: any) => {
        this.error.set('Failed to load user profile');
        this.loading.set(false);
        console.error('Error loading profile:', err);
      }
    });
  }

  loadUserBooks(userId: string) {
    // For now, we can only load books if it's the current user
    // Later we'll need a public endpoint to view other users' public books
    if (!this.isOwnProfile()) {
      return;
    }

    this.userBooksService.getUserBooks().subscribe({
      next: (books: UserBook[]) => {
        this.userBooks.set(books);
      },
      error: (err: any) => {
        console.error('Error loading user books:', err);
      }
    });
  }

  loadStats(userId: string) {
    // For now, we can only load stats if it's the current user
    if (!this.isOwnProfile()) {
      return;
    }

    this.userBooksService.getUserBookStats().subscribe({
      next: (stats: UserBookStats) => {
        this.stats.set(stats);
      },
      error: (err: any) => {
        console.error('Error loading stats:', err);
      }
    });
  }

  loadFriendshipData(userId: string) {
    // Load follower/following counts
    this.friendshipsService.getCounts(userId).subscribe({
      next: (counts: FriendshipCounts) => {
        this.friendshipCounts.set(counts);
      },
      error: (err: any) => {
        console.error('Error loading friendship counts:', err);
      }
    });

    // Check if currently following (only if not own profile)
    if (!this.isOwnProfile() && this.authService.isAuthenticated()) {
      this.friendshipsService.isFollowing(userId).subscribe({
        next: (result: { isFollowing: boolean }) => {
          this.isFollowing.set(result.isFollowing);
        },
        error: (err: any) => {
          console.error('Error checking follow status:', err);
        }
      });
    }
  }

  toggleFollow() {
    const userId = this.userId();
    if (!userId || this.followLoading()) return;

    this.followLoading.set(true);
    const action$ = this.isFollowing() 
      ? this.friendshipsService.unfollowUser(userId)
      : this.friendshipsService.followUser(userId);

    action$.subscribe({
      next: () => {
        this.isFollowing.update((v: boolean) => !v);
        this.friendshipCounts.update((counts: FriendshipCounts) => ({
          ...counts,
          followersCount: this.isFollowing() 
            ? counts.followersCount + 1 
            : counts.followersCount - 1
        }));
        this.followLoading.set(false);
      },
      error: (err: any) => {
        console.error('Error toggling follow:', err);
        this.followLoading.set(false);
      }
    });
  }

  getMemberSince(): string {
    const createdAt = this.profile()?.createdAt;
    if (!createdAt) return 'Unknown';
    
    return new Date(createdAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  }

  getInitials(): string {
    const name = this.profile()?.name || 'U';
    return name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
  }
}
