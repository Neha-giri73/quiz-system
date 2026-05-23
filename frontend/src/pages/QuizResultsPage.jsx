import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getQuizAttemptsApi, getQuizByIdApi } from '../api/index';
import './QuizResultsPage.css';

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return date.toLocaleString();
};

export default function QuizResultsPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResults = async () => {
      setLoading(true);
      try {
        const [quizResponse, attemptsResponse] = await Promise.all([
          getQuizByIdApi(quizId),
          getQuizAttemptsApi(quizId),
        ]);
        setQuiz(quizResponse?.data?.data || null);
        setAttempts(attemptsResponse?.data?.data || []);
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to load quiz results');
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, [quizId]);

  const isCompleted = (attempt) => attempt.status === 'COMPLETED';

  const summary = {
    totalAttempts: attempts.length,
    averageScore:
      attempts.length > 0
        ? `${Math.round(
            attempts.reduce((sum, item) => sum + (item.score || 0), 0) / attempts.length,
          )}%`
        : '-',
    completed: attempts.filter(isCompleted).length,
    pending: attempts.filter((item) => !isCompleted(item)).length,
  };

  return (
    <main className="quiz-results-page page-enter">
      <div className="results-shell glass-card">
        <header className="results-header">
          <div>
            <p className="section-label">Quiz Results</p>
            <h1>{quiz?.title || 'Quiz Results'}</h1>
            <p className="section-copy">Review student attempts and identify high-performing areas.</p>
          </div>
          <div className="results-actions">
            <button className="secondary-button" type="button" onClick={() => navigate('/teacher/dashboard')}>
              Back to Dashboard
            </button>
            <button className="primary-button" type="button" onClick={() => navigate(`/teacher/quiz/${quizId}/analytics`)}>
              View Analytics
            </button>
          </div>
        </header>

        {loading ? (
          <div className="results-loading">Loading results…</div>
        ) : (
          <>
            <section className="results-summary-grid">
              <article className="summary-card">
                <span>Total Attempts</span>
                <strong>{summary.totalAttempts}</strong>
              </article>
              <article className="summary-card">
                <span>Avg. Score</span>
                <strong>{summary.averageScore}</strong>
              </article>
              <article className="summary-card">
                <span>Completed</span>
                <strong>{summary.completed}</strong>
              </article>
              <article className="summary-card">
                <span>In Progress</span>
                <strong>{summary.pending}</strong>
              </article>
            </section>

            <section className="results-table-section">
              <div className="section-title-row">
                <h2>Student Attempts</h2>
                <p>Browse student performance by attempt and completion status.</p>
              </div>
              <div className="results-table-wrapper">
                {attempts.length === 0 ? (
                  <div className="empty-state">No attempts have been submitted for this quiz yet.</div>
                ) : (
                  <table className="results-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Score</th>
                        <th>Status</th>
                        <th>Started</th>
                        <th>Completed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attempts.map((attempt) => (
                        <tr key={attempt.attemptId || attempt.id}>
                          <td>{attempt.studentName || 'Student'}</td>
                          <td>{attempt.score != null ? `${Math.round(attempt.score)}%` : '-'}</td>
                          <td>{attempt.status || '-'}</td>
                          <td>{formatDate(attempt.startedAt)}</td>
                          <td>{isCompleted(attempt) ? formatDate(attempt.completedAt) : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
