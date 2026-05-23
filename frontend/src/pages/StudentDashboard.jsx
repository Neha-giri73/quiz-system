import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  getInsightsApi,
  getMyAttemptsApi,
  getMyPerformanceApi,
  getUnreadCountApi,
  getUserId,
  getUsername,
  getRole,
} from '../api/index';
import './StudentDashboard.css';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
};

const formatDate = (value) => {
  const date = new Date(value);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function StudentDashboard() {
  const [attempts, setAttempts] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [insights, setInsights] = useState(null);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const fullName = getUsername() || 'Student';
  const greeting = getGreeting();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [attemptRes, perfRes, unreadRes, insightRes] = await Promise.all([
          getMyAttemptsApi(),
          getMyPerformanceApi(),
          getUnreadCountApi(),
          getInsightsApi(),
        ]);

        setAttempts(attemptRes?.data?.data || []);
        setPerformance(perfRes?.data?.data || null);
        setUnread(unreadRes?.data?.data || 0);
        setInsights(insightRes?.data?.data || {});
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Unable to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const stats = useMemo(() => {
    const totalQuizzes = attempts.length;
    const scores = attempts.map((attempt) => attempt.score || 0);
    const averageScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const bestScore = scores.length ? Math.max(...scores) : 0;
    const streak = performance?.insights?.currentStreak || 0;
    return { totalQuizzes, averageScore, bestScore, streak };
  }, [attempts, performance]);

  const difficultyMessage = useMemo(() => {
    const level = performance?.overallLevel || 'MEDIUM';
    const subject = performance?.subjects?.[0]?.subject || 'Programming';
    return `You're at ${level} level in ${subject}`;
  }, [performance]);

  const weakTopics = insights?.weakTopics || [];
  const strongTopics = insights?.strongTopics || [];
  const tipTopic = weakTopics?.[0]?.topic || weakTopics?.[0] || 'your weaker topics';
  const tipText = weakTopics?.length
    ? `Focus on ${tipTopic} — you score below 50% there.`
    : 'Great job — keep practicing across all topics.';

  const recent = attempts.slice(0, 5);

  return (
    <main className="student-dashboard page-enter">
      <section className="dashboard-hero glass-card">
        <div>
          <p className="hero-subtitle">Good {greeting}, {fullName}! 🧠</p>
          <h1>Welcome back to QuizAI</h1>
          <p className="hero-note">{difficultyMessage}</p>
        </div>
        <span className="difficulty-badge">{difficultyMessage}</span>
      </section>

      <section className="stats-grid">
        {['Total Quizzes Taken', 'Average Score', 'Best Score', 'Current Streak'].map((label, index) => (
          <div key={label} className="stats-card glass-card">
            <p>{label}</p>
            <h2>
              {index === 0 && stats.totalQuizzes}
              {index === 1 && `${stats.averageScore}%`}
              {index === 2 && `${stats.bestScore}%`}
              {index === 3 && `${stats.streak} days`}
            </h2>
          </div>
        ))}
      </section>

      <section className="insights-card glass-card">
        <div className="insights-header">
          <h2>💡 Your AI Insights</h2>
          <p>Adaptive guidance based on your recent training results.</p>
        </div>
        <div className="insights-grid">
          <div className="insights-panel">
            <h3>Weak Topics</h3>
            {loading ? (
              <div className="skeleton-list">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="skeleton skeleton-line" />
                ))}
              </div>
            ) : weakTopics.length ? (
              weakTopics.map((topic, idx) => (
                <div key={idx} className="topic-row">
                  <span>{topic.topic || topic}</span>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${Math.min(55, topic.score || 40)}%` }} />
                  </div>
                </div>
              ))
            ) : (
              <p className="empty-note">No weak topics detected yet.</p>
            )}
          </div>
          <div className="insights-panel">
            <h3>Strong Topics</h3>
            {loading ? (
              <div className="skeleton-list">
                {[1, 2].map((item) => (
                  <div key={item} className="skeleton skeleton-line" />
                ))}
              </div>
            ) : strongTopics.length ? (
              strongTopics.map((topic, idx) => (
                <div key={idx} className="topic-row strong">
                  <span>{topic.topic || topic}</span>
                  <span>{Math.round(topic.score || 92)}%</span>
                </div>
              ))
            ) : (
              <p className="empty-note">No strong topics available yet.</p>
            )}
          </div>
        </div>
        <div className="insight-tip">Tip: {tipText}</div>
      </section>

      <section className="recent-section glass-card">
        <div className="section-header">
          <h2>Recent Activity</h2>
          <Link to="/my-results" className="text-link">View all</Link>
        </div>
        <div className="activity-table">
          <div className="table-row table-header">
            <span>Quiz Name</span>
            <span>Score</span>
            <span>Grade</span>
            <span>Date</span>
            <span />
          </div>
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="table-row skeleton-row">
                <span className="skeleton skeleton-line" />
                <span className="skeleton skeleton-line" />
                <span className="skeleton skeleton-line" />
                <span className="skeleton skeleton-line" />
                <span className="skeleton skeleton-button" />
              </div>
            ))
          ) : recent.length ? (
            recent.map((attempt) => (
              <div key={attempt.attemptId || attempt.id || Math.random()} className="table-row">
                <span>{attempt.quizTitle || attempt.quizName || 'Untitled Quiz'}</span>
                <span>{attempt.score != null ? `${attempt.score}%` : '-'}</span>
                <span>{attempt.grade || (attempt.score >= 90 ? 'A' : attempt.score >= 80 ? 'B' : attempt.score >= 70 ? 'C' : attempt.score >= 60 ? 'D' : 'F')}</span>
                <span>{formatDate(attempt.completedAt || attempt.createdAt || attempt.startedAt)}</span>
                <span>
                  <Link className="small-button" to={`/quiz/${attempt.quizId}/result/${attempt.attemptId || attempt.id}`}>
                    View Result
                  </Link>
                </span>
              </div>
            ))
          ) : (
            <div className="empty-note">No recent attempts yet.</div>
          )}
        </div>
      </section>

      <section className="quick-actions">
        <Link to="/quizzes" className="action-card glass-card">
          <h3>Take a Quiz →</h3>
          <p>Jump into a new challenge now.</p>
        </Link>
        <Link to="/performance" className="action-card glass-card">
          <h3>View My Performance →</h3>
          <p>Explore your progress and trends.</p>
        </Link>
        <Link to="/quizzes" className="action-card glass-card">
          <h3>Leaderboard →</h3>
          <p>See where you stand among peers.</p>
        </Link>
      </section>
    </main>
  );
}
