export {
  getCourseWithDetails,
  getLessonById,
  getModuleById,
  getUserById,
  getLessonProgress,
  getLessonProgressForCourse,
  markLessonComplete,
  markLessonInProgress,
  getLastWatchPosition,
  calculateWatchProgress,
  getCourseForLesson,
  flattenCourseLessons,
  type FlatLesson,
} from "./lib/course";
export {
  getCommentById,
  getLessonThread,
  renderThread,
  type CommentAuthor,
  type ThreadComment,
} from "./lib/thread";
export {
  getQuizByLessonId,
  getQuizWithQuestions,
  getBestAttempt,
  calculateGrade,
  computeResult,
  type QuestionResult,
} from "./lib/quiz";
