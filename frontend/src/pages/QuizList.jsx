import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const CATS = ['All', 'General', 'Science', 'History', 'Geography', 'Math', 'Technology', 'Sports', 'Entertainment', 'Art', 'Language']

export default function QuizList() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (category !== 'All') params.set('category', category)
    if (search.trim()) params.set('search', search.trim())
    fetch(`/api/quizzes?${params}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setQuizzes(data)
        else setError('Failed to load quizzes.')
      })
      .catch(() => setError('Network error.'))
      .finally(() => setLoading(false))
  }, [search, category])

  return (
    <div className="page">
      <div style={{ marginBottom: 28 }}>
        <div className="badge">📚 Quiz Library</div>
        <h1 className="section-title">Browse <span className="gradient-text">Quizzes</span></h1>
        <p className="section-sub">Discover quizzes on any topic. Take one now!</p>
      </div>

      <div className="quizlist-controls">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            id="quiz-search"
            className="form-input search-input"
            type="text"
            placeholder="Search quizzes…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          id="quiz-category-filter"
          className="form-select"
          style={{ width: 'auto' }}
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          {CATS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="spinner"><div className="spin" /></div>
      ) : quizzes.length === 0 ? (
        <div className="empty-state fade-in">
          <div className="empty-icon">🔎</div>
          <div className="empty-title">No quizzes found</div>
          <p>Try a different search or <Link to="/create" className="auth-link">create one</Link>!</p>
        </div>
      ) : (
        <div className="quizzes-grid">
          {quizzes.map(q => (
            <div className="quiz-card fade-up" key={q._id}>
              <span className="quiz-cat">{q.category || 'General'}</span>
              <div className="quiz-card-title">{q.title}</div>
              {q.description && <div className="quiz-card-desc">{q.description}</div>}
              <div className="quiz-meta">
                <span>❓ {q.questions?.length || 0} questions</span>
                {q.timeLimit > 0 && <span>⏱ {q.timeLimit}m</span>}
                <span>🎯 {q.attempts || 0} attempts</span>
              </div>
              <div className="quiz-footer">
                <span className="quiz-creator">by {q.creator?.username || 'Unknown'}</span>
                <Link to={`/quiz/${q._id}/take`} className="btn btn-primary btn-sm">
                  Take Quiz →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
