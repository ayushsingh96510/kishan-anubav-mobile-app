import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '@/features/auth/store/auth.store';
import { fetchUserProfile } from '@/features/user-profile/api/userProfile.api';

export type OwnProfileStats = {
  postsCount: number;
  followersCount: number;
  followingCount: number;
};

export function useOwnProfileStats() {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ['userProfile', userId],
    queryFn: () => fetchUserProfile(userId as string),
    enabled: !!userId,
    staleTime: 0,
    select: (user): OwnProfileStats => ({
      postsCount: user.postsCount,
      followersCount: user.followersCount,
      followingCount: user.followingCount,
    }),
  });
}
