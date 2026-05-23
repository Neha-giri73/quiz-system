import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getMyAttemptsApi } from '../api/index';
import './MyResultsPage.css';

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

const parseStatus = (attempt) => {
  if (attempt.passed !== undefined) {
    return attempt.passed ? 'Passed' : 'Failed';
  }
  if (attempt.status) {
    if (attempt.status.toUpperCase().includes('FAILED')) return 'Failed';
    if (attempt.status.toUpperCase().includes('COMPLETED')) return 'Passed';
  }
  return attempt.status || 'Unknown';
};

const getGrade = (attempt) => attempt.grade || (attempt.score != null ? (attempt.score >= 90 ? 'A' : attempt.score >= 80 ? 'B' : attempt.score >= 70 ? 'C' : attempt.score >= 60 ? 'D' : 'F') : 'N/A');

export default function MyResultsPage() {
  const [attempts, setAttempts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttempts = async () => {
      setLoading(true);
      try {
        const response = await getMyAttemptsApi();
        setAttempts(response?.data?.data || []);
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to load results');
      } finally {
        setLoading(false);
      }
    };

    fetchAttempts();
  }, []);

  const filtered = useMemo(() => {
    return attempts
      .filter((attempt) => {
        if (filter === 'all') return true;
        const status = parseStatus(attempt);
        return filter === 'passed' ? status === 'Passed' : status === 'Failed';
      })
      .sort((a, b) => new Date(b.startedAt || b.completedAt || 0) - new Date(a.startedAt || a.completedAt || 0));
  }, [attempts, filter]);

  return (
    <main className="my-results-page page-enter">
      <div className="section-header">
        <div>
          <p className="section-label">My Results</p>
          <h1>Completed quizzes</h1>
        </div>
        <div className="filter-actions">
          <label>
            Filter:
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="all">All</option>
              <option value="passed">Passed</option>
              <option value="failed">Failed</option>
            </select>
          </label>
        </div>
      </div>

      <div className="results-table-card glass-card">
        {loading ? (
          <div className="table-loading">Loading your attempts…</div>
        ) : filtered.length ? (
          <table className="results-table">
            <thead>
              <tr>
                <th>Quiz</th>
                <th>Score</th>
                <th>Grade</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((attempt) => (
                <tr key={attempt.attemptId}>
                  <td>{attempt.quizTitle || 'Untitled quiz'}</td>
                  <td>{attempt.score != null ? `${Math.round(attempt.score)}%` : '-'}</td>
                  <td>{getGrade(attempt)}</td>
                  <td>{formatDate(attempt.completedAt || attempt.startedAt)}</td>
                  <td>{attempt.timeTakenFormatted || '-'}</td>
                  <td>
                    <span className={`status-pill ${parseStatus(attempt) === 'Passed' ? 'passed' : 'failed'}`}>
                      {parseStatus(attempt)}
                    </span>
                  </td>
                  <td>
                    <Link className="link-button" to={`/quiz/${attempt.quizId}/result/${attempt.attemptId}`}>
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <h3>No completed attempts yet</h3>
            <p>Take a quiz to see your results here.</p>
          </div>
        )}
      </div>
    </main>
  );
}
