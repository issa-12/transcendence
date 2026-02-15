import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FriendshipsService, FriendshipCounts } from '../../services/friendships.service';
import { AuthService } from '../../services/auth.service';
import { UserPublicProfile } from '../../models/user.model';

@Component({
  selector: 'app-friends',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './friends.html',
  styleUrls: ['./friends.css'],
})
export class FriendsComponent implements OnInit {
  activeTab = signal<'suggestions' | 'following' | 'followers'>('suggestions');
  suggestions = signal<UserPublicProfile[]>([]);
  following = signal<UserPublicProfile[]>([]);
  followers = signal<UserPublicProfile[]>([]);
  counts = signal<FriendshipCounts>({ followersCount: 0, followingCount: 0 });
  loadingSuggestions = signal(false);
  loadingFollowing = signal(false);
  loadingFollowers = signal(false);
  followingStates = signal<Map<string, boolean>>(new Map());

  constructor(
    private friendshipsService: FriendshipsService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadSuggestions();
    this.loadCounts();
  }

  loadSuggestions() {
    this.loadingSuggestions.set(true);
    this.friendshipsService.getSuggestions(20).subscribe({
      next: (users: UserPublicProfile[]) => {
        this.suggestions.set(users);
        this.loadingSuggestions.set(false);
      },
      error: (error: any) => {
        console.error('Error loading suggestions:', error);
        this.loadingSuggestions.set(false);
      },
    });
  }

  loadFollowing() {
    const userId = this.authService.user()?.userId;
    if (!userId) return;

    this.loadingFollowing.set(true);
    this.friendshipsService.getFollowing(userId).subscribe({
      next: (users: UserPublicProfile[]) => {
        this.following.set(users);
        this.loadingFollowing.set(false);
      },
      error: (error: any) => {
        console.error('Error loading following:', error);
        this.loadingFollowing.set(false);
      },
    });
  }

  loadFollowers() {
    const userId = this.authService.user()?.userId;
    if (!userId) return;

    this.loadingFollowers.set(true);
    this.friendshipsService.getFollowers(userId).subscribe({
      next: (users: UserPublicProfile[]) => {
        this.followers.set(users);
        this.loadingFollowers.set(false);
      },
      error: (error: any) => {
        console.error('Error loading followers:', error);
        this.loadingFollowers.set(false);
      },
    });
  }

  loadCounts() {
    const userId = this.authService.user()?.userId;
    if (!userId) return;

    this.friendshipsService.getCounts(userId).subscribe({
      next: (counts: FriendshipCounts) => {
        this.counts.set(counts);
      },
      error: (error: any) => {
        console.error('Error loading counts:', error);
      },
    });
  }

  switchTab(tab: 'suggestions' | 'following' | 'followers') {
    this.activeTab.set(tab);
    
    if (tab === 'following' && this.following().length === 0) {
      this.loadFollowing();
    } else if (tab === 'followers' && this.followers().length === 0) {
      this.loadFollowers();
    }
  }

  followUser(user: UserPublicProfile) {
    this.friendshipsService.followUser(user.userId).subscribe({
      next: () => {
        // Remove from suggestions
        this.suggestions.update(users => users.filter(u => u.userId !== user.userId));
        
        // Add to following
        this.following.update(users => [user, ...users]);
        
        // Update counts
        this.counts.update(c => ({ 
          ...c, 
          followingCount: c.followingCount + 1 
        }));
      },
      error: (error: any) => {
        console.error('Error following user:', error);
        alert('Failed to follow user');
      },
    });
  }

  unfollowUser(user: UserPublicProfile) {
    if (!confirm(`Unfollow ${user.name}?`)) return;

    this.friendshipsService.unfollowUser(user.userId).subscribe({
      next: () => {
        // Remove from following
        this.following.update(users => users.filter(u => u.userId !== user.userId));
        
        // Update counts
        this.counts.update(c => ({ 
          ...c, 
          followingCount: c.followingCount - 1 
        }));
      },
      error: (error: any) => {
        console.error('Error unfollowing user:', error);
        alert('Failed to unfollow user');
      },
    });
  }

  getUserInitials(name?: string): string {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
}
