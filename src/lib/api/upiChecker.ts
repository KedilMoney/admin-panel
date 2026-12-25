import { api } from './client';
import type { UpiAnswerResult, UpiReviewList, UpiReviewView } from '@/types';

/** One Yes can correct many payments. */
const ANSWER_TIMEOUT_MS = 180_000;

export const upiCheckerApi = {
  list: async (view: UpiReviewView): Promise<UpiReviewList> => {
    const response = await api.get<UpiReviewList>(`/api/admin/upi-checker?view=${view}`);
    return response.data.data;
  },

  check: async (): Promise<void> => {
    await api.post('/api/admin/upi-checker/check');
  },

  answer: async (ids: string[], answer: 'yes' | 'no'): Promise<UpiAnswerResult> => {
    const response = await api.post<UpiAnswerResult>(
      '/api/admin/upi-checker/answer',
      { ids, answer },
      { timeout: ANSWER_TIMEOUT_MS }
    );
    return response.data.data;
  },

  undo: async (id: string): Promise<void> => {
    await api.post(`/api/admin/upi-checker/${encodeURIComponent(id)}/undo`, undefined, {
      timeout: ANSWER_TIMEOUT_MS,
    });
  },

  setAutoFixPaused: async (paused: boolean): Promise<void> => {
    await api.put('/api/admin/upi-checker/auto-fix', { paused });
  },
};
