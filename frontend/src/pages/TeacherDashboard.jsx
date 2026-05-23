import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getTeacherDashboardApi, getMyQuizzesApi, publishQuizApi, updateQuizApi } from '../api/index';
import './TeacherDashboard.css';

const formatScore = (value) => (value == null ? '-' : `${Math.round(value)}%`);

export default function TeacherDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(null);
  const navigate = useNavigate();

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashResponse, quizzesResponse] = await Promise.all([
        getTeacherDashboardApi(),
        getMyQuizzesApi(),
      ]);
      setDashboard(dashResponse?.data?.data || {});
      setQuizzes(quizzesResponse?.data?.data || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to load teacher dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePublish = async (quiz) => {
    setPublishing(quiz.id);
    try {
      if (quiz.isPublished) {
        await updateQuizApi(quiz.id, {
          title: quiz.title,
          description: quiz.description,
          subject: quiz.subject,
          topic: quiz.topic,
          timeLimit: quiz.timeLimit,
          passingScore: quiz.passingScore,
          difficulty: quiz.difficulty,
          isAdaptive: quiz.isAdaptive,
          shuffleQuestions: quiz.shuffleQuestions,
          showResultsImmediately: quiz.showResultsImmediately,
          maxAttempts: quiz.maxAttempts != null ? quiz.maxAttempts : 0,
        });
      } else {
        await publishQuizApi(quiz.id);
      }
      toast.success(`Quiz ${quiz.isPublished ? 'unpublished' : 'published'} successfully`);
      await loadData();
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to update quiz status');
    } finally {
      setPublishing(null);
    }
  };

  return (
    <main className="teacher-dashboard page-enter">
      <div className="dashboard-shell glass-card">
        <div className="dashboard-header">
          <div>
            <p className="section-label">Teacher Dashboard</p>
            <h1>Class performance at a glance</h1>
          </div>
          <button className="primary-button" type="button" onClick={() => navigate('/teacher/quiz/create')}>
            Create New Quiz +
          </button>
        </div>

        <section className="dashboard-stats">
          {[
            { label: 'Total Quizzes', value: dashboard?.totalQuizzes },
            { label: 'Total Attempts', value: dashboard?.totalAttempts },
            { label: 'Avg Score', value: formatScore(dashboard?.averageScore) },
            { label: 'Quizzes Published', value: dashboard?.publishedQuizzes },
          ].map((item) => (
            <article key={item.label} className="stat-card">
              <span>{item.label}</span>
              <strong>{item.value ?? '-'}</strong>
            </article>
          ))}
        </section>

        <section className="quiz-table-section">
          <div className="section-title-row">
            <h2>My Quizzes</h2>
            <p>Manage quiz content, student access, and analytics from here.</p>
          </div>
          <div className="quiz-table-wrapper">
            <table className="quiz-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Questions</th>
                  <th>Attempts</th>
                  <th>Avg Score</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="table-loading">Loading quizzes…</td>
                  </tr>
                ) : quizzes.length ? (
                  quizzes.map((quiz) => (
                    <tr key={quiz.id}>
                      <td>{quiz.title}</td>
                      <td>{quiz.totalQuestions ?? '-'}</td>
                      <td>{quiz.totalAttempts ?? 0}</td>
                      <td>{formatScore(quiz.averageScore)}</td>
                      <td>
                        <span className={`status-pill ${quiz.isPublished ? 'published' : 'draft'}`}>
                          {quiz.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="action-row">
                        <button type="button" className="ghost-button" onClick={() => navigate(`/teacher/quiz/${quiz.id}/questions`)}>
                          Manage Questions
                        </button>
                        <button type="button" className="ghost-button" onClick={() => navigate(`/teacher/quiz/${quiz.id}/results`)}>
                          View Results
                        </button>
                        <button type="button" className="ghost-button" onClick={() => navigate(`/teacher/quiz/${quiz.id}/analytics`)}>
                          Analytics
                        </button>
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => handlePublish(quiz)}
                          disabled={publishing === quiz.id}
                        >
                          {quiz.isPublished ? 'Unpublish' : 'Publish'}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      No quizzes found. Create your first quiz to get started.
                    </td>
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
