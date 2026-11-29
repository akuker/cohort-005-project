import {
  describeDraft,
  type NoteDraft,
  type NoteDraftInput,
} from "./lib/draft";

export type {
  NoteDraft,
  NoteDraftInput,
  NoteDraftStatus,
  SavedNote,
} from "./lib/draft";

/**
 * What the lesson note editor should say about the Student's draft, and
 * whether its Save button should be enabled.
 */
export function noteDraft(input: NoteDraftInput): NoteDraft {
  return describeDraft(input);
}
