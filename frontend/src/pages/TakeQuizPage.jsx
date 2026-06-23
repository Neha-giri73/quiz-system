import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { startQuizApi, submitAnswerApi } from '../api/index';
import './TakeQuizPage.css';

const QUESTION_TIMER_SECONDS = 60;

const difficultyClasses = {
  EASY: 'difficulty-easy',
  MEDIUM: 'difficulty-medium',
  HARD: 'difficulty-hard',
};

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export default function TakeQuizPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [attemptId, setAttemptId] = useState(null);
  const [quizTitle, setQuizTitle] = useState('Quiz');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentQuestionNum, setCurrentQuestionNum] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [correctOptionId, setCorrectOptionId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isCorrect, setIsCorrect] = useState(false);
  const [currentDifficultyLevel, setCurrentDifficultyLevel] = useState('MEDIUM');
  const [quizTimeLeft, setQuizTimeLeft] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIMER_SECONDS);
  const [loading, setLoading] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [completedScore, setCompletedScore] = useState(0);

  const questionTimer = useRef(null);
  const overallTimer = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const loadAttempt = async () => {
      setLoading(true);
      try {
        const response = await startQuizApi(quizId);
        const data = response?.data?.data;
        if (!data) throw new Error('Unable to start quiz attempt');

        if (!isMounted) return;
        setAttemptId(data.id);
        setQuizTitle(data.quizTitle || 'Quiz');
        setCurrentQuestion(data.currentQuestion || null);
        setCurrentQuestionNum(1);
        setTotalQuestions(data.totalQuestions || 0);
        setCurrentDifficultyLevel(data.currentDifficulty || 'MEDIUM');
        setQuizTimeLeft((data.timeLimit || 0) * 60);
        setTimeLeft(QUESTION_TIMER_SECONDS);
        setIsComplete(false);
        setShowFeedback(false);
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Failed to start quiz');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAttempt();
    return () => { isMounted = false; };
  }, [quizId]);

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (!isComplete && attemptId) {
        event.preventDefault();
        event.returnValue = 'Quiz in progress. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [attemptId, isComplete]);

  useEffect(() => {
    if (isComplete || loading || !attemptId) return;
    if (overallTimer.current) clearInterval(overallTimer.current);
    overallTimer.current = setInterval(() => {
      setQuizTimeLeft((time) => {
        if (time <= 1) { clearInterval(overallTimer.current); handleAutoSubmit(); return 0; }
        return time - 1;
      });
    }, 1000);
    return () => clearInterval(overallTimer.current);
  }, [attemptId, isComplete, loading]);

  useEffect(() => {
    if (isComplete || loading || !currentQuestion) return;
    if (questionTimer.current) clearInterval(questionTimer.current);
    setTimeLeft(QUESTION_TIMER_SECONDS);
    questionTimer.current = setInterval(() => {
      setTimeLeft((time) => {
        if (time <= 1) { clearInterval(questionTimer.current); handleSubmit(true); return 0; }
        return time - 1;
      });
    }, 1000);
    return () => clearInterval(questionTimer.current);
  }, [currentQuestion, isComplete, loading]);

  const progressPercent = useMemo(() => {
    if (!totalQuestions) return 0;
    return Math.min(100, Math.round((currentQuestionNum / totalQuestions) * 100));
  }, [currentQuestionNum, totalQuestions]);

  const isTimerUrgent = quizTimeLeft > 0 && quizTimeLeft < 60;

  const handleAnswerSelect = (optionId) => {
    if (isSubmitting || showFeedback) return;
    setSelectedOption(optionId);
  };

  const completeAttempt = (data) => {
    setIsComplete(true);
    setShowFeedback(true);
    setFeedbackMessage(data.feedbackMessage || 'Quiz complete!');
    setExplanation(data.explanation || 'Great work finishing the quiz.');
    setIsCorrect(data.isCorrect || false);
    setCurrentDifficultyLevel(data.nextDifficulty || currentDifficultyLevel);
    setCompletedScore(data.scorePercentage || Math.round((currentQuestionNum / totalQuestions) * 100));
    clearInterval(questionTimer.current);
    clearInterval(overallTimer.current);
  };

  const handleSubmit = async (autoSubmitted = false) => {
    if (isSubmitting || isComplete || !currentQuestion || !attemptId) return;
    if (!selectedOption && !autoSubmitted) { toast.info('Select an answer before submitting.'); return; }

    setIsSubmitting(true);
    try {
      const response = await submitAnswerApi(attemptId, {
        questionId: currentQuestion.id,
        selectedOptionId: selectedOption || null,
        timeTakenSeconds: QUESTION_TIMER_SECONDS - timeLeft,
      });
      const data = response?.data?.data;
      if (!data) throw new Error('No answer response received');

      setIsCorrect(data.isCorrect);
      setFeedbackMessage(data.feedbackMessage || 'Answer submitted.');
      setExplanation(data.explanation || '');
      setCorrectOptionId(data.correctOptionId || null);
      setCurrentDifficultyLevel(data.nextDifficulty || currentDifficultyLevel);
      setShowFeedback(true);

      if (data.isComplete) {
        completeAttempt(data);
        return;
      }

      setCurrentQuestion(data.nextQuestion || null);
      setCurrentQuestionNum((n) => n + 1);
      setSelectedOption(null);
      setCorrectOptionId(null);
      setTimeLeft(QUESTION_TIMER_SECONDS);
      setShowFeedback(true);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Failed to submit answer');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAutoSubmit = async () => {
    if (isComplete || isSubmitting) return;
    clearInterval(overallTimer.current);
    clearInterval(questionTimer.current);
    if (currentQuestion && attemptId) {
      try {
        await submitAnswerApi(attemptId, {
          questionId: currentQuestion.id,
          selectedOptionId: selectedOption || null,
          timeTakenSeconds: QUESTION_TIMER_SECONDS - timeLeft,
        });
      } catch (_) { /* ignore — backend will force-complete on getResult */ }
    }
    toast.warning('Time expired. Viewing your results...');
    if (attemptId) navigate(`/quiz/${quizId}/result/${attemptId}`);
  };

  const handleViewResults = () => navigate(`/quiz/${quizId}/result/${attemptId}`);

  if (loading) {
    return (
      <main className="take-quiz-page loading-screen">
        <div className="loading-card glass-card"><h2>Preparing your quiz...</h2></div>
      </main>
    );
  }

  if (!currentQuestion && !isComplete) {
    return (
      <main className="take-quiz-page loading-screen">
        <div className="loading-card glass-card"><h2>Waiting for the next question...</h2></div>
      </main>
    );
  }

  return (
    <main className="take-quiz-page">
      <div className="quiz-shell glass-card">
        <header className="quiz-topbar">
          <div className="topbar-left">Question {currentQuestionNum} of {totalQuestions}</div>
          <div className="topbar-center">{quizTitle}</div>
          <div className={`topbar-right ${isTimerUrgent ? 'timer-urgent' : ''}`}>{formatTime(quizTimeLeft)}</div>
        </header>

        <div className="quiz-progress">
          <div className="quiz-progress__meter" style={{ width: `${progressPercent}%` }} />
        </div>

        <section className="question-card">
          <div className="question-header">
            <span className={`difficulty-badge ${difficultyClasses[currentDifficultyLevel] || ''}`}>{currentDifficultyLevel}</span>
            <div className="question-timer">{formatTime(timeLeft)}</div>
          </div>

          <div className="question-text">{currentQuestion?.questionText}</div>
          {currentQuestion?.imageUrl && (
            <div className="question-image">
              <img src={currentQuestion.imageUrl} alt="Question visual aid" />
            </div>
          )}

          <div className="options-grid">
            {currentQuestion?.options?.map((option) => {
              const isSelected = option.id === selectedOption;
              const isCorrectOption = showFeedback && option.id === correctOptionId;
              const isWrongSelection = showFeedback && isSelected && option.id !== correctOptionId;
              const optionClass = [
                'option-button',
                isSelected ? 'selected' : '',
                showFeedback ? 'answered' : '',
                isCorrectOption ? 'correct' : '',
                isWrongSelection ? 'wrong' : '',
              ].filter(Boolean).join(' ');

              return (
                <button
                  key={option.id}
                  type="button"
                  className={optionClass}
                  onClick={() => handleAnswerSelect(option.id)}
                  disabled={showFeedback || isSubmitting}
                >
                  <span>{option.optionText}</span>
                  {showFeedback && (isCorrectOption || isWrongSelection) && (
                    <span className="option-icon">{isCorrectOption ? '✓' : '✗'}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="quiz-actions">
            <button
              type="button"
              className="primary-button quiz-submit"
              onClick={() => {
                if (showFeedback) {
                  if (isComplete) {
                    handleViewResults();
                  } else {
                    setShowFeedback(false);
                    setSelectedOption(null);
                    setCorrectOptionId(null);
                    setTimeLeft(QUESTION_TIMER_SECONDS);
                  }
                } else {
                  handleSubmit();
                }
              }}
              disabled={isSubmitting || (!selectedOption && !showFeedback)}
            >
              {showFeedback ? (isComplete ? 'View Full Results →' : 'Next Question →') : 'Submit Answer'}
            </button>
          </div>
        </section>

        {showFeedback && (
          <aside className="feedback-panel">
            <div className="feedback-status">
              <strong>{isCorrect ? 'Correct!' : 'Not quite yet'}</strong>
              <span>{feedbackMessage}</span>
            </div>
            <div className="feedback-detail">
              <p>{explanation || 'Here\'s what the AI learned from your answer.'}</p>
              <p className="difficulty-update">Difficulty adjusted to {currentDifficultyLevel}</p>
            </div>
          </aside>
        )}

        {isComplete && (
          <div className="completion-panel">
            <div className="completion-badge">Quiz Complete! 🎉</div>
            <p className="completion-score">You scored {completedScore}%</p>
            <button type="button" className="primary-button" onClick={handleViewResults}>
              View Full Results →
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
