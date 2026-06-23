import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  createQuestionApi,
  deleteQuestionApi,
  getQuestionsByQuizApi,
  getQuizByIdApi,
  publishQuizApi,
  updateQuestionApi,
} from '../api/index';
import './ManageQuestionsPage.css';

const initialQuestionState = {
  questionText: '',
  questionType: 'MCQ',
  difficulty: 'MEDIUM',
  points: 1,
  explanation: '',
  options: [
    { localId: 1, text: '', isCorrect: true },
    { localId: 2, text: '', isCorrect: false },
  ],
};

export default function ManageQuestionsPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [questionForm, setQuestionForm] = useState(initialQuestionState);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const dragIndex = useRef(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [quizResponse, questionResponse] = await Promise.all([
          getQuizByIdApi(quizId),
          getQuestionsByQuizApi(quizId),
        ]);
        setQuiz(quizResponse?.data?.data || null);
        setQuestions(questionResponse?.data?.data || []);
      } catch (error) {
        toast.error(error?.response?.data?.message || error.message || 'Unable to load quiz data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [quizId]);

  const resetForm = () => {
    setQuestionForm(initialQuestionState);
    setEditingId(null);
    setFormOpen(false);
  };

  const handleFormChange = (field, value) => {
    setQuestionForm((current) => ({ ...current, [field]: value }));
  };

  const handleOptionChange = (localId, value) => {
    setQuestionForm((current) => ({
      ...current,
      options: current.options.map((option) =>
        option.localId === localId ? { ...option, text: value } : option
      ),
    }));
  };

  const handleCorrectOption = (localId) => {
    setQuestionForm((current) => ({
      ...current,
      options: current.options.map((option) => ({
        ...option,
        isCorrect: option.localId === localId,
      })),
    }));
  };

  const handleAddOption = () => {
    setQuestionForm((current) => ({
      ...current,
      options: [...current.options, { localId: Date.now(), text: '', isCorrect: false }],
    }));
  };

  const handleRemoveOption = (localId) => {
    setQuestionForm((current) => ({
      ...current,
      options: current.options.filter((option) => option.localId !== localId),
    }));
  };

  const handleSaveQuestion = async () => {
    const data = {
      questionText: questionForm.questionText.trim(),
      questionType: questionForm.questionType,
      difficulty: questionForm.difficulty,
      points: Number(questionForm.points),
      explanation: questionForm.explanation.trim(),
      options: questionForm.options.map((option) => ({
        optionText: option.text.trim(),
        isCorrect: option.isCorrect,
      })),
    };

    if (!data.questionText) {
      toast.error('Question text is required.');
      return;
    }
    if (data.options.length < 2) {
      toast.error('At least two answer options are required.');
      return;
    }
    if (!data.options.some((option) => option.isCorrect)) {
      toast.error('Please mark one correct answer.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateQuestionApi(editingId, data);
        toast.success('Question updated successfully');
      } else {
        await createQuestionApi(quizId, data);
        toast.success('Question added successfully');
      }
      const questionResponse = await getQuestionsByQuizApi(quizId);
      setQuestions(questionResponse?.data?.data || []);
      resetForm();
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to save question');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (questionId) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await deleteQuestionApi(questionId);
      setQuestions((current) => current.filter((item) => item.id !== questionId));
      toast.success('Question deleted');
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to delete question');
    }
  };

  const handleEdit = (question) => {
    setEditingId(question.id);
    setQuestionForm({
      questionText: question.questionText || '',
      questionType: question.questionType || 'MCQ',
      difficulty: question.difficulty || 'MEDIUM',
      points: question.points || 1,
      explanation: question.explanation || '',
      options: (question.options || []).map((option, index) => ({
        localId: option.id || index,
        text: option.optionText || '',
        isCorrect: option.isCorrect || false,
      })),
    });
    setFormOpen(true);
  };

  const handlePublishQuiz = async () => {
    try {
      await publishQuizApi(quizId);
      toast.success('Quiz published successfully');
      const refreshed = await getQuizByIdApi(quizId);
      setQuiz(refreshed?.data?.data || quiz);
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message || 'Unable to publish quiz');
    }
  };

  const difficultyCounts = useMemo(() => {
    return questions.reduce((acc, question) => {
      const level = question.difficulty || 'MEDIUM';
      acc[level] = (acc[level] || 0) + 1;
      return acc;
    }, { EASY: 0, MEDIUM: 0, HARD: 0 });
  }, [questions]);

  const handleDragStart = (index) => {
    dragIndex.current = index;
  };

  const handleDrop = (index) => {
    const fromIndex = dragIndex.current;
    if (fromIndex === null || fromIndex === index) return;
    const updated = [...questions];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(index, 0, moved);
    setQuestions(updated);
    dragIndex.current = null;
  };

  return (
    <main className="manage-questions-page page-enter">
      <div className="questions-shell glass-card">
        <div className="page-topbar">
          <div>
            <p className="section-label">Manage Questions</p>
            <h1>{quiz?.title || 'Quiz Questions'}</h1>
            <p className="page-copy">Add and organize questions for your quiz.</p>
          </div>
          <div className="top-actions">
            {questions.length >= 1 && (
              <button type="button" className="primary-button" onClick={handlePublishQuiz}>
                Publish Quiz
              </button>
            )}
            <button type="button" className="ghost-button" onClick={() => navigate('/teacher/dashboard')}>
              Back to dashboard
            </button>
          </div>
        </div>

        <div className="difficulty-summary">
          <span className="difficulty-pill easy">{difficultyCounts.EASY} EASY</span>
          <span className="difficulty-pill medium">{difficultyCounts.MEDIUM} MEDIUM</span>
          <span className="difficulty-pill hard">{difficultyCounts.HARD} HARD</span>
        </div>

        <div className="expand-card">
          <button type="button" className="expand-toggle" onClick={() => setFormOpen((current) => !current)}>
            {formOpen ? 'Hide question form' : editingId ? 'Edit question' : 'Add question'}
          </button>
          {formOpen && (
            <div className="question-form-card">
              <label>
                Question text
                <textarea value={questionForm.questionText} onChange={(event) => handleFormChange('questionText', event.target.value)} placeholder="Write the question here" />
              </label>

              <div className="form-grid">
                <label>
                  Question type
                  <select value={questionForm.questionType} onChange={(event) => handleFormChange('questionType', event.target.value)}>
                    <option value="MCQ">MCQ</option>
                    <option value="TRUE_FALSE">True/False</option>
                    <option value="MULTI_SELECT">Multi-Select</option>
                  </select>
                </label>
                <label>
                  Difficulty
                  <select value={questionForm.difficulty} onChange={(event) => handleFormChange('difficulty', event.target.value)}>
                    <option value="EASY">EASY</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HARD">HARD</option>
                  </select>
                </label>
                <label>
                  Points
                  <input type="number" min="1" value={questionForm.points} onChange={(event) => handleFormChange('points', event.target.value)} />
                </label>
              </div>

              <label>
                Explanation
                <textarea value={questionForm.explanation} onChange={(event) => handleFormChange('explanation', event.target.value)} placeholder="Optional explanation for the correct answer" />
              </label>

              <div className="options-section">
                <div className="options-header">
                  <span>Answer options</span>
                  <button type="button" className="secondary-button" onClick={handleAddOption} disabled={questionForm.options.length >= 6}>
                    Add option
                  </button>
                </div>
                <div className="options-list">
                  {questionForm.options.map((option, index) => (
                    <div key={option.localId} className="option-row">
                      <label className="option-radio">
                        <input type="radio" name="correctOption" checked={option.isCorrect} onChange={() => handleCorrectOption(option.localId)} />
                        <span>Correct</span>
                      </label>
                      <input
                        type="text"
                        value={option.text}
                        onChange={(event) => handleOptionChange(option.localId, event.target.value)}
                        placeholder={`Option ${index + 1}`}
                      />
                      {questionForm.options.length > 2 && (
                        <button type="button" className="ghost-button small" onClick={() => handleRemoveOption(option.localId)}>
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="primary-button" onClick={handleSaveQuestion} disabled={saving}>
                  {saving ? 'Saving…' : editingId ? 'Save Question' : 'Add Question'}
                </button>
                <button type="button" className="ghost-button" onClick={resetForm}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <section className="question-list">
          {loading ? (
            <p className="table-loading">Loading questions…</p>
          ) : questions.length ? (
            questions.map((question, index) => (
              <article
                key={question.id || question.localId}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => handleDrop(index)}
                className="question-card"
              >
                <div className="question-card-top">
                  <div>
                    <h3>{question.questionText}</h3>
                    <div className="question-meta">
                      <span className="badge difficulty">{question.difficulty || 'MEDIUM'}</span>
                      <span className="badge type">{question.questionType}</span>
                      <span className="badge points">{question.points} pts</span>
                    </div>
                  </div>
                  <div className="question-actions">
                    <button type="button" className="ghost-button small" onClick={() => handleEdit(question)}>
                      Edit
                    </button>
                    <button type="button" className="ghost-button small" onClick={() => handleDelete(question.id)}>
                      Delete
                    </button>
                  </div>
                </div>
                <div className="correct-answer-row">
                  <span className="question-label">Correct answer:</span>
                  <span>{(question.options || []).find((option) => option.isCorrect)?.optionText || 'Not set'}</span>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">No questions added yet. Add the first question above.</div>
          )}
        </section>
      </div>
    </main>
  );
}
