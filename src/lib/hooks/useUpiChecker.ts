import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { upiCheckerApi } from '@/lib/api/upiChecker';
import type { UpiReviewView } from '@/types';

const QUERY_KEY = 'upi-checker';

export const useUpiReviews = (view: UpiReviewView) =>
  useQuery({
    queryKey: [QUERY_KEY, view],
    queryFn: () => upiCheckerApi.list(view),
    refetchInterval: (query) => (query.state.data?.isRunning ? 3_000 : false),
  });

function useUpiCheckerMutation<Args, Result>(mutationFn: (args: Args) => Promise<Result>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY] }),
  });
}

export const useStartUpiCheck = () => useUpiCheckerMutation<void, void>(() => upiCheckerApi.check());

export const useAnswerUpiReviews = () =>
  useUpiCheckerMutation(({ ids, answer }: { ids: string[]; answer: 'yes' | 'no' }) =>
    upiCheckerApi.answer(ids, answer)
  );

export const useUndoUpiReview = () => useUpiCheckerMutation((id: string) => upiCheckerApi.undo(id));

export const useSetAutoFixPaused = () =>
  useUpiCheckerMutation((paused: boolean) => upiCheckerApi.setAutoFixPaused(paused));
