import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import type { Dashboard } from '../types';

export function useDashboard(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['dashboard', startDate, endDate],
    queryFn: async () => {
      const { data } = await api.get<Dashboard>('/transactions/dashboard', {
        params: {
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });
      return data;
    },
  });
}