export interface UserProfile {
  userId: string;
  name: string;
  email?: string; // Only included for current user
  aboutMe: string | null;
  profilePictureUrl: string | null;
  createdAt: string;
}

export interface UserPublicProfile {
  userId: string;
  name: string;
  aboutMe: string | null;
  profilePictureUrl: string | null;
  createdAt: string;
}
