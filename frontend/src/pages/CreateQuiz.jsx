import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const CATS = ['General', 'Science', 'History', 'Geography', 'Math', 'Technology', 'Sports', 'Entertainment', 'Art', 'Language']

const makeOption = () => ({ text: '' })
const makeQuestion = () => ({
  question: '', options: [makeOption(), makeOption(), makeOption(), makeOption()],
  correctAnswer: 0, explanation: '',
})

export default function CreateQuiz() {
  const { authFetch } = useAuth()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('General')
  const [timeLimit, setTimeLimit] = useState(0)
  const [questions, setQuestions] = useState([makeQuestion()])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const setQ = (i, field, val) =>
    setQuestions(qs => qs.map((q, idx) => idx === i ? { ...q, [field]: val } : q))

  const setOpt = (qi, oi, val) =>
    setQuestions(qs => qs.map((q, i) => i === qi
      ? { ...q, options: q.options.map((o, j) => j === oi ? { text: val } : o) }
      : q))

  const addOption = (qi) =>
    setQuestions(qs => qs.map((q, i) => i === qi && q.options.length < 6
      ? { ...q, options: [...q.options, makeOption()] } : q))

  const removeOption = (qi, oi) =>
    setQuestions(qs => qs.map((q, i) => {
      if (i !== qi || q.options.length <= 2) return q
      const opts = q.options.filter((_, j) => j !== oi)
      const correct = q.correctAnswer >= opts.length ? opts.length - 1 : q.correctAnswer
      return { ...q, options: opts, correctAnswer: correct }
    }))

  const addQuestion = () => setQuestions(qs => [...qs, makeQuestion()])
  const removeQuestion = (i) => setQuestions(qs => qs.length > 1 ? qs.filter((_, j) => j !== i) : qs)

  const submit = async e => {
    e.preventDefault()
    setError('')
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (!q.question.trim()) { setError(`Question ${i + 1} text is empty.`); return }
      if (q.options.some(o => !o.text.trim())) { setError(`All options in question ${i + 1} must be filled.`); return }
    }
    setLoading(true)
    try {
      const res = await authFetch('/api/quizzes', {
        method: 'POST',
        body: JSON.stringify({ title, description, category, timeLimit: Number(timeLimit), questions }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message); return }
      navigate('/quizzes')
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-page">
      <div style={{ marginBottom: 28 }}>
        <div className="badge">✏️ Quiz Builder</div>
        <h1 className="section-title">Create a <span className="gradient-text">Quiz</span></h1>
        <p className="section-sub">Build your quiz below. Add questions, options, and mark the correct answer.</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={submit}>
        {/* Meta */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 22, marginBottom: 20 }}>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label className="form-label">Quiz Title *</label>
            <input id="quiz-title" className="form-input" placeholder="e.g. World Capitals Quiz" value={title}
              onChange={e => setTitle(e.target.value)} required maxLength={120} />
          </div>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label className="form-label">Description</label>
            <textarea id="quiz-desc" className="form-textarea" placeholder="What is this quiz about?" value={description}
              onChange={e => setDescription(e.target.value)} maxLength={500} rows={2} />
          </div>
          <div className="meta-grid">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select id="quiz-category" className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                {CATS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Time Limit (minutes, 0 = none)</label>
              <input id="quiz-timelimit" className="form-input" type="number" min={0} max={180} value={timeLimit}
                onChange={e => setTimeLimit(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Questions */}
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--txt2)', marginBottom: 12, marginTop: 4 }}>
          Questions ({questions.length})
        </h2>

        {questions.map((q, qi) => (
          <div className="question-block" key={qi}>
            <div className="q-header">
              <span className="q-num">Q{qi + 1}</span>
              {questions.length > 1 && (
                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeQuestion(qi)}>Remove</button>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">Question *</label>
              <input id={`q-${qi}-text`} className="form-input" placeholder="Enter your question…" value={q.question}
                onChange={e => setQ(qi, 'question', e.target.value)} required />
            </div>

            <div className="form-label" style={{ marginBottom: 8 }}>
              Options — select the correct answer <span style={{ color: 'var(--txt3)' }}>(click radio button)</span>
            </div>
            <div className="options-list">
              {q.options.map((opt, oi) => (
                <div className="option-row" key={oi}>
                  <input
                    id={`q-${qi}-correct-${oi}`}
                    type="radio"
                    name={`correct-${qi}`}
                    className="radio-btn"
                    checked={q.correctAnswer === oi}
                    onChange={() => setQ(qi, 'correctAnswer', oi)}
                    title="Mark as correct answer"
                  />
                  <input
                    id={`q-${qi}-opt-${oi}`}
                    className="form-input option-input"
                    placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                    value={opt.text}
                    onChange={e => setOpt(qi, oi, e.target.value)}
                    required
                  />
                  {q.options.length > 2 && (
                    <button type="button" className="remove-opt" onClick={() => removeOption(qi, oi)} title="Remove option">✕</button>
                  )}
                </div>
              ))}
            </div>
            {q.options.length < 6 && (
              <button type="button" className="add-opt-btn" onClick={() => addOption(qi)}>+ Add Option</button>
            )}

            <div className="form-group" style={{ marginTop: 14 }}>
              <label className="form-label">Explanation (optional)</label>
              <input id={`q-${qi}-explanation`} className="form-input" placeholder="Why is that the correct answer?" value={q.explanation}
                onChange={e => setQ(qi, 'explanation', e.target.value)} />
            </div>
          </div>
        ))}

        <button type="button" className="add-q-btn" onClick={addQuestion}>＋ Add Another Question</button>

        <div className="create-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate('/quizzes')}>Cancel</button>
          <button id="create-submit" type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Publishing…' : '🚀 Publish Quiz'}
          </button>
        </div>
      </form>
    </div>
  )
}
