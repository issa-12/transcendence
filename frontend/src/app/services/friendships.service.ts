import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserPublicProfile } from '../models/user.model';

export interface FriendshipCounts {
  followersCount: number;
  followingCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class FriendshipsService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/friendships';

  followUser(userId: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/${userId}/follow`, {});
  }

  unfollowUser(userId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${userId}/unfollow`);
  }

  isFollowing(userId: string): Observable<{ isFollowing: boolean }> {
    return this.http.get<{ isFollowing: boolean }>(`${this.apiUrl}/${userId}/following`);
  }

  getFollowing(userId: string): Observable<UserPublicProfile[]> {
    return this.http.get<UserPublicProfile[]>(`${this.apiUrl}/${userId}/following-list`);
  }

  getFollowers(userId: string): Observable<UserPublicProfile[]> {
    return this.http.get<UserPublicProfile[]>(`${this.apiUrl}/${userId}/followers`);
  }

  getCounts(userId: string): Observable<FriendshipCounts> {
    return this.http.get<FriendshipCounts>(`${this.apiUrl}/${userId}/counts`);
  }

  getSuggestions(limit: number = 10): Observable<UserPublicProfile[]> {
    return this.http.get<UserPublicProfile[]>(`${this.apiUrl}/suggestions?limit=${limit}`);
  }

  getMutualFollowing(userId: string): Observable<UserPublicProfile[]> {
    return this.http.get<UserPublicProfile[]>(`${this.apiUrl}/${userId}/mutual`);
  }
}
