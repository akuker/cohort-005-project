import { describe, it, expect, beforeEach, vi } from "vitest";
import { createTestDb, seedBaseData, type TestDb } from "~/test/setup";
import * as schema from "~/db/schema";

// The module reads the app's shared connection; point it at a fresh database.
let testDb: TestDb;
vi.mock("~/db", () => ({
  get db() {
    return testDb;
  },
}));

const { getQuizForLesson } = await import("../quiz.server");

// lesson-viewer reads courses and quizzes but owns no way to create them, so
// the fixtures insert the rows the Instructor's tools would have written.
function addLesson(courseId: number, position: number) {
  const mod = testDb
    .insert(schema.modules)
    .values({ courseId, title: `Module ${position}`, position })
    .returning()
    .get();
  return testDb
    .insert(schema.lessons)
    .values({ moduleId: mod.id, title: `Lesson ${position}`, position })
    .returning()
    .get();
}

function addQuiz(lessonId: number) {
  return testDb
    .insert(schema.quizzes)
    .values({ lessonId, title: "Check yourself", passingScore: 0.7 })
    .returning()
    .get();
}

let lessonId: number;
let otherLessonId: number;

beforeEach(() => {
  testDb = createTestDb();
  const { course } = seedBaseData(testDb);
  lessonId = addLesson(course.id, 1).id;
  otherLessonId = addLesson(course.id, 2).id;
});

describe("getQuizForLesson", () => {
  it("returns the quiz when it belongs to the lesson", () => {
    const quiz = addQuiz(lessonId);
    expect(getQuizForLesson(quiz.id, lessonId)).toEqual(quiz);
  });

  it("refuses a quiz that belongs to another lesson", () => {
    const quiz = addQuiz(otherLessonId);
    expect(getQuizForLesson(quiz.id, lessonId)).toBeUndefined();
  });

  it("returns nothing for a quiz that does not exist", () => {
    expect(getQuizForLesson(999, lessonId)).toBeUndefined();
  });
});
