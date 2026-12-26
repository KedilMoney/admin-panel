import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/api/admin';

export const useAcquisition = (days: number) => {
  return useQuery({
    queryKey: ['acquisition', days],
    queryFn: () => adminApi.getAcquisition(days),
  });
};
