import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function TakeQuiz() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [quiz, setQuiz] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState([])
  const [selected, setSelected] = useState(null)
  const [timeLeft, setTimeLeft] = useState(null)
  const timerRef = useRef(null)

  useEffect(() => {
    fetch(`/api/quizzes/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.message) { setError(data.message); return }
        setQuiz(data)
        setAnswers(new Array(data.questions.length).fill(-1))
        if (data.timeLimit > 0) setTimeLeft(data.timeLimit * 60)
      })
      .catch(() => setError('Failed to load quiz.'))
      .finally(() => setLoading(false))
  }, [id])

  const submit = useCallback(async (finalAnswers) => {
    clearInterval(timerRef.current)
    try {
      const res = await fetch(`/api/quizzes/${id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: finalAnswers, userId: user?.id }),
      })
      const data = await res.json()
      navigate(`/quiz/${id}/results`, { state: { results: data } })
    } catch {
      setError('Failed to submit. Please try again.')
    }
  }, [id, navigate, user])

  useEffect(() => {
    if (timeLeft === null) return
    if (timeLeft <= 0) { submit(answers); return }
    timerRef.current = setInterval(() => setTimeLeft(t => t - 1), 1000)
    return () => clearInterval(timerRef.current)
  }, [timeLeft, answers, submit])

  const selectAnswer = (idx) => { if (selected === null) setSelected(idx) }

  const next = () => {
    const updated = [...answers]
    updated[current] = selected ?? -1
    setAnswers(updated)
    if (current < quiz.questions.length - 1) {
      setCurrent(c => c + 1)
      setSelected(null)
    } else {
      submit(updated)
    }
  }

  const prev = () => {
    if (current === 0) return
    const updated = [...answers]
    updated[current] = selected ?? -1
    setAnswers(updated)
    setCurrent(c => c - 1)
    setSelected(answers[current - 1] === -1 ? null : answers[current - 1])
  }

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  const pct = quiz ? Math.round(((current) / quiz.questions.length) * 100) : 0
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

  if (loading) return <div className="spinner"><div className="spin" /></div>
  if (error) return <div className="quiz-wrap"><div className="alert alert-error">{error}</div></div>
  if (!quiz) return null

  const q = quiz.questions[current]

  return (
    <div className="quiz-wrap">
      <div className="quiz-info-row">
        <span>Question {current + 1} of {quiz.questions.length}</span>
        {timeLeft !== null && (
          <span className={`timer${timeLeft < 60 ? ' urgent' : ''}`}>
            ⏱ {fmt(timeLeft)}
          </span>
        )}
      </div>

      <div className="progress-bar-wrap">
        <div className="progress-bar" style={{ width: `${pct}%` }} />
      </div>

      <div style={{ marginBottom: 6, color: 'var(--txt3)', fontSize: '0.8rem' }}>
        {quiz.category} • {quiz.title}
      </div>

      <div className="quiz-q-box fade-in" key={current}>{q.question}</div>

      <div className="opts-grid">
        {q.options.map((opt, i) => (
          <button
            key={i}
            id={`opt-${i}`}
            className={`opt-btn${selected === i ? ' selected' : ''}`}
            onClick={() => selectAnswer(i)}
            disabled={selected !== null}
          >
            <span className="opt-letter">{LETTERS[i]}</span>
            {opt.text}
          </button>
        ))}
      </div>

      <div className="quiz-nav">
        <button className="btn btn-ghost" onClick={prev} disabled={current === 0}>← Back</button>
        <button
          id="quiz-next"
          className="btn btn-primary"
          onClick={next}
          disabled={selected === null}
        >
          {current < quiz.questions.length - 1 ? 'Next →' : '🏁 Submit Quiz'}
        </button>
      </div>
    </div>
  )
}
