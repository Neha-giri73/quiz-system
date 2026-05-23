import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('quizToken') || sessionStorage.getItem('quizToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('quizToken');
      localStorage.removeItem('quizUser');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const getUserFromStorage = () => {
  const stored = localStorage.getItem('quizUser') || sessionStorage.getItem('quizUser');
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

export const loginApi = (username, password, rememberMe = false) =>
  api.post('/api/auth/login', { username, password, rememberMe });

export const registerApi = (data) => api.post('/api/auth/register', data);

export const getMeApi = () => api.get('/api/auth/me');

export const getQuizzesApi = () => api.get('/api/quizzes');
export const getQuizByIdApi = (id) => api.get(`/api/quizzes/${id}`);
export const createQuizApi = (data) => api.post('/api/quizzes', data);
export const updateQuizApi = (id, data) => api.put(`/api/quizzes/${id}`, data);
export const deleteQuizApi = (id) => api.delete(`/api/quizzes/${id}`);
export const publishQuizApi = (id) => api.post(`/api/quizzes/${id}/publish`);
export const getQuizStatsApi = (id) => api.get(`/api/quizzes/${id}/stats`);
export const getMyQuizzesApi = () => api.get('/api/quizzes/my');

export const getQuestionsByQuizApi = (quizId) => api.get(`/api/questions/quiz/${quizId}`);
export const createQuestionApi = (quizId, data) => api.post(`/api/questions/quiz/${quizId}`, data);
export const bulkCreateQuestionsApi = (quizId, data) => api.post(`/api/questions/quiz/${quizId}/bulk`, data);
export const updateQuestionApi = (id, data) => api.put(`/api/questions/${id}`, data);
export const deleteQuestionApi = (id) => api.delete(`/api/questions/${id}`);

export const startQuizApi = (quizId) => api.post(`/api/attempts/quiz/${quizId}/start`);
export const submitAnswerApi = (attemptId, data) => api.post(`/api/attempts/${attemptId}/answer`, data);
export const abandonAttemptApi = (attemptId) => api.post(`/api/attempts/${attemptId}/abandon`);
export const getAttemptResultApi = (attemptId) => api.get(`/api/attempts/${attemptId}/result`);
export const getMyAttemptsApi = () => api.get('/api/attempts/my');
export const getQuizAttemptsApi = (quizId) => api.get(`/api/attempts/quiz/${quizId}`);

export const getLeaderboardApi = (quizId) => api.get(`/api/results/leaderboard/${quizId}`);
export const getMyPerformanceApi = () => api.get('/api/results/my-performance');
export const getInsightsApi = () => api.get('/api/results/insights');

export const getNotificationsApi = () => api.get('/api/notifications/my');
export const getUnreadCountApi = () => api.get('/api/notifications/my/unread-count');
export const markReadApi = (id) => api.put(`/api/notifications/${id}/read`);
export const markAllReadApi = async () => {
  const response = await getNotificationsApi();
  const items = response?.data?.data || [];
  const unread = items.filter((item) => !item.isRead);
  return Promise.all(unread.map((notification) => markReadApi(notification.id)));
};

export const getAdminDashboardApi = () => api.get('/api/admin/dashboard');
export const getAdminUsersApi = (params) => api.get('/api/admin/users', { params });
export const toggleUserActiveApi = (userId, active) => api.put(`/api/admin/user/${userId}/status`, { active });
export const getAdminQuizzesApi = () => api.get('/api/quizzes/admin');

export const getTeacherDashboardApi = () => api.get('/api/teacher/dashboard');
export const getQuizAnalyticsApi = (quizId) => api.get(`/api/teacher/quiz/${quizId}/overview`);

export const getToken = () => localStorage.getItem('quizToken');
export const getUserId = () => getUserFromStorage()?.id || null;
export const getUsername = () => getUserFromStorage()?.username || null;
export const getRole = () => getUserFromStorage()?.role || null;
export const isLoggedIn = () => Boolean(getToken());
export const isAdmin = () => getRole() === 'ADMIN';
export const isTeacher = () => getRole() === 'TEACHER';

export default api;
