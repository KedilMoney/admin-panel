'use client';

import { useState } from 'react';
import { Check, Loader2, Pause, Play, Undo2, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useAnswerUpiReviews,
  useSetAutoFixPaused,
  useStartUpiCheck,
  useUndoUpiReview,
  useUpiReviews,
} from '@/lib/hooks/useUpiChecker';
import type { UpiReview, UpiReviewList, UpiReviewView } from '@/types';

const PAGE_SIZE = 25;

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

function errorText(error: unknown): string {
  const response = (error as { response?: { data?: { message?: string } } } | null)?.response;
  return response?.data?.message ?? (error instanceof Error ? error.message : 'Request failed');
}

function yesDoes(row: UpiReview): string {
  if (row.action === 'move') return `Moves it to ${row.isPerson ? 'a private record for ' : ''}${row.bankName}`;
  return `Takes it off ${row.shopName}`;
}

function historyBadge(row: UpiReview) {
  if (row.status === 'kept') return <Badge variant="secondary">No, kept</Badge>;
  if (row.status === 'undone') return <Badge variant="warning">Undone</Badge>;
  if (row.status === 'cleared') return <Badge variant="outline">AI: looks right</Badge>;
  if (row.disputedAt) return <Badge variant="destructive">Fixed, a user disagreed</Badge>;
  return <Badge variant="success">{row.fixedAlone ? 'Fixed automatically' : 'Yes, fixed'}</Badge>;
}

