const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Internship title is required'],
    trim: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Company is required']
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: ['Software Development', 'Marketing', 'Data Science', 'Design', 'Finance', 'Human Resources']
  },
  workMode: {
    type: String,
    required: [true, 'Work mode is required'],
    enum: ['Remote', 'On-site', 'Hybrid']
  },
  duration: {
    type: String,
    required: [true, 'Duration is required'],
    enum: ['1-3 months', '3-6 months', '6-12 months']
  },
  stipend: {
    type: Number,
    required: [true, 'Stipend is required'],
    min: 0
  },
  location: {
    type: String,
    required: [true, 'Location is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  requirements: [String],
  isActive: {
    type: Boolean,
    default: true
  },
  applications: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    appliedDate: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'],
      default: 'Under Review'
    }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Internship', internshipSchema);