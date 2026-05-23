import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { registerApi, loginApi } from '../api/index';
import './RegisterPage.css';

const passwordStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'STUDENT',
  });
  const [loading, setLoading] = useState(false);
  const [usernameHint, setUsernameHint] = useState('');
  const [usernameTimer, setUsernameTimer] = useState(null);

  const strength = useMemo(() => passwordStrength(form.password), [form.password]);

  useEffect(() => {
    if (usernameTimer) {
      clearTimeout(usernameTimer);
    }
    setUsernameTimer(
      setTimeout(() => {
        if (!form.username) {
          setUsernameHint('');
          return;
        }
        if (form.username.length < 4) {
          setUsernameHint('Username must be at least 4 characters');
        } else if (/[^a-zA-Z0-9_]/.test(form.username)) {
          setUsernameHint('Only letters, numbers and underscores are allowed');
        } else {
          setUsernameHint('Username looks available');
        }
      }, 450)
    );
    return () => clearTimeout(usernameTimer);
  }, [form.username]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleRoleToggle = (role) => {
    setForm((current) => ({ ...current, role }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.fullName.trim() || !form.username.trim() || !form.email.trim() || !form.password || !form.confirmPassword) {
      toast.error('Please fill in all fields.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error('Enter a valid email address.');
      return;
    }
    if (form.username.length < 4) {
      toast.error('Username must be at least 4 characters.');
      return;
    }
    if (form.password.length < 8) {
      toast.error('Password should be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      await registerApi({
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });

      const loginResponse = await loginApi(form.username.trim(), form.password, true);
      const token = loginResponse?.data?.data?.token || loginResponse?.data?.token;
      const user = loginResponse?.data?.data || loginResponse?.data?.user || {};
      if (!token) {
        throw new Error('Login token missing after registration');
      }
      const rememberMe = true;
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('quizToken', token);
      storage.setItem('quizUser', JSON.stringify({
        id: user.id,
        fullName: user.fullName || user.name || form.fullName.trim(),
        username: user.username,
        role: user.role,
      }));
      const destination = user.role === 'ADMIN' ? '/admin' : user.role === 'TEACHER' ? '/teacher/dashboard' : '/dashboard';
      navigate(destination, { replace: true });
      toast.success('Registration successful');
    } catch (error) {
      const message = error?.response?.data?.message || error.message || 'Registration failed';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page page-enter">
      <div className="register-card glass-card">
        <h2>Create your account</h2>
        <p>Sign up as a student or teacher and start creating adaptive learning sessions.</p>
        <form className="register-form" onSubmit={handleSubmit}>
          <label>
            Full Name
            <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Jane Doe" required />
          </label>
          <label>
            Username
            <input name="username" value={form.username} onChange={handleChange} placeholder="janedoe" required />
            <span className={`username-hint ${usernameHint.includes('available') ? 'success' : 'warning'}`}>
              {usernameHint}
            </span>
          </label>
          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="jane@example.com" required />
          </label>
          <div className="password-row">
            <label>
              Password
              <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Create a password" required />
            </label>
            <label>
              Confirm Password
              <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat your password" required />
            </label>
          </div>
          <div className="strength-meter">
            {Array.from({ length: 4 }).map((_, index) => (
              <span
                key={index}
                className={`strength-bar ${index < strength ? 'active' : ''} ${
                  strength <= 1 ? 'weak' : strength === 2 ? 'fair' : strength === 3 ? 'good' : 'strong'
                }`}
              />
            ))}
            <span className="strength-label">
              {strength === 0 ? 'Too weak' : strength === 1 ? 'Weak' : strength === 2 ? 'Fair' : strength === 3 ? 'Good' : 'Strong'}
            </span>
          </div>
          <div className="role-toggle">
            <button type="button" className={form.role === 'STUDENT' ? 'active' : ''} onClick={() => handleRoleToggle('STUDENT')}>
              I am a Student
            </button>
            <button type="button" className={form.role === 'TEACHER' ? 'active' : ''} onClick={() => handleRoleToggle('TEACHER')}>
              I am a Teacher
            </button>
          </div>
          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Register & Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}
