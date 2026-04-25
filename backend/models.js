import mongoose from 'mongoose';

// Profile Schema
const profileSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  phone: String,
  role: { type: String, enum: ['farmer', 'labourer'], required: true },
  location: String,
  avatarUrl: String,
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Farmer Schema
const farmerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', required: true },
  farmSize: Number,
  farmLocation: String,
  primaryCrops: [String],
  experienceYears: Number,
  verified: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  totalJobsPosted: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Labourer Schema
const labourerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Profile', required: true },
  skills: [String],
  experienceYears: Number,
  hourlyRate: Number,
  availability: { type: Boolean, default: true },
  rating: { type: Number, default: 0 },
  totalJobsCompleted: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Job Posting Schema
const jobPostingSchema = new mongoose.Schema({
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  requiredSkills: [String],
  location: { type: String, required: true },
  payRate: { type: Number, required: true },
  contactNumber: String,
  status: { type: String, enum: ['open', 'in_progress', 'completed', 'cancelled'], default: 'open' },
  startDate: Date,
  createdAt: { type: Date, default: Date.now }
});

// Job Application Schema
const jobApplicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'JobPosting', required: true },
  labourerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Labourer', required: true },
  message: String,
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  appliedAt: { type: Date, default: Date.now }
});

// Crop Schema
const cropSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, enum: ['cereals', 'pulses', 'vegetables', 'fruits', 'spices', 'cash_crops'], required: true },
  createdAt: { type: Date, default: Date.now }
});

// Price Prediction Schema
const pricePredictionSchema = new mongoose.Schema({
  cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
  location: { type: String, required: true },
  predictedPrice: { type: Number, required: true },
  predictionDate: { type: String, required: true },
  confidenceScore: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Farming Tool Schema
const farmingToolSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  benefits: [String],
  suitableCrops: [String],
  createdAt: { type: Date, default: Date.now }
});

// Tool Usage Schema
const toolUsageSchema = new mongoose.Schema({
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  toolId: { type: mongoose.Schema.Types.ObjectId, ref: 'FarmingTool', required: true },
  usageDate: { type: String, required: true },
  notes: String,
  effectivenessRating: Number,
  createdAt: { type: Date, default: Date.now }
});

export const Profile = mongoose.model('Profile', profileSchema);
export const Farmer = mongoose.model('Farmer', farmerSchema);
export const Labourer = mongoose.model('Labourer', labourerSchema);
export const JobPosting = mongoose.model('JobPosting', jobPostingSchema);
export const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);
export const Crop = mongoose.model('Crop', cropSchema);
export const PricePrediction = mongoose.model('PricePrediction', pricePredictionSchema);
export const FarmingTool = mongoose.model('FarmingTool', farmingToolSchema);
export const ToolUsage = mongoose.model('ToolUsage', toolUsageSchema);
