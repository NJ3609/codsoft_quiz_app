import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const features = [
  { icon: '✏️', title: 'Create Quizzes', desc: 'Build custom quizzes with multiple-choice questions, set time limits, and add explanations for each answer.' },
  { icon: '🎯', title: 'Take Quizzes', desc: 'Browse hundreds of quizzes across all topics. Get instant feedback and see how you score.' },
  { icon: '📊', title: 'Instant Results', desc: 'See your score immediately after completing a quiz, with a full breakdown of right and wrong answers.' },
  { icon: '🏷️', title: 'Categories', desc: 'Filter quizzes by category — Science, History, Math, Tech, Sports, and much more.' },
  { icon: '🔐', title: 'User Accounts', desc: 'Create an account to track your quizzes and manage everything you create in one place.' },
  { icon: '📱', title: 'Mobile Ready', desc: 'Fully responsive design that works beautifully on phones, tablets, and desktop screens.' },
]

export default function Home() {
  const { user } = useAuth()

  return (
    <>
      <section className="hero">
        <div className="badge">⚡ The Ultimate Quiz Platform</div>
        <h1 className="hero-title">
          Create & Take<br />
          <span className="gradient-text">Quizzes Instantly</span>
        </h1>
        <p className="hero-sub">
          Build interactive quizzes in minutes. Share them with anyone. Get instant scores and detailed feedback.
        </p>
        <div className="hero-actions">
          <Link to="/quizzes" className="btn btn-primary btn-lg">Browse Quizzes</Link>
          {user
            ? <Link to="/create" className="btn btn-outline btn-lg">Create a Quiz</Link>
            : <Link to="/register" className="btn btn-outline btn-lg">Get Started Free</Link>
          }
        </div>
        <div className="hero-stats">
          {[['∞', 'Quizzes Available'], ['📝', 'Create in Minutes'], ['⚡', 'Instant Feedback'], ['📱', 'Any Device']].map(([num, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div className="stat-num">{num}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="features">
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <div className="badge">Everything you need</div>
          <h2 className="section-title">Why <span className="gradient-text">QuizCraft?</span></h2>
          <p className="section-sub">A complete platform for quiz creation and discovery, built for learners and educators alike.</p>
        </div>
        <div className="features-grid">
          {features.map(f => (
            <div className="feature-card fade-up" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <div className="feature-title">{f.title}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '80px 24px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <h2 className="section-title">Ready to <span className="gradient-text">get started?</span></h2>
        <p className="section-sub" style={{ margin: '12px auto 32px', maxWidth: 480 }}>
          Join thousands of users creating and taking quizzes every day.
        </p>
        {user
          ? <Link to="/create" className="btn btn-primary btn-lg">Create Your Quiz</Link>
          : <Link to="/register" className="btn btn-primary btn-lg">Create Free Account</Link>
        }
      </section>
    </>
  )
}
