import { useState } from "react";
import { useFetcher } from "react-router";
import { Lock, NotebookPen } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { cn, formatRelativeTime } from "~/lib/utils";
import { MAX_NOTE_LENGTH } from "~/lib/notes";
import {
  noteDraft,
  type NoteDraftStatus,
  type SavedNote,
} from "~/modules/lesson-notes";

function StatusText({ status }: { status: NoteDraftStatus }) {
  switch (status.kind) {
    case "saving":
      return <span className="text-muted-foreground">Saving…</span>;
    case "error":
      return <span className="text-destructive">{status.message}</span>;
    case "too-long":
      return (
        <span className="text-destructive">
          Over {MAX_NOTE_LENGTH.toLocaleString("en")} characters
        </span>
      );
    case "unsaved":
      return <span className="text-muted-foreground">Unsaved changes</span>;
    case "cleared":
      return (
        <span className="text-muted-foreground">
          A note can't be empty. Your saved note is unchanged.
        </span>
      );
    case "saved":
      return (
        <span suppressHydrationWarning className="text-muted-foreground">
          Saved {formatRelativeTime(status.updatedAt)}
        </span>
      );
    case "empty":
      return null;
  }
}

function NoteHeader() {
  return (
    <div className="mb-4 flex items-center gap-2">
      <NotebookPen className="size-5 text-primary" />
      <h2 className="text-xl font-semibold">Your notes</h2>
      <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
        <Lock className="size-3" />
        Only you can see these
      </span>
    </div>
  );
}

export function LessonNote({ note }: { note: SavedNote | null }) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [draft, setDraft] = useState(note?.body ?? "");
  const { status, canSave, length, tooLong } = noteDraft({
    draft,
    saved: note,
    isSaving: fetcher.state !== "idle",
    error: fetcher.data?.error,
    maxLength: MAX_NOTE_LENGTH,
  });

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <NoteHeader />

        <fetcher.Form method="post" className="space-y-2">
          <input type="hidden" name="intent" value="save-note" />
          <Textarea
            name="body"
            rows={4}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Jot down what you want to remember from this lesson…"
            aria-label="Your notes"
            className="resize-y"
          />
          <div className="flex items-center gap-3">
            <Button type="submit" size="sm" disabled={!canSave}>
              {status.kind === "saving" ? "Saving..." : "Save note"}
            </Button>
            <span className="text-xs">
              <StatusText status={status} />
            </span>
            <span
              className={cn(
                "ml-auto text-xs",
                tooLong ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {length} / {MAX_NOTE_LENGTH}
            </span>
          </div>
        </fetcher.Form>
      </CardContent>
    </Card>
  );
}
