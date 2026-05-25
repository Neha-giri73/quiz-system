import { useEffect, useMemo, useState } from 'react';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend } from 'chart.js';
import { toast } from 'react-toastify';
import { getInsightsApi, getMyPerformanceApi } from '../api/index';
import './PerformancePage.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend);

const formatScore = (value) => `${Math.round(value)}%`;

const getPerformanceColor = (score) => {
  if (score >= 70) return 'green';
  if (score >= 40) return 'orange';
  return 'red';
};

export default function PerformancePage() {
  const [performance, setPerformance] = useState(null);
  const [insights, setInsights] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPerformance = async () => {
      setLoading(true);
      try {
        const [perfResponse, insightsResponse] = await Promise.all([getMyPerformanceApi(), getInsightsApi()]);
        setPerformance(perfResponse?.data?.data || null);
        setInsights(insightsResponse?.data?.data || {});
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to load performance data');
      } finally {
        setLoading(false);
      }
    };

    loadPerformance();
  }, []);

  const scoreTrend = useMemo(() => {
    if (Array.isArray(insights.scoreTrend) && insights.scoreTrend.length) {
      return insights.scoreTrend;
    }
    return [
      { label: 'T-9', value: 52 },
      { label: 'T-8', value: 56 },
      { label: 'T-7', value: 61 },
      { label: 'T-6', value: 64 },
      { label: 'T-5', value: 68 },
      { label: 'T-4', value: 72 },
      { label: 'T-3', value: 75 },
      { label: 'T-2', value: 78 },
      { label: 'T-1', value: 80 },
      { label: 'Now', value: performance?.overallAverageScore || 78 },
    ];
  }, [insights.scoreTrend, performance]);

  const difficultyDistribution = useMemo(() => {
    if (insights.difficultyDistribution && typeof insights.difficultyDistribution === 'object') {
      return insights.difficultyDistribution;
    }
    return { EASY: 24, MEDIUM: 48, HARD: 28 };
  }, [insights.difficultyDistribution]);

  const lineChartData = useMemo(() => ({
    labels: scoreTrend.map((item) => item.label),
    datasets: [{
      label: 'Score Trend',
      data: scoreTrend.map((item) => item.value),
      borderColor: '#60a5fa',
      backgroundColor: 'rgba(96, 165, 250, 0.22)',
      fill: true,
      tension: 0.4,
      pointRadius: 4,
    }],
  }), [scoreTrend]);

  const doughnutData = useMemo(() => ({
    labels: Object.keys(difficultyDistribution),
    datasets: [{
      data: Object.values(difficultyDistribution),
      backgroundColor: ['#34d399', '#60a5fa', '#f97316'],
      borderColor: 'rgba(255,255,255,0.08)',
      borderWidth: 2,
    }],
  }), [difficultyDistribution]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { mode: 'index', intersect: false },
    },
    scales: {
      x: { ticks: { color: '#cbd5e1' }, grid: { display: false } },
      y: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148, 163, 184, 0.12)' }, beginAtZero: true, max: 100 },
    },
  };

  const weakTopics = Array.isArray(insights.weakTopics) ? insights.weakTopics : [];
  const strongTopics = Array.isArray(insights.strongTopics) ? insights.strongTopics : [];
  const recommendedDifficulty = insights.recommendedDifficulty?.name || insights.recommendedDifficulty || performance?.overallLevel || 'MEDIUM';

  return (
    <main className="performance-page page-enter">
      <div className="performance-shell glass-card">
        <header className="performance-header">
          <div>
            <p className="section-label">Performance</p>
            <h1>Learning insights</h1>
            <p className="section-copy">Track your growth across subjects, difficulty levels, and AI guidance.</p>
          </div>
        </header>

        {loading ? (
          <div className="performance-loading">Loading your performance dashboard…</div>
        ) : (
          <>
            <section className="performance-topcards">
              <div className="topcard">
                <span>Average score</span>
                <strong>{performance?.overallAverageScore != null ? formatScore(performance.overallAverageScore) : '–'}</strong>
              </div>
              <div className="topcard">
                <span>Total quizzes</span>
                <strong>{performance?.subjects?.length ?? 0}</strong>
              </div>
              <div className="topcard">
                <span>Current level</span>
                <strong>{performance?.overallLevel || 'MEDIUM'}</strong>
              </div>
            </section>

            <section className="subject-grid">
              {performance?.subjects?.map((subject) => (
                <article className="subject-card" key={`${subject.subject}-${subject.topic}`}>
                  <div className="subject-top">
                    <h3>{subject.subject}</h3>
                    <span className={`difficulty-pill ${getPerformanceColor(subject.averageScore)}`}>{subject.currentLevel}</span>
                  </div>
                  <p className="subject-topic">{subject.topic}</p>
                  <div className="subject-score">
                    <strong>{formatScore(subject.averageScore)}</strong>
                    <span>{subject.totalAttempts} quizzes</span>
                  </div>
                  <div className="subject-progress">
                    <div className="subject-progress__fill" style={{ width: `${Math.min(100, Math.max(0, subject.averageScore))}%` }} />
                  </div>
                </article>
              ))}
            </section>

            <section className="insights-grid">
              <article className="insight-card">
                <h2>AI Insights</h2>
                <p>{performance?.insights || 'Your adaptive progress summary is available here.'}</p>
                <div className="insight-topics">
                  <div>
                    <h3>Weak Topics</h3>
                    <ul>
                      {weakTopics.length ? weakTopics.map((topic, index) => (
                        <li key={index}>{topic.subject} — {topic.topic}</li>
                      )) : <li>No weak topics identified yet.</li>}
                    </ul>
                  </div>
                  <div>
                    <h3>Strong Topics</h3>
                    <ul>
                      {strongTopics.length ? strongTopics.map((topic, index) => (
                        <li key={index}>{topic.subject} — {topic.topic}</li>
                      )) : <li>Keep up the strong work!</li>}
                    </ul>
                  </div>
                </div>
                <div className="recommended-box">
                  <strong>Next recommended difficulty:</strong>
                  <span> {recommendedDifficulty} 🎯</span>
                </div>
              </article>

              <article className="chart-card">
                <h2>Score trend</h2>
                <div className="chart-frame">
                  <Line data={lineChartData} options={chartOptions} />
                </div>
              </article>

              <article className="chart-card">
                <h2>Difficulty distribution</h2>
                <div className="doughnut-frame">
                  <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: true, plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1' } } } }} />
                </div>
              </article>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
