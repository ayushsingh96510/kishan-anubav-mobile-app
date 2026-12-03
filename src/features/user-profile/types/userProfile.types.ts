export interface UserProfileData {
  id: string;
  fullName: string;
  name: string | null;
  username: string;
  bio: string;
  occupation: string | null;
  avatar: string | null;
  state: string | null;
  city: string | null;
  district: string | null;
  village: string | null;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  isFollowing: boolean;
}

export interface UserProfileApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    user: UserProfileData;
  };
}

export type ConnectionType = 'followers' | 'following';

export interface ConnectionUser {
  id: string;
  fullName: string | null;
  username: string | null;
  avatar: string | null;
  bio: string | null;
  isFollowing: boolean;
}

export interface ConnectionsPage {
  items: ConnectionUser[];
  total: number;
  page: number;
  limit: number;
}

export interface ConnectionsApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    followers?: ConnectionUser[];
    following?: ConnectionUser[];
    total: number;
    page: number;
    limit: number;
  };
}
