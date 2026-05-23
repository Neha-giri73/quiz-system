import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createQuizApi } from '../api/index';
import './CreateQuizPage.css';

const stepTitles = ['Quiz Details', 'Settings', 'Review & Create'];
const maxAttemptsOptions = ['1', '2', '3', 'Unlimited'];
const difficultyModes = ['FIXED', 'ADAPTIVE'];

export default function CreateQuizPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    subject: '',
    topic: '',
    timeLimit: 20,
    passingScore: 70,
    maxAttempts: 'Unlimited',
    scheduledStart: '',
    scheduledEnd: '',
    difficultyMode: 'ADAPTIVE',
    fixedDifficulty: 'MEDIUM',
    shuffleQuestions: true,
    showResultsImmediately: true,
  });

  const progressPercent = useMemo(() => (step / 3) * 100, [step]);

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const canProceed = () => {
    if (step === 1) {
      return form.title.trim() && form.subject.trim();
    }
    return true;
  };

  const handleNext = () => {
    if (!canProceed()) {
      toast.error('Please complete required fields before continuing.');
      return;
    }
    setStep((current) => Math.min(3, current + 1));
  };

  const handleBack = () => setStep((current) => Math.max(1, current - 1));

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        subject: form.subject.trim(),
        topic: form.topic.trim(),
        timeLimit: Number(form.timeLimit),
        passingScore: Number(form.passingScore),
        maxAttempts: form.maxAttempts === 'Unlimited' ? 0 : Number(form.maxAttempts),
        startTime: form.scheduledStart || null,
        endTime: form.scheduledEnd || null,
        difficulty: form.difficultyMode === 'ADAPTIVE' ? 'ADAPTIVE' : form.fixedDifficulty,
        isAdaptive: form.difficultyMode === 'ADAPTIVE',
        shuffleQuestions: form.shuffleQuestions,
        showResultsImmediately: form.showResultsImmediately,
      };
      const response = await createQuizApi(payload);
      const data = response?.data?.data;
      const quizId = data?.id || data?.quizId;
      if (!quizId) {
        throw new Error('Invalid quiz response');
      }
      toast.success('Quiz created successfully');
      navigate(`/teacher/quiz/${quizId}/questions`);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to create quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="create-quiz-page page-enter">
      <div className="create-shell glass-card">
        <div className="create-header">
          <div>
            <p className="section-label">Create Quiz</p>
            <h1>{stepTitles[step - 1]}</h1>
          </div>
          <div className="progress-pill">Step {step} of 3</div>
        </div>

        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        {step === 1 && (
          <section className="step-card">
            <label>
              Quiz Title <span className="required">*</span>
              <input value={form.title} onChange={(event) => updateForm('title', event.target.value)} placeholder="Enter quiz title" />
            </label>
            <label>
              Description
              <textarea value={form.description} onChange={(event) => updateForm('description', event.target.value)} placeholder="Optional description" />
            </label>
            <div className="form-grid">
              <label>
                Subject <span className="required">*</span>
                <input value={form.subject} onChange={(event) => updateForm('subject', event.target.value)} placeholder="e.g. Math" />
              </label>
              <label>
                Topic
                <input value={form.topic} onChange={(event) => updateForm('topic', event.target.value)} placeholder="e.g. Algebra" />
              </label>
            </div>
            <div className="form-grid">
              <label>
                Time Limit
                <div className="inline-input">
                  <input type="number" min="5" value={form.timeLimit} onChange={(event) => updateForm('timeLimit', event.target.value)} />
                  <span>minutes</span>
                </div>
              </label>
              <label>
                Passing Score
                <div className="slider-row">
                  <input type="range" min="0" max="100" step="5" value={form.passingScore} onChange={(event) => updateForm('passingScore', event.target.value)} />
                  <span>{form.passingScore}%</span>
                </div>
                <p className="slider-note">Students need {form.passingScore}% to pass.</p>
              </label>
            </div>
            <div className="form-grid">
              <label>
                Max Attempts
                <select value={form.maxAttempts} onChange={(event) => updateForm('maxAttempts', event.target.value)}>
                  {maxAttemptsOptions.map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label>
                Scheduled Start
                <input type="datetime-local" value={form.scheduledStart} onChange={(event) => updateForm('scheduledStart', event.target.value)} />
              </label>
            </div>
            <label>
              Scheduled End
              <input type="datetime-local" value={form.scheduledEnd} onChange={(event) => updateForm('scheduledEnd', event.target.value)} />
            </label>
          </section>
        )}

        {step === 2 && (
          <section className="step-card">
            <div className="setting-group">
              <h2>Difficulty Mode</h2>
              <div className="radio-grid">
                {difficultyModes.map((mode) => (
                  <label key={mode} className={`radio-card ${form.difficultyMode === mode ? 'active' : ''}`}>
                    <input type="radio" name="difficultyMode" value={mode} checked={form.difficultyMode === mode} onChange={(event) => updateForm('difficultyMode', event.target.value)} />
                    <strong>{mode === 'FIXED' ? '🎯 Fixed Difficulty' : '✨ AI Adaptive'}</strong>
                    <p>{mode === 'FIXED' ? 'Choose a single difficulty level for this quiz.' : 'Let the AI adjust difficulty as students progress.'}</p>
                  </label>
                ))}
              </div>
            </div>

            {form.difficultyMode === 'FIXED' && (
              <label>
                Fixed difficulty
                <select value={form.fixedDifficulty} onChange={(event) => updateForm('fixedDifficulty', event.target.value)}>
                  {['EASY', 'MEDIUM', 'HARD'].map((level) => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </label>
            )}

            <div className="toggle-row">
              <label className="toggle-label">
                <input type="checkbox" checked={form.shuffleQuestions} onChange={(event) => updateForm('shuffleQuestions', event.target.checked)} />
                Shuffle questions
              </label>
              <label className="toggle-label">
                <input type="checkbox" checked={form.showResultsImmediately} onChange={(event) => updateForm('showResultsImmediately', event.target.checked)} />
                Show results immediately
              </label>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="step-card review-card">
            <div className="review-row">
              <div>
                <h3>Quiz Details</h3>
                <p><strong>Title:</strong> {form.title || '—'}</p>
                <p><strong>Description:</strong> {form.description || '—'}</p>
                <p><strong>Subject:</strong> {form.subject || '—'}</p>
                <p><strong>Topic:</strong> {form.topic || '—'}</p>
              </div>
              <div>
                <h3>Timing</h3>
                <p><strong>Time Limit:</strong> {form.timeLimit} minutes</p>
                <p><strong>Passing Score:</strong> {form.passingScore}%</p>
                <p><strong>Max Attempts:</strong> {form.maxAttempts}</p>
                <p><strong>Start:</strong> {form.scheduledStart || 'Not scheduled'}</p>
                <p><strong>End:</strong> {form.scheduledEnd || 'Not scheduled'}</p>
              </div>
            </div>
            <div className="review-row">
              <div>
                <h3>Settings</h3>
                <p><strong>Difficulty Mode:</strong> {form.difficultyMode === 'FIXED' ? `Fixed (${form.fixedDifficulty})` : 'AI Adaptive'}</p>
                <p><strong>Shuffle questions:</strong> {form.shuffleQuestions ? 'Yes' : 'No'}</p>
                <p><strong>Show results immediately:</strong> {form.showResultsImmediately ? 'Yes' : 'No'}</p>
              </div>
            </div>
          </section>
        )}

        <section className="action-row">
          {step > 1 && (
            <button type="button" className="ghost-button" onClick={handleBack}>
              Back
            </button>
          )}
          {step < 3 ? (
            <button type="button" className="primary-button" onClick={handleNext}>
              Continue
            </button>
          ) : (
            <button type="button" className="primary-button" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Creating…' : 'Create Quiz'}
            </button>
          )}
        </section>
      </div>
    </main>
  );
}
