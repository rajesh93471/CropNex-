import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import connectDB from './db.js';
import authRoutes from './routes/auth.js';
import jobRoutes from './routes/jobs.js';
import cropRoutes from './routes/crops.js';
import toolRoutes from './routes/tools.js';
import weatherRoutes from './routes/weather.js';

dotenv.config({ path: new URL('./.env', import.meta.url) });

const app = express();
const PORT = process.env.PORT || 5000;

const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: ALLOWED_ORIGINS,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

const createMockAuthRouter = () => {
  const router = express.Router();

  router.post('/signup', (req, res) => {
    const email = req.body?.email || 'demo@cropnex.local';
    const role = req.body?.role || 'farmer';
    res.status(201).json({
      message: 'Mock signup successful',
      token: 'mock-token',
      user: {
        id: 'demo-user',
        email,
        fullName: req.body?.fullName || 'Demo User',
        role
      }
    });
  });

  router.post('/signin', (req, res) => {
    const email = req.body?.email || 'demo@cropnex.local';
    res.json({
      message: 'Mock login successful',
      token: 'mock-token',
      user: {
        id: 'demo-user',
        email,
        fullName: 'Demo User',
        role: 'farmer'
      }
    });
  });

  router.get('/me', (req, res) => {
    res.json({
      user: {
        id: 'demo-user',
        email: 'demo@cropnex.local',
        fullName: 'Demo User',
        role: 'farmer'
      }
    });
  });

  return router;
};

const createMockJobRouter = () => {
  const router = express.Router();
  const jobs = [
    {
      id: 'job-1',
      title: 'Harvesting Support',
      description: 'Need 4 workers for paddy harvesting for 3 days.',
      location: 'Guntur',
      pay_rate: 800,
      status: 'open',
      required_skills: ['Harvesting', 'Field Work'],
      created_at: new Date().toISOString(),
      farmer: { full_name: 'Ramesh' }
    },
    {
      id: 'job-2',
      title: 'Irrigation Maintenance',
      description: 'Canal and drip line check for vegetable field.',
      location: 'Vijayawada',
      pay_rate: 950,
      status: 'open',
      required_skills: ['Irrigation'],
      created_at: new Date(Date.now() - 86400000).toISOString(),
      farmer: { full_name: 'Suresh' }
    }
  ];

  router.get('/', (req, res) => {
    const { location, status } = req.query;
    let filtered = jobs.slice();
    if (status) filtered = filtered.filter((job) => job.status === status);
    if (location) {
      filtered = filtered.filter((job) =>
        job.location.toLowerCase().includes(String(location).toLowerCase())
      );
    }
    res.json(filtered);
  });

  router.get('/my-jobs', (req, res) => {
    res.json(jobs.slice(0, 1));
  });

  router.get('/:id/applications', (req, res) => {
    res.json([
      {
        id: 'app-1',
        job_id: req.params.id,
        labourer: { full_name: 'Mahesh', phone: '9999999999' },
        message: 'Available immediately',
        status: 'pending',
        applied_at: new Date().toISOString()
      }
    ]);
  });

  router.post('/', (req, res) => {
    res.status(201).json({
      message: 'Mock job created successfully',
      job: {
        id: `job-${jobs.length + 1}`,
        ...req.body,
        status: 'open',
        created_at: new Date().toISOString()
      }
    });
  });

  router.post('/:id/apply', (req, res) => {
    res.status(201).json({
      message: 'Mock application submitted successfully',
      application: {
        id: 'app-new',
        jobId: req.params.id,
        ...req.body,
        status: 'pending'
      }
    });
  });

  router.put('/application/:id/status', (req, res) => {
    res.json({
      message: 'Mock application updated successfully',
      application: {
        id: req.params.id,
        status: req.body?.status || 'accepted'
      }
    });
  });

  router.get('/:id', (req, res) => {
    const job = jobs.find((item) => item.id === req.params.id) || jobs[0];
    res.json(job);
  });

  return router;
};

const createMockToolRouter = () => {
  const router = express.Router();
  const tools = [
    {
      id: 'tool-1',
      name: 'Soil Health Testing Kit',
      category: 'Soil Analysis',
      description: 'Portable testing device for soil pH and nutrients.',
      benefits: ['Fast testing', 'Portable'],
      suitable_crops: ['Rice', 'Wheat', 'Vegetables'],
      cost_estimate: 8500,
      usage_count: 289,
      avg_rating: 4.4
    },
    {
      id: 'tool-2',
      name: 'Smart Drip Irrigation',
      category: 'Water Management',
      description: 'Automated irrigation monitoring with flow alerts.',
      benefits: ['Water savings', 'Mobile alerts'],
      suitable_crops: ['Tomato', 'Cotton', 'Chili'],
      cost_estimate: 45000,
      usage_count: 156,
      avg_rating: 4.6
    }
  ];

  router.get('/', (req, res) => {
    res.json(tools);
  });

  router.get('/categories/all', (req, res) => {
    res.json([...new Set(tools.map((tool) => tool.category))]);
  });

  router.get('/:id', (req, res) => {
    const tool = tools.find((item) => item.id === req.params.id) || tools[0];
    res.json(tool);
  });

  router.post('/', (req, res) => {
    res.status(201).json({
      message: 'Mock tool created successfully',
      tool: {
        id: `tool-${tools.length + 1}`,
        ...req.body
      }
    });
  });

  router.post('/usage', (req, res) => {
    res.status(201).json({
      message: 'Mock tool usage recorded successfully',
      usage: req.body
    });
  });

  router.get('/usage/:farmerId', (req, res) => {
    res.json([]);
  });

  return router;
};

