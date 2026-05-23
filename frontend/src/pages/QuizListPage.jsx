import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getQuizzesApi } from '../api/index';
import './QuizListPage.css';

const difficultyStyles = {
  EASY: 'badge-easy',
  MEDIUM: 'badge-medium',
  HARD: 'badge-hard',
};

const formatDate = (value) => {
  const date = new Date(value);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

export default function QuizListPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [sortBy, setSortBy] = useState('Newest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadQuizzes = async () => {
      setLoading(true);
      try {
        const response = await getQuizzesApi();
        setQuizzes(response?.data?.data || []);
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Unable to load quizzes');
      } finally {
        setLoading(false);
      }
    };

    loadQuizzes();
  }, []);

  const subjects = useMemo(() => [
    'All',
    ...Array.from(new Set(quizzes.map((quiz) => quiz.subject).filter(Boolean))),
  ], [quizzes]);

  useEffect(() => {
    const normalizedSearch = search.toLowerCase();
    let list = quizzes;

    if (search) {
      list = list.filter((quiz) => quiz.title.toLowerCase().includes(normalizedSearch));
    }
    if (subject !== 'All') {
      list = list.filter((quiz) => quiz.subject === subject);
    }
    if (difficulty !== 'All') {
      list = list.filter((quiz) => quiz.difficulty === difficulty);
    }

    list = [...list].sort((a, b) => {
      if (sortBy === 'Newest') {
        return new Date(b.createdAt || b.startTime || 0) - new Date(a.createdAt || a.startTime || 0);
      }
      if (sortBy === 'Highest Rated') {
        return (b.averageScore || 0) - (a.averageScore || 0);
      }
      if (sortBy === 'Most Attempted') {
        return (b.totalAttempts || 0) - (a.totalAttempts || 0);
      }
      return 0;
    });

    setFiltered(list);
  }, [quizzes, search, subject, difficulty, sortBy]);

  const isActiveQuiz = (quiz) => {
    const now = new Date();
    const start = quiz.startTime ? new Date(quiz.startTime) : null;
    const end = quiz.endTime ? new Date(quiz.endTime) : null;
    if (start && now < start) return false;
    if (end && now > end) return false;
    return quiz.isPublished !== false;
  };

  return (
    <main className="quiz-list-page page-enter">
      <section className="quiz-header">
        <div>
          <p className="section-label">Choose your next challenge</p>
          <h1>Available Quizzes</h1>
        </div>
      </section>

      <section className="quiz-toolbar glass-card">
        <div className="filter-group">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title"
          />
          <select value={subject} onChange={(event) => setSubject(event.target.value)}>
            {subjects.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
          <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
            {['All', 'EASY', 'MEDIUM', 'HARD'].map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </div>
        <div className="sort-group">
          <label>
            Sort:
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              {['Newest', 'Highest Rated', 'Most Attempted'].map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="quiz-grid">
        {loading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <article key={index} className="quiz-card skeleton-card glass-card">
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-row" />
              <div className="skeleton skeleton-button" />
            </article>
          ))
        ) : filtered.length ? (
          filtered.map((quiz) => {
            const active = isActiveQuiz(quiz);
            const hasAttempted = quiz.hasAttempted || quiz.attempted || false;

            return (
              <article key={quiz.id} className="quiz-card glass-card">
                <div className="quiz-card__header">
                  <span className={`badge ${difficultyStyles[quiz.difficulty] || ''}`}>{quiz.difficulty || 'MEDIUM'}</span>
                  {quiz.isAdaptive && <span className="badge badge-adaptive">✨ Adaptive</span>}
                </div>
                <h3>{quiz.title}</h3>
                <p className="quiz-meta">{quiz.subject || 'General'}</p>
                <div className="quiz-info-row">
                  <span>⏱ {quiz.timeLimit || 30} min</span>
                  <span>📝 {quiz.totalQuestions || 0} questions</span>
                </div>
                <div className="quiz-footer-row">
                  <span>{quiz.teacherName || quiz.teacher || 'Instructor'}</span>
                  <span>{quiz.totalAttempts || 0} attempts</span>
                </div>
                <div className="quiz-score-bar">
                  <div className="score-fill" style={{ width: `${quiz.averageScore || 0}%` }} />
                </div>
                <div className="quiz-card__bottom">
                  <span className="score-label">Avg {quiz.averageScore != null ? `${quiz.averageScore}%` : '0%'}</span>
                  <Link
                    className={`quiz-action ${active ? 'start' : 'disabled'}`}
                    to={active ? `/quiz/${quiz.id}/take` : '#'}
                    tabIndex={active ? 0 : -1}
                  >
                    {active ? (hasAttempted ? 'Retake' : 'Start Quiz') : `Starts ${formatDate(quiz.startTime)}`}
                  </Link>
                </div>
              </article>
            );
          })
        ) : (
          <div className="empty-state glass-card">
            <h3>No quizzes available yet</h3>
            <p>Check back later for new adaptive learning experiences.</p>
          </div>
        )}
      </section>
    </main>
  );
}
