import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserProfile, UserPublicProfile } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/users';

  /**
   * Get current user's profile
   */
  getMyProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/me`);
  }

  /**
   * Get a user's public profile by ID
   */
  getUserProfile(userId: string): Observable<UserPublicProfile> {
    return this.http.get<UserPublicProfile>(`${this.apiUrl}/${userId}`);
  }
}
