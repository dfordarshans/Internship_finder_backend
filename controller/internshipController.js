const Internship = require('../Models/internshipModel');
const User = require('../Models/userModel');

// Create Internship (Company only)
exports.createInternship = async (req, res) => {
  try {
    const { title, department, workMode, duration, stipend, location, description, requirements } = req.body;

    const internship = await Internship.create({
      title,
      company: req.user._id,
      department,
      workMode,
      duration,
      stipend,
      location,
      description,
      requirements
    });

    await internship.populate('company', 'name email profile.companyName');

    res.status(201).json({
      success: true,
      message: 'Internship created successfully',
      internship
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get All Internships
exports.getAllInternships = async (req, res) => {
  try {
    const { department, workMode, location } = req.query;
    let filter = { isActive: true };

    if (department) filter.department = department;
    if (workMode) filter.workMode = workMode;
    if (location) filter.location = { $regex: location, $options: 'i' };

    const internships = await Internship.find(filter)
      .populate('company', 'name profile.companyName')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: internships.length,
      internships
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get Single Internship
exports.getInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('company', 'name email profile.companyName profile.companyDescription')
      .populate('applications.student', 'name email profile.phone');

    if (!internship) {
      return res.status(404).json({
        success: false,
        message: 'Internship not found'
      });
    }

    res.status(200).json({
      success: true,
      internship
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Apply for Internship (Student only)
exports.applyInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);

    if (!internship) {
      return res.status(404).json({
        success: false,
        message: 'Internship not found'
      });
    }

    // Check if already applied
    const existingApplication = internship.applications.find(
      app => app.student.toString() === req.user._id.toString()
    );

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this internship'
      });
    }

    // Add application
    internship.applications.push({
      student: req.user._id,
      appliedDate: new Date(),
      status: 'Under Review'
    });

    await internship.save();

    res.status(200).json({
      success: true,
      message: 'Application submitted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get My Applications (Student only)
exports.getMyApplications = async (req, res) => {
  try {
    const internships = await Internship.find({
      'applications.student': req.user._id
    }).populate('company', 'name profile.companyName');

    const applications = internships.map(internship => {
      const application = internship.applications.find(
        app => app.student.toString() === req.user._id.toString()
      );
      return {
        internshipId: internship._id,
        title: internship.title,
        company: internship.company,
        location: internship.location,
        stipend: internship.stipend,
        appliedDate: application.appliedDate,
        status: application.status
      };
    });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Get Company Internships (Company only)
exports.getCompanyInternships = async (req, res) => {
  try {
    const internships = await Internship.find({ company: req.user._id })
      .populate('applications.student', 'name email profile.phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: internships.length,
      internships
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Update Application Status (Company only)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { internshipId, studentId, status } = req.body;

    const internship = await Internship.findOne({
      _id: internshipId,
      company: req.user._id
    });

    if (!internship) {
      return res.status(404).json({
        success: false,
        message: 'Internship not found or unauthorized'
      });
    }

    const application = internship.applications.find(
      app => app.student.toString() === studentId
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    application.status = status;
    await internship.save();

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};