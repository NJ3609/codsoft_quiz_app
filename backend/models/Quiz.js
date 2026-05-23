const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({ text: { type: String, required: true } });

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true, trim: true },
  options: { type: [optionSchema], required: true, validate: v => v.length >= 2 },
  correctAnswer: { type: Number, required: true, min: 0 },
  explanation: { type: String, default: '' },
});

const CATEGORIES = ['General', 'Science', 'History', 'Geography', 'Math', 'Technology', 'Sports', 'Entertainment', 'Art', 'Language'];

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 500 },
    category: { type: String, default: 'General', enum: CATEGORIES },
    questions: { type: [questionSchema], required: true, validate: v => v.length >= 1 },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    timeLimit: { type: Number, default: 0, min: 0 }, // 0 = no limit, in minutes
    attempts: { type: Number, default: 0 },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

quizSchema.virtual('questionCount').get(function () {
  return this.questions.length;
});

module.exports = mongoose.model('Quiz', quizSchema);
