import { useEffect, useMemo, useState } from 'react';
import { LESSONS_BY_SKILL, LESSON_MAP, QUESTION_LOOKUP } from './data/registry';
import { Sidebar } from './features/layout/Sidebar';
import { Topbar } from './features/layout/Topbar';
import { LessonView } from './features/practice/LessonView';
import { ReviewView } from './features/practice/ReviewView';
import { SkillPlaceholder } from './features/practice/SkillPlaceholder';
import type { Lesson, SkillId, StudyProgress } from './types';
import { loadProgress, saveProgress } from './utils/storage';

export function App() {
  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());
  const [openAnswers, setOpenAnswers] = useState<Record<string, boolean>>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const wrongSet = useMemo(() => new Set(progress.wrongIds), [progress.wrongIds]);
  const bookmarkedSet = useMemo(() => new Set(progress.bookmarkedIds), [progress.bookmarkedIds]);

  const reviewCount = useMemo(() => {
    const merged = new Set<string>([...progress.wrongIds, ...progress.bookmarkedIds]);
    return Array.from(merged).filter((id) => Boolean(QUESTION_LOOKUP[id])).length;
  }, [progress.wrongIds, progress.bookmarkedIds]);

  const activeSkillLessons = LESSONS_BY_SKILL[progress.activeSkill];

  const activeLesson = useMemo(() => {
    if (progress.isReviewOpen || activeSkillLessons.length === 0) return null;
    const savedId = progress.lastLessonBySkill[progress.activeSkill];
    if (savedId && LESSON_MAP[savedId]?.skill === progress.activeSkill) {
      return LESSON_MAP[savedId];
    }
    return activeSkillLessons[0] ?? null;
  }, [progress.isReviewOpen, progress.activeSkill, progress.lastLessonBySkill, activeSkillLessons]);

  const activeLessonIndex = useMemo(() => {
    if (!activeLesson) return -1;
    return activeSkillLessons.findIndex((item) => item.id === activeLesson.id);
  }, [activeLesson, activeSkillLessons]);

  const handleSelectSkill = (skill: SkillId) => {
    const lessons = LESSONS_BY_SKILL[skill];
    setProgress((prev) => ({
      ...prev,
      activeSkill: skill,
      isReviewOpen: false,
      lastLessonBySkill: {
        ...prev.lastLessonBySkill,
        [skill]: prev.lastLessonBySkill[skill] ?? lessons[0]?.id,
      },
    }));
    setOpenAnswers({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLesson = (lessonId: string) => {
    const target = LESSON_MAP[lessonId];
    if (!target) return;
    setProgress((prev) => ({
      ...prev,
      activeSkill: target.skill,
      isReviewOpen: false,
      lastLessonBySkill: {
        ...prev.lastLessonBySkill,
        [target.skill]: target.id,
      },
    }));
    setOpenAnswers({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReview = () => {
    setProgress((prev) => ({ ...prev, isReviewOpen: true }));
    setOpenAnswers({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFurigana = () => {
    setProgress((prev) => ({ ...prev, showFurigana: !prev.showFurigana }));
  };

  const handleToggleFocusMode = () => {
    setProgress((prev) => ({ ...prev, focusMode: !prev.focusMode }));
  };

  const handleSelectOption = (questionId: string, optionNumber: number) => {
    const lookup = QUESTION_LOOKUP[questionId];
    if (!lookup) return;
    const isCorrect = lookup.question.correctOption === optionNumber;

    setProgress((prev) => {
      const nextWrongIds =
        !isCorrect && !prev.wrongIds.includes(questionId)
          ? [...prev.wrongIds, questionId]
          : prev.wrongIds;

      return {
        ...prev,
        answers: { ...prev.answers, [questionId]: optionNumber },
        wrongIds: nextWrongIds,
      };
    });
  };

  const handleToggleAnswer = (questionId: string) => {
    setOpenAnswers((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleToggleAllLessonAnswers = () => {
    if (!activeLesson) return;
    const ids = activeLesson.questions.map((q) => q.id);
    const allOpen = ids.every((id) => Boolean(openAnswers[id]));
    if (allOpen) {
      setOpenAnswers({});
    } else {
      const next: Record<string, boolean> = {};
      for (const id of ids) next[id] = true;
      setOpenAnswers(next);
    }
  };

  const handleToggleAllVisibleReviewAnswers = (visibleIds: string[]) => {
    const allOpen = visibleIds.length > 0 && visibleIds.every((id) => Boolean(openAnswers[id]));
    if (allOpen) {
      setOpenAnswers({});
    } else {
      const next: Record<string, boolean> = {};
      for (const id of visibleIds) next[id] = true;
      setOpenAnswers(next);
    }
  };

  const handleToggleBookmark = (questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(questionId);
      const nextBookmarked = exists
        ? prev.bookmarkedIds.filter((id) => id !== questionId)
        : [...prev.bookmarkedIds, questionId];
      return { ...prev, bookmarkedIds: nextBookmarked };
    });
  };

  const handleMarkMastered = (questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      wrongIds: prev.wrongIds.filter((id) => id !== questionId),
    }));
  };

  const handleResetLesson = (lesson: Lesson) => {
    const idsToClear = new Set(lesson.questions.map((q) => q.id));

    setProgress((prev) => {
      const nextAnswers = { ...prev.answers };
      for (const id of idsToClear) delete nextAnswers[id];
      return { ...prev, answers: nextAnswers };
    });

    setOpenAnswers((prev) => {
      const next = { ...prev };
      for (const id of idsToClear) delete next[id];
      return next;
    });
  };

  const handlePrevLesson = () => {
    if (activeLessonIndex > 0) {
      handleSelectLesson(activeSkillLessons[activeLessonIndex - 1].id);
    }
  };

  const handleNextLesson = () => {
    if (activeLessonIndex >= 0 && activeLessonIndex < activeSkillLessons.length - 1) {
      handleSelectLesson(activeSkillLessons[activeLessonIndex + 1].id);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeSkill={progress.activeSkill}
        activeLessonId={activeLesson?.id}
        isReviewOpen={progress.isReviewOpen}
        answers={progress.answers}
        reviewCount={reviewCount}
        isOpen={isSidebarOpen}
        onSelectSkill={handleSelectSkill}
        onSelectLesson={handleSelectLesson}
        onOpenReview={handleOpenReview}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="main-area">
        <Topbar
          activeSkill={progress.activeSkill}
          activeLesson={activeLesson}
          isReviewOpen={progress.isReviewOpen}
          showFurigana={progress.showFurigana}
          onOpenMenu={() => setIsSidebarOpen(true)}
          onToggleFurigana={handleToggleFurigana}
          onSelectSkill={handleSelectSkill}
        />

        <main className="content-wrap">
          {progress.isReviewOpen ? (
            <ReviewView
              wrongIds={progress.wrongIds}
              bookmarkedIds={progress.bookmarkedIds}
              answers={progress.answers}
              showFurigana={progress.showFurigana}
              focusMode={progress.focusMode}
              openAnswers={openAnswers}
              onSelectOption={handleSelectOption}
              onToggleAnswer={handleToggleAnswer}
              onToggleAllVisibleAnswers={handleToggleAllVisibleReviewAnswers}
              onToggleFocusMode={handleToggleFocusMode}
              onToggleBookmark={handleToggleBookmark}
              onMarkMastered={handleMarkMastered}
            />
          ) : activeLesson ? (
            <LessonView
              lesson={activeLesson}
              lessonIndex={activeLessonIndex}
              totalLessons={activeSkillLessons.length}
              showFurigana={progress.showFurigana}
              focusMode={progress.focusMode}
              answers={progress.answers}
              bookmarkedSet={bookmarkedSet}
              wrongSet={wrongSet}
              openAnswers={openAnswers}
              onSelectOption={handleSelectOption}
              onToggleAnswer={handleToggleAnswer}
              onToggleAllAnswers={handleToggleAllLessonAnswers}
              onToggleFocusMode={handleToggleFocusMode}
              onToggleBookmark={handleToggleBookmark}
              onResetLesson={handleResetLesson}
              onPrevLesson={handlePrevLesson}
              onNextLesson={handleNextLesson}
            />
          ) : (
            <SkillPlaceholder
              skill={progress.activeSkill}
              onBackToGrammar={() => handleSelectSkill('grammar')}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
