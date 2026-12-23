import type { LedgerJournalEntry, LedgerLine } from "@/types/financial";

export function assertBalanced(lines: LedgerLine[]): boolean {
  const debit = lines.reduce((s, l) => s + l.debitCents, 0);
  const credit = lines.reduce((s, l) => s + l.creditCents, 0);
  return debit === credit && debit > 0;
}

export function createJournal(
  id: string,
  description: string,
  referenceId: string,
  lines: LedgerLine[],
  postedAt: string,
): LedgerJournalEntry {
  if (!assertBalanced(lines)) {
    throw new Error(`Unbalanced journal ${id}`);
  }
  return {
    id,
    description,
    referenceId,
    postedAt,
    demo: true,
    lines,
  };
}

export function line(
  account: LedgerLine["account"],
  debitCents: number,
  creditCents: number,
): LedgerLine {
  return { account, debitCents, creditCents };
}