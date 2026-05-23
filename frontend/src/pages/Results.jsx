import { useEffect, useRef } from 'react'
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom'

export default function Results() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state } = useLocation()
  const results = state?.results
  const circleRef = useRef(null)

  useEffect(() => {
    if (!results) return
    const r = 68, circ = 2 * Math.PI * r
    const offset = circ - (results.percentage / 100) * circ
    if (circleRef.current) {
      circleRef.current.style.strokeDasharray = circ
      circleRef.current.style.strokeDashoffset = circ
      setTimeout(() => { if (circleRef.current) circleRef.current.style.strokeDashoffset = offset }, 100)
    }
  }, [results])

  if (!results) {
    return (
      <div className="results-page">
        <div className="alert alert-info">No results to display. <Link to="/quizzes" className="auth-link">Browse quizzes</Link>.</div>
      </div>
    )
  }

  const { score, total, percentage, quizTitle, results: items } = results
  const passed = percentage >= 60
  const color = percentage >= 80 ? '#10b981' : percentage >= 60 ? '#f59e0b' : '#ef4444'

  const verdict = percentage >= 80 ? '🏆 Excellent!' : percentage >= 60 ? '👍 Good Job!' : percentage >= 40 ? '📚 Keep Practicing' : '💪 Don\'t Give Up!'
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

  return (
    <div className="results-page">
      <div className="badge">{passed ? '✅ Completed' : '📋 Completed'}</div>
      <h1 className="section-title" style={{ marginBottom: 4 }}>
        Quiz <span className="gradient-text">Results</span>
      </h1>
      {quizTitle && <p style={{ color: 'var(--txt2)', marginBottom: 0 }}>{quizTitle}</p>}

      <div className="score-wrap fade-up">
        <div className="score-circle">
          <svg width="160" height="160" viewBox="0 0 160 160">
            <circle className="sc-bg" cx="80" cy="80" r="68" />
            <circle
              ref={circleRef}
              className="sc-fill"
              cx="80" cy="80" r="68"
              stroke={color}
              style={{ strokeDasharray: 2 * Math.PI * 68, strokeDashoffset: 2 * Math.PI * 68 }}
            />
          </svg>
          <div className="sc-text">
            <span className="sc-pct" style={{ color }}>{percentage}%</span>
            <span className="sc-lbl">Score</span>
          </div>
        </div>
        <div className="verdict" style={{ color }}>{verdict}</div>
        <div className="score-raw">{score} out of {total} correct</div>
      </div>

      <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>Answer Review</h2>
      <p style={{ fontSize: '0.85rem', color: 'var(--txt2)', marginBottom: 16 }}>See which answers were correct and why.</p>

      <div className="result-items">
        {items.map((item, i) => (
          <div className={`result-item ${item.isCorrect ? 'correct' : 'wrong'} fade-up`} key={i}>
            <div className="result-q-row">
              <span className="result-icon">{item.isCorrect ? '✅' : '❌'}</span>
              <span className="result-q">Q{i + 1}. {item.question}</span>
            </div>
            <div className="result-answers">
              <div className="result-your">
                Your answer:{' '}
                <b>{item.selected >= 0 ? `${LETTERS[item.selected]}. ${item.options[item.selected]}` : 'Not answered'}</b>
              </div>
              {!item.isCorrect && (
                <div className="result-correct-ans">
                  Correct: <b>{LETTERS[item.correct]}. {item.options[item.correct]}</b>
                </div>
              )}
              {item.explanation && (
                <div className="result-explanation">💡 {item.explanation}</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="results-actions">
        <button className="btn btn-ghost" onClick={() => navigate(`/quiz/${id}/take`)}>🔄 Retake Quiz</button>
        <Link to="/quizzes" className="btn btn-outline">Browse More</Link>
        <Link to="/create" className="btn btn-primary">Create a Quiz</Link>
      </div>
    </div>
  )
}
