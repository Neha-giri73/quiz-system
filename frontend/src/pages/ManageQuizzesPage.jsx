import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { deleteQuizApi, getAdminQuizzesApi, publishQuizApi, updateQuizApi } from '../api/index';
import './ManageQuizzesPage.css';

export default function ManageQuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    const loadQuizzes = async () => {
      setLoading(true);
      try {
        const response = await getAdminQuizzesApi();
        setQuizzes(response?.data?.data || []);
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to load quizzes');
      } finally {
        setLoading(false);
      }
    };

    loadQuizzes();
  }, []);

  const refreshQuizzes = async () => {
    setLoading(true);
    try {
      const response = await getAdminQuizzesApi();
      setQuizzes(response?.data?.data || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to refresh quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (quiz) => {
    if (!window.confirm(`Delete quiz "${quiz.title}" permanently?`)) return;
    setActionLoading(quiz.id);
    try {
      await deleteQuizApi(quiz.id);
      toast.success('Quiz deleted successfully');
      setQuizzes((current) => current.filter((item) => item.id !== quiz.id));
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to delete quiz');
    } finally {
      setActionLoading(null);
    }
  };

  const handlePublishToggle = async (quiz) => {
    setActionLoading(quiz.id);
    try {
      if (quiz.isPublished) {
        await updateQuizApi(quiz.id, { isPublished: false });
        toast.success('Quiz unpublished successfully');
      } else {
        await publishQuizApi(quiz.id);
        toast.success('Quiz published successfully');
      }
      await refreshQuizzes();
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to update quiz publishing status');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <main className="manage-quizzes-page page-enter">
      <div className="quizzes-shell glass-card">
        <header className="quizzes-header">
          <div>
            <p className="section-label">Admin quizzes</p>
            <h1>Manage all quizzes</h1>
            <p className="section-copy">Review quiz metadata, remove content, or control published state.</p>
          </div>
        </header>

        <div className="quizzes-table-wrapper">
          <table className="quizzes-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Teacher</th>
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
                  <td colSpan="7" className="table-loading">Loading quizzes…</td>
                </tr>
              ) : quizzes.length ? (
                quizzes.map((quiz) => (
                  <tr key={quiz.id}>
                    <td>{quiz.title || 'Untitled Quiz'}</td>
                    <td>{quiz.teacherName || quiz.teacher?.name || 'Unknown'}</td>
                    <td>{quiz.totalQuestions ?? 0}</td>
                    <td>{quiz.totalAttempts ?? 0}</td>
                    <td>{quiz.averageScore != null ? `${quiz.averageScore}%` : '-'}</td>
                    <td>
                      <span className={`status-pill ${quiz.isPublished ? 'published' : 'draft'}`}>
                        {quiz.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="action-cell">
                      <button
                        className="ghost-button small"
                        type="button"
                        disabled={actionLoading === quiz.id}
                        onClick={() => handlePublishToggle(quiz)}
                      >
                        {quiz.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        className="danger-button small"
                        type="button"
                        disabled={actionLoading === quiz.id}
                        onClick={() => handleDelete(quiz)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="empty-state">No quizzes are available at the moment.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
