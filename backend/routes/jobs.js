import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { JobPosting, JobApplication, Farmer, Profile } from '../models.js';

const router = express.Router();

// Create Job (Protected)
router.post('/', authMiddleware, async (req, res) => {
  try {
    console.log('📝 Creating job with userId:', req.userId);
    console.log('📝 Request body:', req.body);
    
    const { title, description, requiredSkills, location, payRate, startDate, contactNumber } = req.body;
    const farmerId = req.userId;

    // Validate required fields
    if (!title || !description || !location || !payRate) {
      return res.status(400).json({ error: 'Missing required fields: title, description, location, payRate' });
    }

    const job = new JobPosting({
      farmerId,
      title,
      description,
      requiredSkills: requiredSkills || [],
      location,
      payRate,
      startDate,
      contactNumber,
      status: 'open'
    });

    console.log('💾 Saving job:', job);
    await job.save();
    console.log('✅ Job created successfully:', job._id);
    
    res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    console.error('❌ Create job error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get All Jobs
router.get('/', async (req, res) => {
  try {
    const { location, status } = req.query;
    let query = {};

    if (location) query.location = { $regex: location, $options: 'i' };
    if (status) query.status = status;

    const jobs = await JobPosting.find(query)
      .populate('farmerId', 'userId')
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get my jobs (for authenticated farmer)
router.get('/my-jobs', authMiddleware, async (req, res) => {
  try {
    // Try to resolve Farmer record first
    const farmer = await Farmer.findOne({ userId: req.userId });
    const query = farmer ? { farmerId: farmer._id } : { farmerId: req.userId };

    const jobs = await JobPosting.find(query).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    console.error('Get my jobs error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get Job by ID
router.get('/:id', async (req, res) => {
  try {
    const job = await JobPosting.findById(req.params.id).populate('farmerId');
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Job Status
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const job = await JobPosting.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ message: 'Job updated successfully', job });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Job
router.delete('/:id', async (req, res) => {
  try {
    await JobPosting.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Apply for Job
router.post('/:id/apply', async (req, res) => {
  try {
    const { labourerId, message } = req.body;

    const application = new JobApplication({
      jobId: req.params.id,
      labourerId,
      message,
      status: 'pending'
    });

    await application.save();
    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get Job Applications
router.get('/:id/applications', async (req, res) => {
  try {
    const applications = await JobApplication.find({ jobId: req.params.id })
      .populate('labourerId')
      .sort({ appliedAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update Application Status
router.put('/application/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const application = await JobApplication.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ message: 'Application updated successfully', application });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
