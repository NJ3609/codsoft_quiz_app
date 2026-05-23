const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const auth = require('../middleware/auth');

// GET /api/quizzes — list all public quizzes
router.get('/', async (req, res) => {
  try {
    const { category, search, sort = '-createdAt' } = req.query;
    const query = { isPublic: true };
    if (category && category !== 'All') query.category = category;
    if (search) query.title = { $regex: search, $options: 'i' };

    const quizzes = await Quiz.find(query)
      .populate('creator', 'username')
      .select('-questions.correctAnswer -questions.explanation')
      .sort(sort)
      .lean();

    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/quizzes/user/my — authenticated user's quizzes
router.get('/user/my', auth, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ creator: req.user.id }).sort('-createdAt').lean();
    res.json(quizzes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/quizzes/:id — get single quiz (without answers, for taking)
router.get('/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('creator', 'username')
      .select('-questions.correctAnswer -questions.explanation')
      .lean();
    if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });
    res.json(quiz);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/quizzes — create quiz (auth required)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, questions, timeLimit } = req.body;

    if (!title || !title.trim())
      return res.status(400).json({ message: 'Title is required.' });
    if (!questions || questions.length < 1)
      return res.status(400).json({ message: 'At least one question is required.' });

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question || !q.question.trim())
        return res.status(400).json({ message: `Question ${i + 1} text is required.` });
      if (!q.options || q.options.length < 2)
        return res.status(400).json({ message: `Question ${i + 1} needs at least 2 options.` });
      if (q.correctAnswer === undefined || q.correctAnswer < 0 || q.correctAnswer >= q.options.length)
        return res.status(400).json({ message: `Question ${i + 1} has an invalid correct answer.` });
    }

    const quiz = await Quiz.create({
      title: title.trim(),
      description: description?.trim() || '',
      category: category || 'General',
      questions,
      timeLimit: timeLimit || 0,
      creator: req.user.id,
    });

    await User.findByIdAndUpdate(req.user.id, { $inc: { quizzesCreated: 1 } });

    const populated = await quiz.populate('creator', 'username');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/quizzes/:id/submit — submit answers
router.post('/:id/submit', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });

    const { answers, userId } = req.body;
    if (!answers || !Array.isArray(answers))
      return res.status(400).json({ message: 'Answers array is required.' });

    let score = 0;
    const results = quiz.questions.map((q, i) => {
      const correct = q.correctAnswer;
      const selected = answers[i] !== undefined ? answers[i] : -1;
      const isCorrect = selected === correct;
      if (isCorrect) score++;
      return {
        question: q.question,
        options: q.options.map((o) => o.text),
        selected,
        correct,
        isCorrect,
        explanation: q.explanation || '',
      };
    });

    quiz.attempts += 1;
    await quiz.save();

    if (userId) {
      await User.findByIdAndUpdate(userId, { $inc: { quizzesTaken: 1 } });
    }

    res.json({
      score,
      total: quiz.questions.length,
      percentage: Math.round((score / quiz.questions.length) * 100),
      quizTitle: quiz.title,
      results,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/quizzes/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found.' });
    if (quiz.creator.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized to delete this quiz.' });

    await quiz.deleteOne();
    await User.findByIdAndUpdate(req.user.id, { $inc: { quizzesCreated: -1 } });
    res.json({ message: 'Quiz deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
