import express from 'express';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Profile, Farmer, Labourer } from '../models.js';

const router = express.Router();
const getJwtSecret = () => process.env.JWT_SECRET || 'your_jwt_secret_key_change_this_in_production';

// Sign Up
router.post('/signup', async (req, res) => {
  try {
    console.log('📝 Signup attempt:', req.body.email);
    const { email, password, fullName, role, phone, location } = req.body;

    // Validate required fields
    if (!email || !password || !fullName || !role) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ error: 'Missing required fields: email, password, fullName, role' });
    }

    // Check if user exists
    const existingUser = await Profile.findOne({ email });
    if (existingUser) {
      console.log('❌ User already exists:', email);
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const salt = await bcryptjs.genSalt(10);
    const passwordHash = await bcryptjs.hash(password, salt);

    // Create profile
    const profile = new Profile({
      email,
      fullName,
      role,
      phone,
      location,
      passwordHash
    });
    console.log('💾 Saving profile...');
    await profile.save();
    console.log('✅ Profile saved:', profile._id);

    // Create role-specific record
    if (role === 'farmer') {
      const farmer = new Farmer({
        userId: profile._id,
        experienceYears: 0,
        verified: false,
        rating: 0,
        totalJobsPosted: 0
      });
      await farmer.save();
      console.log('✅ Farmer record created');
    } else if (role === 'labourer') {
      const labourer = new Labourer({
        userId: profile._id,
        skills: [],
        experienceYears: 0,
        availability: true,
        rating: 0,
        totalJobsCompleted: 0
      });
      await labourer.save();
      console.log('✅ Labourer record created');
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: profile._id, email: profile.email, role: profile.role },
      getJwtSecret(),
      { expiresIn: '24h' }
    );

    console.log('✅ Signup successful for:', email);
    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: profile._id,
        email: profile.email,
        fullName: profile.fullName,
        role: profile.role
      }
    });
  } catch (error) {
    console.error('❌ Signup error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Sign In
router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const profile = await Profile.findOne({ email });
    if (!profile) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await bcryptjs.compare(password, profile.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: profile._id, email: profile.email, role: profile.role },
      getJwtSecret(),
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: profile._id,
        email: profile.email,
        fullName: profile.fullName,
        role: profile.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify Token
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const profile = await Profile.findById(decoded.userId);

    if (!profile) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: profile._id,
        email: profile.email,
        fullName: profile.fullName,
        role: profile.role
      }
    });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
