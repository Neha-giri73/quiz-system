import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend } from 'chart.js';
import { toast } from 'react-toastify';
import { getAdminDashboardApi } from '../api/index';
import './AdminDashboard.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend);

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const statCards = [
  { label: 'Total Users', key: 'totalUsers' },
  { label: 'Total Students', key: 'totalStudents' },
  { label: 'Total Teachers', key: 'totalTeachers' },
  { label: 'Total Quizzes', key: 'totalQuizzes' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const response = await getAdminDashboardApi();
        setDashboard(response?.data?.data || {});
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to load admin dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const subjectData = useMemo(() => {
    const subjects = dashboard?.quizzesBySubject || [];
    return {
      labels: subjects.map((item) => item.subject || 'Unknown'),
      datasets: [
        {
          label: 'Quizzes',
          data: subjects.map((item) => item.count || 0),
          backgroundColor: '#60a5fa',
          borderRadius: 12,
        },
      ],
    };
  }, [dashboard]);

  const attemptsData = useMemo(() => {
    const days = dashboard?.attemptsByDay || [];
    return {
      labels: days.map((item) => formatDate(item.date)),
      datasets: [
        {
          label: 'Attempts',
          data: days.map((item) => item.count || 0),
          borderColor: '#38bdf8',
          backgroundColor: 'rgba(56, 189, 248, 0.16)',
          tension: 0.35,
          pointRadius: 4,
          fill: true,
        },
      ],
    };
  }, [dashboard]);

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { mode: 'index', intersect: false },
    },
    scales: {
      x: { ticks: { color: '#cbd5e1' }, grid: { display: false } },
      y: { ticks: { color: '#cbd5e1' }, grid: { color: 'rgba(148, 163, 184, 0.12)' }, beginAtZero: true },
    },
  };

  const recentSignups = dashboard?.recentSignups || [];

  return (
    <main className="admin-dashboard page-enter">
      <div className="admin-shell glass-card">
        <header className="admin-header">
          <div>
            <p className="section-label">Admin Panel</p>
            <h1>Overview & operations</h1>
            <p className="section-copy">Track platform usage, monitor signups, and act on quizzes in one place.</p>
          </div>
          <div className="admin-header-actions">
            <button className="ghost-button" type="button" onClick={() => navigate('/admin/users')}>
              Manage Users
            </button>
            <button className="primary-button" type="button" onClick={() => navigate('/admin/quizzes')}>
              Manage Quizzes
            </button>
          </div>
        </header>

        <section className="admin-stats-grid">
          {statCards.map((item) => (
            <article key={item.key} className="stat-card">
              <span>{item.label}</span>
              <strong>{dashboard?.[item.key] ?? '-'}</strong>
            </article>
          ))}
        </section>

        <section className="charts-row">
          <article className="chart-card">
            <div className="chart-card-header">
              <h2>Quizzes by Subject</h2>
              <p>Most active topics across the platform.</p>
            </div>
            <div className="chart-frame">
              <Bar data={subjectData} options={chartOptions} />
            </div>
          </article>
          <article className="chart-card">
            <div className="chart-card-header">
              <h2>Attempts per Day</h2>
              <p>Activity for the last 7 days.</p>
            </div>
            <div className="chart-frame">
              <Line data={attemptsData} options={chartOptions} />
            </div>
          </article>
        </section>

        <section className="signup-section">
          <div className="section-title-row">
            <h2>Recent Signups</h2>
            <p>Newest platform users and their status.</p>
          </div>
          <div className="signup-table-wrapper">
            <table className="signup-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentSignups.length ? (
                  recentSignups.map((user) => (
                    <tr key={user.id || user.email}>
                      <td>{user.name || user.username || 'Unknown'}</td>
                      <td>{user.role || 'STUDENT'}</td>
                      <td>{user.email || '-'}</td>
                      <td>{formatDate(user.joinedAt || user.createdAt)}</td>
                      <td>
                        <span className={`status-pill ${user.status?.toLowerCase() || 'active'}`}>
                          {user.status || 'Active'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="empty-state">No signups are available right now.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
