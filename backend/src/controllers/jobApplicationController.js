const JobApplication = require('../models/JobApplication');

const getApplications = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let query = { userId: req.user._id };

    if (status && status !== 'All') {
      query.status = status;
    }
    if (typeof search === 'string' && search.trim()) {
      const literal = search.trim().slice(0, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { companyName: { $regex: literal, $options: 'i' } },
        { jobRole: { $regex: literal, $options: 'i' } }
      ];
    }

    const applications = await JobApplication.find(query).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, applications });
  } catch (error) {
    next(error);
  }
};

const createApplication = async (req, res, next) => {
  try {
    const { companyName, jobRole, jobDescription, salary, location, applicationLink, applicationDate, interviewDate, recruiterContact, notes, status } = req.body;

    if (!companyName || !jobRole) {
      return res.status(400).json({ message: 'Company name and job role are required' });
    }

    const application = await JobApplication.create({
      userId: req.user._id,
      companyName,
      jobRole,
      jobDescription: jobDescription || '',
      salary: salary || '',
      location: location || 'Remote / Hybrid',
      applicationLink: applicationLink || '',
      applicationDate: applicationDate || new Date(),
      interviewDate,
      recruiterContact,
      notes: notes || '',
      status: status || 'Applied'
    });

    res.status(201).json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

const updateApplication = async (req, res, next) => {
  try {
    const editable = ['companyName', 'jobRole', 'jobDescription', 'salary', 'location', 'applicationLink',
      'applicationDate', 'interviewDate', 'recruiterContact', 'notes', 'status'];
    const updates = Object.fromEntries(editable.filter(field => Object.hasOwn(req.body, field))
      .map(field => [field, req.body[field]]));
    if (!Object.keys(updates).length) return res.status(400).json({ message: 'No editable fields were provided.' });

    const application = await JobApplication.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!application) return res.status(404).json({ message: 'Job application not found' });
    res.status(200).json({ success: true, application });
  } catch (error) {
    next(error);
  }
};

const deleteApplication = async (req, res, next) => {
  try {
    const application = await JobApplication.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!application) return res.status(404).json({ message: 'Job application not found' });
    res.status(200).json({ success: true, message: 'Application deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication
};
