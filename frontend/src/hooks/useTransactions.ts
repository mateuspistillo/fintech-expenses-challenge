import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '../api/client';
import type { Paginated, Transaction, TransactionType } from '../types';

export const PAGE_SIZE = 10;

export interface TransactionFilters {
  page: number;
  type: TransactionType | '';
  categoryId: string;
  startDate: string;
  endDate: string;
}

export interface TransactionInput {
  description: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
}

export function useTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: async () => {
      const { data } = await api.get<Paginated<Transaction>>('/transactions', {
        params: {
          page: filters.page,
          limit: PAGE_SIZE,
          type: filters.type || undefined,
          categoryId: filters.categoryId || undefined,
          startDate: filters.startDate || undefined,
          endDate: filters.endDate || undefined,
        },
      });
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

function useInvalidateFinancialData() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['transactions'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ]);
}

export function useSaveTransaction() {
  const invalidate = useInvalidateFinancialData();
  return useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: TransactionInput }) => {
      if (id) return (await api.patch<Transaction>(`/transactions/${id}`, input)).data;
      return (await api.post<Transaction>('/transactions', input)).data;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteTransaction() {
  const invalidate = useInvalidateFinancialData();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/transactions/${id}`);
    },
    onSuccess: invalidate,
  });
}