const createMockCropRouter = () => {
  const router = express.Router();
  const crops = [
    { _id: 'demo-rice', name: 'Rice', category: 'cereals', createdAt: new Date().toISOString() },
    { _id: 'demo-wheat', name: 'Wheat', category: 'cereals', createdAt: new Date().toISOString() },
    { _id: 'demo-tomato', name: 'Tomato', category: 'vegetables', createdAt: new Date().toISOString() }
  ];

  router.get('/', (req, res) => {
    res.json(crops);
  });

  router.get('/search/:term', (req, res) => {
    const term = String(req.params.term || '').toLowerCase();
    res.json(crops.filter((crop) => crop.name.toLowerCase().includes(term)));
  });

  router.get('/predictions/all', (req, res) => {
    const location = String(req.query.location || 'Andhra Pradesh');
    const now = new Date();
    const predictions = Array.from({ length: 20 }, (_, index) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (20 - index));
      return {
        _id: `pred-${index + 1}`,
        cropId: 'demo-rice',
        crop: crops[0],
        location,
        predictedPrice: 2450 + Math.sin(index / 2) * 120 + (index % 3) * 18,
        predictionDate: date.toISOString().split('T')[0],
        confidenceScore: 74 + (index % 6),
        createdAt: date.toISOString()
      };
    });
    res.json(predictions);
  });

  router.post('/predictions/mandi-advanced', async (req, res) => {
    const { default: MandiPricePredictionService } = await import('./services/mandiPricePredictionService.js');
    const result = await MandiPricePredictionService.generateForecast({
      cropName: req.body?.cropName || 'Rice',
      market: req.body?.mandi || req.body?.market || 'Demo Mandi',
      state: req.body?.state || 'Andhra Pradesh',
      district: req.body?.district || 'Guntur',
      years: req.body?.years || 5,
      daysAhead: req.body?.daysAhead || 30,
      governmentPrices: [],
      weather: {
        rainfall: 4,
        temperature: 31,
        humidity: 62
      }
    });
    res.json(result);
  });

  router.get('/:id', (req, res) => {
    const crop = crops.find((item) => item._id === req.params.id);
    if (!crop) {
      return res.status(404).json({ error: 'Crop not found' });
    }
    res.json(crop);
  });

  return router;
};

const createMockWeatherRouter = () => {
  const router = express.Router();

  router.get('/', (req, res) => {
    const location = String(req.query.location || 'Delhi');
    res.json({
      location,
      temperature: 28,
      humidity: 65,
      rainfall: 2.5,
      weather_condition: 'Partly Cloudy',
      date: new Date().toISOString().split('T')[0],
      source: 'mock'
    });
  });

  return router;
};

const mountMockRoutes = () => {
  app.use('/api/auth', createMockAuthRouter());
  app.use('/api/jobs', createMockJobRouter());
  app.use('/api/crops', createMockCropRouter());
  app.use('/api/tools', createMockToolRouter());
  app.use('/api/weather', createMockWeatherRouter());
};

let runningMode = 'mock';
let startupDiagnostics = {
  database: {
    mode: 'mock',
    reason: 'Not initialized'
  }
};

if (process.env.SKIP_DB === 'true') {
  console.warn('SKIP_DB=true detected, backend will start in mock mode');
  startupDiagnostics.database = {
    mode: 'mock',
    reason: 'SKIP_DB=true'
  };
  mountMockRoutes();
} else {
  const dbStatus = await connectDB();
  startupDiagnostics.database = {
    mode: dbStatus.mode,
    reason: dbStatus.reason || null
  };

  if (dbStatus.connected) {
    runningMode = 'database';
    app.use('/api/auth', authRoutes);
    app.use('/api/jobs', jobRoutes);
    app.use('/api/crops', cropRoutes);
    app.use('/api/tools', toolRoutes);
    app.use('/api/weather', weatherRoutes);
  } else {
    mountMockRoutes();
  }
}

app.get('/api/health', (req, res) => {
  res.json({
    status: 'Backend is running',
    mode: runningMode,
    diagnostics: startupDiagnostics
  });
});

app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.path,
    method: req.method
  });
});

app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(error.status || 500).json({
    error: error.message || 'Internal Server Error',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`CropNex backend listening on http://localhost:${PORT} in ${runningMode} mode`);
});
