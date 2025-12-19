const express = require('express');
const {
  createInternship,
  getAllInternships,
  getInternship,
  applyInternship,
  getMyApplications,
  getCompanyInternships,
  updateApplicationStatus
} = require('../controller/internshipController');
const { protect, restrictTo } = require('../controller/authController');

const router = express.Router();

// Public routes
router.get('/', getAllInternships);
router.get('/:id', getInternship);

// Protected routes
router.use(protect); // All routes below require authentication

// Student routes
router.post('/:id/apply', restrictTo('student'), applyInternship);
router.get('/student/applications', restrictTo('student'), getMyApplications);

// Company routes
router.post('/', restrictTo('company'), createInternship);
router.get('/company/internships', restrictTo('company'), getCompanyInternships);
router.patch('/applications/status', restrictTo('company'), updateApplicationStatus);

module.exports = router;