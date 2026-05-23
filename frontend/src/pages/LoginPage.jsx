import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { loginApi } from '../api/index';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', rememberMe: true });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.username.trim() || !form.password) {
      toast.error('Enter both username and password.');
      return;
    }

    setLoading(true);
    try {
      const response = await loginApi(form.username.trim(), form.password, form.rememberMe);
      const token = response?.data?.data?.token || response?.data?.token;
      const user = response?.data?.data || response?.data?.user || {};

      if (!token) {
        throw new Error('Missing auth token');
      }

      const storage = form.rememberMe ? localStorage : sessionStorage;
      storage.setItem('quizToken', token);
      storage.setItem('quizUser', JSON.stringify({
        id: user.id,
        fullName: user.fullName || user.name || '',
        username: user.username,
        role: user.role,
      }));

      const role = user.role || 'STUDENT';
      const destination = role === 'ADMIN' ? '/admin' : role === 'TEACHER' ? '/teacher/dashboard' : '/dashboard';
      navigate(destination, { replace: true });
      toast.success('Logged in successfully');
    } catch (error) {
      const message = error?.response?.data?.message || error.message || 'Login failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page page-enter">
      <div className="login-panel glass-card">
        <div className="login-panel__inner">
          <h2>Welcome back</h2>
          <p>Sign in to continue your adaptive learning journey.</p>
          <form className="login-form" onSubmit={handleSubmit}>
            <label>
              Username
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Enter your username"
                required
              />
            </label>
            <label>
              Password
              <div className="password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>
            <div className="login-form__row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={form.rememberMe}
                  onChange={handleChange}
                />
                Remember Me
              </label>
              <span className="login-small">Secure on this device</span>
            </div>
            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Login'}
            </button>
          </form>
          <p className="login-footer">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
      <div className="info-panel">
        <div className="info-panel__shape" />
        <div className="info-panel__content">
          <h1>QuizAI</h1>
          <p className="tagline">Adaptive Learning Powered by AI</p>
          <div className="feature-list">
            <div className="feature-item">🧠 <strong>AI Questions</strong> tailored to your skill level.</div>
            <div className="feature-item">📊 <strong>Performance Tracking</strong> with personalized insights.</div>
            <div className="feature-item">🏆 <strong>Leaderboards</strong> for friendly competition.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
