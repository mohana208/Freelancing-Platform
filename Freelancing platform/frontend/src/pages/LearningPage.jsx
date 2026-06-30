import { useState } from "react";
import LoadingBlock from "../components/LoadingBlock";
import { useApp } from "../context/AppContext";

export default function LearningPage() {
  const {
    currentUser,
    courses,
    learningProgress,
    quizAttempts,
    completeCourse,
    updateCourseProgress,
    attemptQuiz,
    certificates,
    loading,
    submitting,
    error
  } = useApp();
  const [quizAnswers, setQuizAnswers] = useState({});
  const [openQuizId, setOpenQuizId] = useState("");

  if (loading || !currentUser) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <LoadingBlock label="Loading learning paths..." />
      </section>
    );
  }

  const beginnerEligible = (currentUser.completedProjects || 0) <= 1;
  const userProgress = learningProgress[currentUser.id] || {};
  const userCertificates = certificates.filter((certificate) => certificate.userId === currentUser.id);
  const userQuizAttempts = quizAttempts.filter((attempt) => attempt.userId === currentUser.id);

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-8 shadow-panel">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-300">Learning Page</p>
        <h1 className="mt-2 text-4xl font-semibold">Courses, quizzes, and certificates</h1>
        <p className="mt-4 max-w-3xl text-slate-300">
          Lesson progress, quiz attempts, and certificate generation are now connected to the backend workflow.
        </p>
        <div className="mt-5 inline-flex rounded-full bg-white/5 px-4 py-2 text-sm text-slate-200">
          {beginnerEligible ? "Beginner learning support active" : "Advanced user mode"}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          {courses.length === 0 ? (
            <p className="text-sm text-slate-400">No data</p>
          ) : (
            courses.map((course) => {
              const progressEntry = userProgress[course.id] || { completedLessons: [], progress: 0, completed: false };
              const progress = progressEntry.progress || 0;
              const completed = progressEntry.completed || false;
              const latestAttempt = userQuizAttempts.find((attempt) => attempt.courseId === course.id);
              const isQuizOpen = openQuizId === course.id;
  
              return (
                <article key={course.id} className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-panel">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-teal-300">{course.level}</p>
                      <h2 className="mt-2 text-2xl font-semibold">{course.title}</h2>
                      <p className="mt-3 text-sm leading-6 text-slate-300">{course.description}</p>
                    </div>
                    <span className="rounded-full bg-white/5 px-3 py-1 text-sm text-slate-300">{course.duration}</span>
                  </div>
  
                  <div className="mt-5 grid gap-3 md:grid-cols-3">
                    {course.lessons.map((lesson) => (
                      <label key={lesson} className="flex items-center gap-3 rounded-2xl bg-white/5 p-4 text-sm text-slate-200">
                        <input
                          type="checkbox"
                          checked={progressEntry.completedLessons?.includes(lesson)}
                          onChange={(event) => {
                            const nextLessons = event.target.checked
                              ? [...(progressEntry.completedLessons || []), lesson]
                              : (progressEntry.completedLessons || []).filter((item) => item !== lesson);
                            updateCourseProgress(course.id, nextLessons);
                          }}
                          className="h-4 w-4 rounded border-white/20 bg-slate-900"
                        />
                        <span>{lesson}</span>
                      </label>
                    ))}
                  </div>
  
                  <div className="mt-5 flex items-center gap-4">
                    <div className="h-2 flex-1 rounded-full bg-white/10">
                      <div className="h-2 rounded-full bg-teal-500" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="text-sm text-slate-300">{progress}%</span>
                  </div>
  
                  {course.quiz?.length ? (
                    <div className="mt-5 rounded-[1.5rem] bg-white/5 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-white">Quiz</p>
                          <p className="mt-1 text-sm text-slate-400">
                            {latestAttempt ? `Last score: ${latestAttempt.percentage}%` : "No quiz attempts yet."}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOpenQuizId(isQuizOpen ? "" : course.id)}
                          className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white"
                        >
                          {isQuizOpen ? "Hide Quiz" : "Attempt Quiz"}
                        </button>
                      </div>
  
                      {isQuizOpen ? (
                        <div className="mt-4 space-y-4">
                          {course.quiz.map((question, questionIndex) => (
                            <div key={question.id || `${course.id}-${questionIndex}`} className="rounded-2xl bg-slate-950/40 p-4">
                              <p className="text-sm font-medium text-white">{question.question}</p>
                              <div className="mt-3 grid gap-2">
                                {question.options.map((option) => {
                                  const answerKey = `${course.id}-${questionIndex}`;
                                  return (
                                    <label key={option} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 text-sm text-slate-200">
                                      <input
                                        type="radio"
                                        name={answerKey}
                                        value={option}
                                        checked={quizAnswers[answerKey] === option}
                                        onChange={(event) => setQuizAnswers((current) => ({ ...current, [answerKey]: event.target.value }))}
                                      />
                                      <span>{option}</span>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() =>
                              attemptQuiz(
                                course.id,
                                course.quiz.map((_, index) => quizAnswers[`${course.id}-${index}`] || "")
                              )
                            }
                            className="rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
                          >
                            {submitting ? "Submitting..." : "Submit Quiz"}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
  
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-slate-400">
                      {completed ? "All lessons completed. Certificate can now be generated." : "Finish every lesson to unlock the certificate."}
                    </p>
                    <button
                      onClick={() => completeCourse(course.id)}
                      disabled={submitting || !completed}
                      className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
                    >
                      Complete + Generate Certificate
                    </button>
                  </div>
                </article>
              );
            })
          )}
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-panel">
            <h2 className="text-2xl font-semibold">Quiz attempts</h2>
            <div className="mt-5 space-y-3">
              {userQuizAttempts.length ? (
                userQuizAttempts.map((attempt) => {
                  const course = courses.find((item) => item.id === attempt.courseId);
                  return (
                    <div key={attempt.id} className="rounded-3xl bg-white/5 p-4">
                      <p className="font-semibold">{course?.title || "Course quiz"}</p>
                      <p className="mt-1 text-sm text-slate-300">
                        {attempt.score}/{attempt.totalQuestions} correct · {attempt.percentage}%
                      </p>
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">
                        {attempt.passed ? "Passed" : "Needs improvement"}
                      </p>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-slate-400">No quiz attempts recorded yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-panel">
            <h2 className="text-2xl font-semibold">Certificates</h2>
            <div className="mt-5 space-y-4">
              {userCertificates.length ? (
                userCertificates.map((certificate) => (
                  <div key={certificate.id} className="rounded-[2rem] border border-amber-400/20 bg-amber-400/10 p-5">
                    <p className="text-xs uppercase tracking-[0.22em] text-amber-200">Certificate</p>
                    <h3 className="mt-3 text-xl font-semibold">{certificate.title}</h3>
                    <p className="mt-2 text-sm text-slate-200">{currentUser.name}</p>
                    <p className="mt-1 text-sm text-slate-300">
                      Issued {new Date(certificate.issuedAt).toLocaleDateString("en-IN")}
                    </p>
                    {certificate.certificateNumber ? (
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-amber-100">
                        {certificate.certificateNumber}
                      </p>
                    ) : null}
                    {certificate.downloadUrl ? (
                      <a
                        href={certificate.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-amber-200"
                      >
                        View / Download
                      </a>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400">No certificates generated yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
