import type { GetPostsResponse } from '@/features/profile/types/profile.types';
import { endPoints } from '@/shared/api';
import { nodeApi } from '@/shared/api/axios';
import type {
  ConnectionType,
  ConnectionsApiResponse,
  ConnectionsPage,
  UserProfileApiResponse,
  UserProfileData,
} from '../types/userProfile.types';

export const fetchUserProfile = async (userId: string): Promise<UserProfileData> => {
  const { url, method } = endPoints.USER.GET_PROFILE;
  const apiUrl = url.replace(':id', userId);

  const response = await nodeApi.request<UserProfileApiResponse>({
    url: apiUrl,
    method,
  });

  const data = response as unknown as UserProfileApiResponse;
  return data.data.user;
};

export const followUser = async (userId: string): Promise<void> => {
  const { url, method } = endPoints.USER.FOLLOW;
  const apiUrl = url.replace(':id', userId);

  await nodeApi.request({ url: apiUrl, method });
};

export const unfollowUser = async (userId: string): Promise<void> => {
  const { url, method } = endPoints.USER.UNFOLLOW;
  const apiUrl = url.replace(':id', userId);

  await nodeApi.request({ url: apiUrl, method });
};

export const fetchConnections = async (
  userId: string,
  type: ConnectionType,
  page = 1,
  limit = 20
): Promise<ConnectionsPage> => {
  const { url, method } = type === 'followers' ? endPoints.USER.FOLLOWERS : endPoints.USER.FOLLOWING;
  const apiUrl = url.replace(':id', userId);

  const response = await nodeApi.request<ConnectionsApiResponse>({
    url: apiUrl,
    method,
    params: { page, limit },
  });

  const data = response as unknown as ConnectionsApiResponse;
  return {
    items: data.data[type] ?? [],
    total: data.data.total,
    page: data.data.page,
    limit: data.data.limit,
  };
};

export const fetchUserPosts = async (userId: string): Promise<GetPostsResponse> => {
  const { url, method } = endPoints.POSTS.GET;

  const response = await nodeApi.request<GetPostsResponse>({
    url,
    method,
    params: {
      userId,
      limit: 20,
      page: 1,
    },
  });

  return response as unknown as GetPostsResponse;
};