function RuleTrustPanel({ data }: { data: UpiReviewList }) {
  const setPaused = useSetAutoFixPaused();
  const { minAnswers, minRight } = data.trust;
  return (
    <div className="rounded-lg border border-[var(--border)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">
            Automatic fixing {data.autoFixPaused ? '(paused)' : ''}
          </h3>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Starts for a type after {minAnswers} answers with {Math.round(minRight * 100)}% Yes. An
            undo counts as a No.
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          disabled={setPaused.isPending}
          onClick={() => setPaused.mutate(!data.autoFixPaused)}
        >
          {data.autoFixPaused ? <Play className="mr-2 h-4 w-4" /> : <Pause className="mr-2 h-4 w-4" />}
          {data.autoFixPaused ? 'Resume' : 'Pause'}
        </Button>
      </div>
      {setPaused.error ? (
        <p className="mt-2 text-sm text-red-700 dark:text-red-400">{errorText(setPaused.error)}</p>
      ) : null}
      {data.rules.length > 0 ? (
        <ul className="mt-3 space-y-2 text-sm">
          {data.rules.map((rule) => (
            <li key={rule.key} className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{rule.label}</span>
              <span className="text-[var(--muted-foreground)]">
                {rule.answers} of {minAnswers} answers, {rule.right} right
              </span>
              {rule.fixesAlone ? (
                <Badge variant={data.autoFixPaused ? 'secondary' : 'success'}>
                  {data.autoFixPaused ? 'Paused' : 'Fixes on its own'}
                </Badge>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function UpiCheckerWorkspace() {
  const [view, setView] = useState<UpiReviewView>('open');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const reviews = useUpiReviews(view);
  const startCheck = useStartUpiCheck();
  const answer = useAnswerUpiReviews();
  const undo = useUndoUpiReview();

  const data = reviews.data;
  const items = data?.items ?? [];
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const rows = items.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const picked = rows.filter((row) => selected.includes(row.id)).map((row) => row.id);
  const isSaving = answer.isPending || undo.isPending;

  const run = async (work: () => Promise<string>) => {
    setMessage(null);
    setFailure(null);
    try {
      setMessage(await work());
    } catch (error) {
      setFailure(errorText(error));
    }
  };

  const sendAnswer = (ids: string[], value: 'yes' | 'no') =>
    run(async () => {
      const result = await answer.mutateAsync({ ids, answer: value });
      setSelected([]);
      if (result.errors.length > 0) {
        setFailure(result.errors.map((entry) => entry.message).join(' '));
      }
      return value === 'yes'
        ? `Fixed ${plural(result.done, 'UPI ID')} and ${plural(result.paymentsFixed, 'payment')}.`
        : `Kept ${plural(result.done, 'UPI ID')}. You won't be asked again.`;
    });

  const goTo = (nextPage: number) => {
    setPage(nextPage);
    setSelected([]);
  };

  const show = (nextView: UpiReviewView) => {
    setView(nextView);
    goTo(0);
    setMessage(null);
    setFailure(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">UPI IDs on the wrong shop</h2>
          <p className="mt-1 max-w-2xl text-sm text-[var(--muted-foreground)]">
            Is the UPI ID on the wrong shop? Yes fixes it and its past payments, but never a category
            a user set. No keeps it and never asks again.
          </p>
          <p className="mt-2 text-xs text-[var(--muted-foreground)]">
            Checks every night at 10:00 PM IST.
            {data?.lastRunAt ? ` Last check: ${new Date(data.lastRunAt).toLocaleString()}.` : ''}
            {data?.lastError ? ` Last check failed: ${data.lastError}` : ''}
          </p>
        </div>
        <Button
          onClick={() =>
            run(async () => {
              await startCheck.mutateAsync();
              return 'Check started. The list updates when it is done.';
            })
          }
          disabled={startCheck.isPending || data?.isRunning}
        >
          {data?.isRunning ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Play className="mr-2 h-4 w-4" />
          )}
          {data?.isRunning ? 'Checking…' : 'Check now'}
        </Button>
      </div>

      {data ? <RuleTrustPanel data={data} /> : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={view === 'open' ? 'secondary' : 'ghost'} onClick={() => show('open')}>
          To review{data ? ` (${data.openCount})` : ''}
        </Button>
        <Button
          size="sm"
          variant={view === 'history' ? 'secondary' : 'ghost'}
          onClick={() => show('history')}
        >
          History
        </Button>
        {picked.length > 0 ? (
          <div className="ml-auto flex flex-wrap items-center gap-2 text-sm">
            <span>{picked.length} selected</span>
            <Button size="sm" disabled={isSaving} onClick={() => sendAnswer(picked, 'yes')}>
              Yes to all
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={isSaving}
              onClick={() => sendAnswer(picked, 'no')}
            >
              No to all
            </Button>
          </div>
        ) : null}
      </div>

      {failure || reviews.error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-400"
        >
          {failure ?? errorText(reviews.error)}
        </div>
      ) : null}
      {message ? (
        <div
          role="status"
          className="rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-700 dark:text-green-400"
        >
          {message}
        </div>
      ) : null}

      {reviews.isLoading ? (
        <p className="text-sm text-[var(--muted-foreground)]">Loading…</p>
      ) : rows.length === 0 ? (
        reviews.error ? null : (
          <p className="text-sm text-[var(--muted-foreground)]">
            {view === 'history'
              ? 'No answers yet.'
              : data?.lastRunAt
                ? 'Nothing to review.'
                : 'No check has run yet. Press Check now.'}
          </p>
        )
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              {view === 'open' ? (
                <TableHead className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Select this page"
                    checked={picked.length === rows.length}
                    onChange={(event) =>
                      setSelected(event.target.checked ? rows.map((row) => row.id) : [])
                    }
                  />
                </TableHead>
              ) : null}
              <TableHead>Shop</TableHead>
              <TableHead>UPI ID</TableHead>
              <TableHead>Bank shows</TableHead>
              <TableHead>Why</TableHead>
              <TableHead>{view === 'open' ? 'Sure?' : 'Result'}</TableHead>
              <TableHead>{view === 'open' ? 'Wrong shop?' : ''}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                {view === 'open' ? (
                  <TableCell>
                    <input
                      type="checkbox"
                      aria-label={`Select ${row.upiId}`}
                      checked={selected.includes(row.id)}
                      onChange={(event) =>
                        setSelected((previous) =>
                          event.target.checked
                            ? [...previous, row.id]
                            : previous.filter((id) => id !== row.id)
                        )
                      }
                    />
                  </TableCell>
                ) : null}
                <TableCell className="font-medium">{row.shopName}</TableCell>
                <TableCell>
                  <span className="break-all font-mono text-xs">{row.upiId}</span>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {plural(row.payments, 'payment')}, {plural(row.users, 'user')}
                  </p>
                </TableCell>
                <TableCell>{row.bankName ?? '-'}</TableCell>
                <TableCell className="min-w-64 max-w-md">
                  {row.reason}
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {row.judgedByAi ? 'AI · ' : ''}Yes: {yesDoes(row)}
                  </p>
                </TableCell>
                {view === 'open' ? (
                  <>
                    <TableCell>{Math.round(row.confidence * 100)}%</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          disabled={isSaving}
                          aria-label={`Yes, ${row.upiId} is on the wrong shop`}
                          onClick={() => sendAnswer([row.id], 'yes')}
                        >
                          <Check className="mr-1 h-4 w-4" />
                          Yes
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isSaving}
                          aria-label={`No, ${row.upiId} is right`}
                          onClick={() => sendAnswer([row.id], 'no')}
                        >
                          <X className="mr-1 h-4 w-4" />
                          No
                        </Button>
                      </div>
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell>
                      {historyBadge(row)}
                      <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                        {row.decidedAt ? new Date(row.decidedAt).toLocaleDateString() : ''}
                        {row.status === 'fixed' ? ` · ${plural(row.paymentsFixed, 'payment')}` : ''}
                      </p>
                    </TableCell>
                    <TableCell>
                      {row.status === 'fixed' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isSaving}
                          aria-label={`Undo ${row.upiId}`}
                          onClick={() =>
                            run(async () => {
                              await undo.mutateAsync(row.id);
                              return `Put ${row.upiId} back on ${row.shopName}.`;
                            })
                          }
                        >
                          <Undo2 className="mr-1 h-4 w-4" />
                          Undo
                        </Button>
                      ) : null}
                    </TableCell>
                  </>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {pageCount > 1 ? (
        <div className="flex items-center gap-3 text-sm">
          <Button size="sm" variant="outline" disabled={currentPage === 0} onClick={() => goTo(currentPage - 1)}>
            Previous
          </Button>
          <span>
            Page {currentPage + 1} of {pageCount}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={currentPage >= pageCount - 1}
            onClick={() => goTo(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
