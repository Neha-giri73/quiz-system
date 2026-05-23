import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js';
import { toast } from 'react-toastify';
import { getQuizAnalyticsApi } from '../api/index';
import './AnalyticsPage.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const bucketLabels = ['0-20', '21-40', '41-60', '61-80', '81-100'];

export default function AnalyticsPage() {
  const { quizId } = useParams();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true);
      try {
        const response = await getQuizAnalyticsApi(quizId);
        setAnalytics(response?.data?.data || {});
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to load analytics');
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, [quizId]);

  const scoreDistribution = useMemo(() => analytics?.scoreDistribution || [8, 12, 20, 33, 27], [analytics]);

  const barData = useMemo(() => ({
    labels: bucketLabels,
    datasets: [
      {
        label: 'Students',
        data: scoreDistribution,
        backgroundColor: '#60a5fa',
        borderRadius: 12,
      },
    ],
  }), [scoreDistribution]);

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (context) => `${context.parsed.y} students` } },
    },
    scales: {
      x: { ticks: { color: '#cbd5e1' }, grid: { display: false } },
      y: { beginAtZero: true, ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148, 163, 184, 0.12)' } },
    },
  };

  const mostMissed = analytics?.questionAccuracy || [];
  const adaptiveStats = analytics?.adaptiveDifficulty || {};
  const studentPerformance = analytics?.studentPerformance || [];

  return (
    <main className="analytics-page page-enter">
      <div className="analytics-shell glass-card">
        <header className="analytics-header">
          <div>
            <p className="section-label">Quiz Analytics</p>
            <h1>{analytics?.quizTitle || 'Quiz Overview'}</h1>
            <p className="section-copy">Understand how students are performing and where the adaptive engine is taking them.</p>
          </div>
        </header>

        {loading ? (
          <div className="analytics-loading">Loading analytics…</div>
        ) : (
          <>
            <section className="overview-grid">
              <article className="overview-card">
                <span>Average score</span>
                <strong>{analytics?.averageScore != null ? `${Math.round(analytics.averageScore)}%` : '—'}</strong>
              </article>
              <article className="overview-card">
                <span>Completed attempts</span>
                <strong>{analytics?.totalAttempts ?? 0}</strong>
              </article>
              <article className="overview-card">
                <span>Pass rate</span>
                <strong>{analytics?.passRate != null ? `${Math.round(analytics.passRate)}%` : '—'}</strong>
              </article>
            </section>

            <section className="chart-section">
              <div className="chart-card">
                <h2>Score distribution</h2>
                <div className="chart-frame">
                  <Bar data={barData} options={barOptions} />
                </div>
              </div>
              <div className="details-card">
                <h2>Question accuracy</h2>
                <table className="accuracy-table">
                  <thead>
                    <tr>
                      <th>Question</th>
                      <th>Incorrect count</th>
                      <th>Accuracy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mostMissed.length ? mostMissed.map((item, index) => (
                      <tr key={index}>
                        <td>{item.questionText}</td>
                        <td>{item.wrongCount ?? 0}</td>
                        <td>{item.accuracy != null ? `${Math.round(item.accuracy)}%` : '—'}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="3">No accuracy data available yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="adaptive-grid">
              <article className="adaptive-card">
                <h2>Adaptive difficulty</h2>
                <p>{adaptiveStats?.summary || 'The AI adjusts question difficulty based on student performance and response patterns.'}</p>
                <div className="adaptive-list">
                  <div>
                    <strong>Easy pass rate</strong>
                    <span>{adaptiveStats?.easyPassRate ?? '—'}%</span>
                  </div>
                  <div>
                    <strong>Medium pass rate</strong>
                    <span>{adaptiveStats?.mediumPassRate ?? '—'}%</span>
                  </div>
                  <div>
                    <strong>Hard pass rate</strong>
                    <span>{adaptiveStats?.hardPassRate ?? '—'}%</span>
                  </div>
                </div>
              </article>
              <article className="students-card">
                <h2>Student performance</h2>
                <div className="performance-list">
                  {studentPerformance.length ? studentPerformance.map((student, index) => (
                    <div key={index} className="student-row">
                      <span>{student.name || student.studentName}</span>
                      <strong>{student.score != null ? `${Math.round(student.score)}%` : '—'}</strong>
                    </div>
                  )) : (
                    <p>No student performance data yet.</p>
                  )}
                </div>
              </article>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
