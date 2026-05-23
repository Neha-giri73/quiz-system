import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Confetti from 'react-confetti';
import { toast } from 'react-toastify';
import { getAttemptResultApi } from '../api/index';
import './ResultPage.css';

const formatDuration = (seconds) => {
  if (!seconds && seconds !== 0) return '-';
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}m ${secs}s`;
};

export default function ResultPage() {
  const { quizId, attemptId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  const passed = result?.passed;
  const score = result?.score != null ? Math.round(result.score) : 0;
  const grade = result?.grade || 'N/A';

  useEffect(() => {
    const fetchResult = async () => {
      setLoading(true);
      try {
        const response = await getAttemptResultApi(attemptId);
        setResult(response?.data?.data || null);
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to fetch result');
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [attemptId]);

  useEffect(() => {
    const updateSize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const scoreStatus = useMemo(() => {
    if (!result) return { label: 'RESULT', color: 'neutral' };
    return passed
      ? { label: 'PASSED', color: 'success' }
      : { label: 'FAILED', color: 'danger' };
  }, [result, passed]);

  const handleRetake = () => navigate(`/quiz/${quizId}/take`);
  const handleLeaderboard = () => navigate(`/quiz/${quizId}/leaderboard`);
  const handleBackToQuizzes = () => navigate('/quizzes');

  return (
    <main className="result-page page-enter">
      {passed && windowSize.width > 0 && (
        <Confetti width={windowSize.width} height={windowSize.height} recycle={false} numberOfPieces={250} />
      )}
      <div className="result-shell glass-card">
        {loading ? (
          <div className="result-loading">
            <h2>Loading result...</h2>
          </div>
        ) : (
          <>
            <header className="result-header">
              <div>
                <p className="section-label">Quiz Result</p>
                <h1>{result?.quizTitle || 'Quiz Complete'}</h1>
              </div>
              <div className="result-summary-badge">
                <div className="score-circle" style={{ '--fill': `${score}%` }}>
                  <span className="score-value">{score}%</span>
                </div>
                <div className={`result-status ${scoreStatus.color}`}>{scoreStatus.label}</div>
                <div className="result-grade">Grade {grade}</div>
              </div>
            </header>

            <section className="result-stats-row">
              <div className="stat-card">
                <span className="stat-title">Correct</span>
                <strong>{result?.totalCorrect ?? '-'}</strong>
                <span className="stat-icon success">✓</span>
              </div>
              <div className="stat-card">
                <span className="stat-title">Wrong</span>
                <strong>{result?.totalWrong ?? '-'}</strong>
                <span className="stat-icon danger">✗</span>
              </div>
              <div className="stat-card">
                <span className="stat-title">Skipped</span>
                <strong>{result?.totalSkipped ?? '-'}</strong>
                <span className="stat-icon muted">–</span>
              </div>
              <div className="stat-card">
                <span className="stat-title">Time Taken</span>
                <strong>{result?.timeTakenFormatted || formatDuration(result?.timeSpentSeconds)}</strong>
                <span className="stat-icon time">⏱</span>
              </div>
            </section>

            <section className="performance-summary glass-card">
              <div className="summary-header">
                <h2>AI Performance Summary</h2>
              </div>
              <p className="summary-text">
                {result?.performanceSummary ||
                  'The AI suggests reviewing hard questions and reinforcing medium concepts for better consistency.'}
              </p>
              <ul className="suggestions-list">
                <li>Review the hardest topics first.</li>
                <li>Focus on pacing and answer accuracy.</li>
                <li>Use targeted practice to improve weak areas.</li>
              </ul>
            </section>

            <section className="breakdown-panel">
              <div className="breakdown-header">
                <h2>Question Breakdown</h2>
                <p>Review your answers and learn where you can improve.</p>
              </div>
              <div className="breakdown-list">
                {result?.breakdown?.length ? (
                  result.breakdown.map((item, index) => (
                    <details className="breakdown-item" key={`${item.questionText}-${index}`}>
                      <summary>
                        <div>
                          <span className="question-index">Q{index + 1}</span>
                          <span className="breakdown-question">{item.questionText}</span>
                        </div>
                        <div className={`badge ${item.isCorrect ? 'badge-success' : 'badge-danger'}`}>
                          {item.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                        </div>
                      </summary>
                      <div className="breakdown-meta">
                        <div>
                          <p><strong>Your answer</strong></p>
                          <p>{item.yourAnswer || 'No answer'}</p>
                        </div>
                        <div>
                          <p><strong>Correct answer</strong></p>
                          <p>{item.correctAnswer || '-'}</p>
                        </div>
                      </div>
                      {!item.isCorrect && (
                        <div className="breakdown-explanation">
                          <strong>Explanation</strong>
                          <p>{item.explanation || 'Review the correct answer and try again next time.'}</p>
                        </div>
                      )}
                    </details>
                  ))
                ) : (
                  <p className="empty-state">No question breakdown is available.</p>
                )}
              </div>
            </section>

            <section className="result-actions">
              <button className="primary-button" type="button" onClick={handleRetake}>
                Retake Quiz
              </button>
              <button className="secondary-button" type="button" onClick={handleLeaderboard}>
                View Leaderboard
              </button>
              <button className="ghost-button" type="button" onClick={handleBackToQuizzes}>
                Back to Quizzes
              </button>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
