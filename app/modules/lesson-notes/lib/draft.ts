export type SavedNote = { body: string; updatedAt: string };

export type NoteDraftInput = {
  draft: string;
  saved: SavedNote | null;
  isSaving: boolean;
  error: string | undefined;
  maxLength: number;
};

export type NoteDraftStatus =
  | { kind: "saving" }
  | { kind: "error"; message: string }
  | { kind: "too-long" }
  | { kind: "unsaved" }
  | { kind: "cleared" }
  | { kind: "saved"; updatedAt: string }
  | { kind: "empty" };

export type NoteDraft = {
  status: NoteDraftStatus;
  canSave: boolean;
  length: number;
  tooLong: boolean;
};

type DraftFacts = { tooLong: boolean; changed: boolean; blank: boolean };

function statusOf(
  input: NoteDraftInput,
  { tooLong, changed, blank }: DraftFacts
): NoteDraftStatus {
  if (input.isSaving) return { kind: "saving" };
  if (input.error) return { kind: "error", message: input.error };
  if (tooLong) return { kind: "too-long" };
  // The server refuses an empty note, so clearing the box cannot be saved.
  if (changed && blank) return { kind: "cleared" };
  if (changed) return { kind: "unsaved" };
  if (input.saved) return { kind: "saved", updatedAt: input.saved.updatedAt };
  return { kind: "empty" };
}

export function describeDraft(input: NoteDraftInput): NoteDraft {
  // Measure and compare what the server will store: it trims the body.
  const body = input.draft.trim();
  const length = body.length;
  const tooLong = length > input.maxLength;
  const blank = length === 0;
  const changed = input.saved ? body !== input.saved.body : !blank;
  const status = statusOf(input, { tooLong, changed, blank });

  return {
    status,
    canSave: !input.isSaving && !blank && !tooLong && changed,
    length,
    tooLong,
  };
}
