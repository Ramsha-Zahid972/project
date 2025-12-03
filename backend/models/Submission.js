import mongoose from 'mongoose';

// Nested schema for evaluations
const evaluationSchema = new mongoose.Schema({
  evaluator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Evaluator', // reference to evaluator model
    required: true
  },
  score: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  feedback: {
    type: String,
    trim: true,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const submissionSchema = new mongoose.Schema({
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  videoUrl: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['assigned', 'submitted', 'reviewed', 'approved', 'rejected'],
    default: 'assigned'
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedAt: {
    type: Date,
    default: Date.now
  },
  submittedAt: {
    type: Date
  },
  notes: {
    type: String,
    trim: true
  },
 
  evaluations: [evaluationSchema]
}, { timestamps: true });

export default mongoose.model('Submission', submissionSchema);
