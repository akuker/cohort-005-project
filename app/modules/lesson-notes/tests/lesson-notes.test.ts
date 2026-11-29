import { describe, it, expect } from "vitest";
import { noteDraft, type NoteDraftInput } from "../index";

const saved = {
  body: "Result types beat exceptions",
  updatedAt: "2026-11-01T10:00:00.000Z",
};

function input(overrides: Partial<NoteDraftInput>): NoteDraftInput {
  return {
    draft: "",
    saved: null,
    isSaving: false,
    error: undefined,
    maxLength: 20,
    ...overrides,
  };
}

describe("noteDraft", () => {
  it("is empty and unsavable with no note and no draft", () => {
    expect(noteDraft(input({}))).toEqual({
      status: { kind: "empty" },
      canSave: false,
      length: 0,
      tooLong: false,
    });
  });

  it("treats whitespace with no saved note as empty", () => {
    const result = noteDraft(input({ draft: "   " }));
    expect(result.status).toEqual({ kind: "empty" });
    expect(result.canSave).toBe(false);
  });

  it("flags a new draft as unsaved and savable", () => {
    const result = noteDraft(input({ draft: "first thought" }));
    expect(result.status).toEqual({ kind: "unsaved" });
    expect(result.canSave).toBe(true);
    expect(result.length).toBe(13);
  });

  it("reports the saved note when the draft matches it", () => {
    const result = noteDraft(
      input({ draft: saved.body, saved, maxLength: 100 })
    );
    expect(result.status).toEqual({
      kind: "saved",
      updatedAt: saved.updatedAt,
    });
    expect(result.canSave).toBe(false);
  });

  it("treats a draft that differs only by surrounding whitespace as saved", () => {
    // The server trims the body it stores, so "hello\n" saves as "hello".
    const result = noteDraft(
      input({ draft: `  ${saved.body}\n`, saved, maxLength: 100 })
    );
    expect(result.status).toEqual({
      kind: "saved",
      updatedAt: saved.updatedAt,
    });
    expect(result.canSave).toBe(false);
  });

  it("does not count surrounding whitespace toward the limit", () => {
    const result = noteDraft(input({ draft: ` ${"a".repeat(20)}\n` }));
    expect(result.tooLong).toBe(false);
    expect(result.length).toBe(20);
    expect(result.canSave).toBe(true);
  });

  it("flags an edit to the saved note as unsaved", () => {
    const result = noteDraft(
      input({ draft: `${saved.body}!`, saved, maxLength: 100 })
    );
    expect(result.status).toEqual({ kind: "unsaved" });
    expect(result.canSave).toBe(true);
  });

  it("says a cleared note cannot be saved", () => {
    const result = noteDraft(input({ draft: "  ", saved, maxLength: 100 }));
    expect(result.status).toEqual({ kind: "cleared" });
    expect(result.canSave).toBe(false);
  });

  it("allows a draft exactly at the limit", () => {
    const result = noteDraft(input({ draft: "a".repeat(20) }));
    expect(result.tooLong).toBe(false);
    expect(result.canSave).toBe(true);
  });

  it("refuses a draft over the limit", () => {
    const result = noteDraft(input({ draft: "a".repeat(21) }));
    expect(result).toEqual({
      status: { kind: "too-long" },
      canSave: false,
      length: 21,
      tooLong: true,
    });
  });

  it("shows the server's error ahead of the draft's state", () => {
    const result = noteDraft(input({ draft: "a".repeat(21), error: "Nope" }));
    expect(result.status).toEqual({ kind: "error", message: "Nope" });
  });

  it("can retry after an error", () => {
    expect(noteDraft(input({ draft: "retry", error: "Nope" })).canSave).toBe(
      true
    );
  });

  it("shows saving above everything and blocks a second save", () => {
    const result = noteDraft(
      input({ draft: "new", isSaving: true, error: "Nope" })
    );
    expect(result.status).toEqual({ kind: "saving" });
    expect(result.canSave).toBe(false);
  });
});
