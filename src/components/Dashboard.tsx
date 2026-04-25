import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// Simple User type definition replacing Supabase
interface User {
  id?: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    role?: string;
  };
}

import { 
  Home,
  LogOut, 
  Plus, 
  Briefcase, 
  TrendingUp, 
  Wrench, 
  Activity,
  CloudSun,
  User,
  MapPin,
  Phone,
  Calendar,
  DollarSign,
  Users,
  Star,
  RefreshCw,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  ArrowLeft
} from 'lucide-react';
import { AuthService } from '../services/authService';
import { JobService } from '../services/jobService';
import { CropService, LiveMarketPrice } from '../services/cropService';
import { ToolService } from '../services/toolService';
import { GovernmentApiService, WeatherData } from '../services/governmentApiService';
import JobPostingModal from './JobPostingModal';
import JobApplicationModal from './JobApplicationModal';
import LanguageSelector from './LanguageSelector';
import PricePredictionPage from './PricePredictionPage';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

const WEATHER_LOCATION_OPTIONS = [
  { value: 'default', label: 'Recommended Location' },
  { value: 'current', label: 'Current Location' },
  { value: 'Hyderabad', label: 'Hyderabad' },
  { value: 'Bengaluru', label: 'Bengaluru' },
  { value: 'Chennai', label: 'Chennai' },
  { value: 'Mumbai', label: 'Mumbai' },
  { value: 'Delhi', label: 'Delhi' },
  { value: 'Pune', label: 'Pune' },
  { value: 'Vijayawada', label: 'Vijayawada' },
  { value: 'Guntur', label: 'Guntur' },
  { value: 'Warangal', label: 'Warangal' },
  { value: 'Mysuru', label: 'Mysuru' },
  { value: 'Coimbatore', label: 'Coimbatore' },
  { value: 'Nagpur', label: 'Nagpur' }
];

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const { t } = useTranslation();
  const [activeView, setActiveView] = useState('overview');
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Data states
  const [jobs, setJobs] = useState<any[]>([]);
  const [myJobs, setMyJobs] = useState<any[]>([]);
  const [myApplications, setMyApplications] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [cropPrices, setCropPrices] = useState<any[]>([]);
  const [liveMarketPrices, setLiveMarketPrices] = useState<LiveMarketPrice[]>([]);
  const [smartTools, setSmartTools] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [weatherSelection, setWeatherSelection] = useState('default');
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');
  const [currentLocationLabel, setCurrentLocationLabel] = useState<string | null>(null);
  const [currentLocationQuery, setCurrentLocationQuery] = useState<string | null>(null);
  
  // Filter states
  const [locationFilter, setLocationFilter] = useState('');
  const [skillsFilter, setSkillsFilter] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const userRole = user?.user_metadata?.role || 'farmer';
  const userId = user?.id || 'demo-user';
  const defaultWeatherLocation = userRole === 'farmer'
    ? myJobs[0]?.location || cropPrices[0]?.location || 'Guntur'
    : jobs[0]?.location || cropPrices[0]?.location || 'Guntur';

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadWeatherSnapshot();
  }, [weatherSelection, defaultWeatherLocation]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadJobs(),
        loadMyData(),
        loadCropPrices(),
        loadLiveMarketPrices(),
        loadSmartTools(),
        loadRecentActivity()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadJobs = async () => {
    try {
      const jobsData = await JobService.getJobs({
        location: locationFilter,
        skills: skillsFilter,
        status: 'open'
      });
      setJobs(jobsData);
    } catch (error) {
      console.error('Error loading jobs:', error);
    }
  };

  const loadMyData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setMyJobs([]);
        setMyApplications([]);
        setApplications([]);
        return;
      }

      if (userRole === 'farmer') {
        const myJobsData = await JobService.getMyJobs(userId);
        setMyJobs(myJobsData);
        
        // Load applications for my jobs
        const allApplications = [];
        for (const job of myJobsData) {
          const jobApplications = await JobService.getJobApplications(job.id);
          allApplications.push(...jobApplications.map(app => ({ ...app, job })));
        }
        setApplications(allApplications);
      } else {
        const myApplicationsData = await JobService.getMyApplications(userId);
        setMyApplications(myApplicationsData);
      }
    } catch (error) {
      console.error('Error loading my data:', error);
    }
  };

  const loadCropPrices = async () => {
    try {
      const prices = await CropService.getPricePredictions();
      setCropPrices(prices);
    } catch (error) {
      console.error('Error loading crop prices:', error);
    }
  };

  const loadLiveMarketPrices = async () => {
    try {
      const prices = await CropService.getLiveMarketPrices();
      setLiveMarketPrices(prices);
    } catch (error) {
      console.error('Error loading live market prices:', error);
    }
  };

  const loadSmartTools = async () => {
    try {
      const tools = await ToolService.getFarmingTools();
      setSmartTools(tools);
    } catch (error) {
      console.error('Error loading smart tools:', error);
    }
  };

  const loadRecentActivity = async () => {
    try {
      if (userRole === 'farmer') {
        // Recent applications for farmer's jobs
        const recentApps = applications
          .filter(app => app.status === 'pending')
          .sort((a, b) => new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime())
          .slice(0, 5);
        setRecentActivity(recentApps);
      } else {
        // Recent applications by labourer
        const recentApps = myApplications
          .sort((a, b) => new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime())
          .slice(0, 5);
        setRecentActivity(recentApps);
      }
    } catch (error) {
      console.error('Error loading recent activity:', error);
    }
  };

  const getCurrentLocationQuery = async (): Promise<string> => {
    if (!navigator.geolocation) {
      throw new Error('Location access is not supported in this browser');
    }

    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      });
    });

    const latitude = position.coords.latitude.toFixed(4);
    const longitude = position.coords.longitude.toFixed(4);
    const query = `${latitude}, ${longitude}`;
    setCurrentLocationLabel('Current Location');
    setCurrentLocationQuery(query);
    return query;
  };

  const loadWeatherSnapshot = async () => {
    setWeatherLoading(true);
    setWeatherError('');

    try {
      let targetLocation = defaultWeatherLocation;

      if (weatherSelection === 'current') {
        targetLocation = currentLocationQuery || await getCurrentLocationQuery();
      } else if (weatherSelection !== 'default') {
        targetLocation = weatherSelection;
      }

      const weather = await GovernmentApiService.getWeatherData(targetLocation);
      setWeatherData({
        ...weather,
        location: weatherSelection === 'current'
          ? weather.location || currentLocationLabel || 'Current Location'
          : weather.location || targetLocation
      });
    } catch (error) {
      console.error('Error loading weather data:', error);
      setWeatherError(error instanceof Error ? error.message : 'Unable to load weather data');
      setWeatherData(null);
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await AuthService.signOut();
      onLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleJobPosted = () => {
    loadMyData();
    loadJobs();
    setIsJobModalOpen(false);
  };

  const handleApplicationSent = () => {
    loadMyData();
    setIsApplicationModalOpen(false);
    setSelectedJob(null);
  };

  const handleApplicationAction = async (applicationId: string, action: 'accepted' | 'rejected') => {
    try {
      await JobService.updateApplicationStatus(applicationId, action);
      await loadMyData();
      await loadRecentActivity();
    } catch (error) {
      console.error('Error updating application:', error);
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = !searchTerm || 
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLocation = !locationFilter || 
      job.location.toLowerCase().includes(locationFilter.toLowerCase());
    
    const matchesSkills = skillsFilter.length === 0 || 
      (job.required_skills && job.required_skills.some(skill => 
        skillsFilter.includes(skill)
      ));
    
    return matchesSearch && matchesLocation && matchesSkills;
  });

  const navigationItems = [
    {
      id: 'overview',
      label: 'Dashboard',
      description: 'Overview and quick actions',
      icon: Home,
      highlighted: false
    },
    {
      id: 'weather',
      label: 'Weather',
      description: 'Live farming weather context',
      icon: CloudSun,
      highlighted: false
    },
    {
      id: 'prices',
      label: 'Crop Prices',
      description: 'Daily mandi and market prices',
      icon: Activity,
      highlighted: false
    },
    {
      id: 'aiPredictions',
      label: 'Crop Price Predictions',
      description: 'Advanced mandi AI forecast',
      icon: TrendingUp,
      highlighted: true
    },
    {
      id: 'tools',
      label: 'Smart Tools',
      description: 'Helpful tools for the field',
      icon: Wrench,
      highlighted: false
    },
    {
      id: 'profile',
      label: userRole === 'farmer' ? 'Farmer Profile' : 'Labourer Profile',
      description: userRole === 'farmer' ? 'Farm account details and hiring stats' : 'Worker profile and application status',
      icon: User,
      highlighted: false
    }
  ];

  const featuredPrices = cropPrices.length > 0
    ? cropPrices.slice(0, 4).map((item, index) => ({
        id: item._id || `${item.crop?.name || item.location}-${index}`,
        crop: item.crop?.name || `Crop ${index + 1}`,
        location: item.location || 'Market',
        price: item.predictedPrice || 0,
        confidence: item.confidenceScore || 0.8
      }))
    : liveMarketPrices.slice(0, 4).map((item) => ({
        id: `${item.crop}-${item.market}`,
        crop: item.crop,
        location: item.market,
        price: item.modalPrice || 0,
        confidence: 0.9
      }));

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {userRole === 'farmer' ? (
          <>
            <div
              className="cursor-pointer rounded-3xl border border-slate-100 bg-white p-6 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => setActiveView('myJobs')}
            >
              <div className="flex items-center">
                <div className="rounded-full bg-blue-100 p-3">
                  <Briefcase className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{t('dashboard.jobsPosted')}</p>
                  <p className="text-2xl font-bold text-gray-900">{myJobs.length}</p>
                </div>
              </div>
            </div>

            <div
              className="cursor-pointer rounded-3xl border border-amber-200 bg-gradient-to-r from-yellow-50 to-amber-100 p-6 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => setActiveView('aiPredictions')}
            >
              <div className="flex items-center">
                <div className="rounded-full bg-green-100 p-3">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{t('dashboard.priceAlerts')}</p>
                  <p className="text-2xl font-bold text-gray-900">{cropPrices.length}</p>
                </div>
              </div>
            </div>

            <div
              className="cursor-pointer rounded-3xl border border-slate-100 bg-white p-6 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => setActiveView('weather')}
            >
              <div className="flex items-center">
                <div className="rounded-full bg-sky-100 p-3">
                  <CloudSun className="h-6 w-6 text-sky-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Weather Feature</p>
                  <p className="text-2xl font-bold text-gray-900">{weatherData?.temperature ?? 28} C</p>
                </div>
              </div>
            </div>

            <div
              className="cursor-pointer rounded-3xl border border-slate-100 bg-white p-6 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => setActiveView('profile')}
            >
              <div className="flex items-center">
                <div className="rounded-full bg-purple-100 p-3">
                  <User className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Farmer Profile</p>
                  <p className="text-2xl font-bold text-gray-900">{applications.filter(app => app.status === 'pending').length}</p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div
              className="cursor-pointer rounded-3xl border border-slate-100 bg-white p-6 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => setActiveView('findJobs')}
            >
              <div className="flex items-center">
                <div className="rounded-full bg-blue-100 p-3">
                  <Briefcase className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{t('dashboard.availableJobs')}</p>
                  <p className="text-2xl font-bold text-gray-900">{jobs.length}</p>
                </div>
              </div>
            </div>

            <div
              className="cursor-pointer rounded-3xl border border-slate-100 bg-white p-6 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => setActiveView('myApplications')}
            >
              <div className="flex items-center">
                <div className="rounded-full bg-green-100 p-3">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{t('dashboard.applicationsSent')}</p>
                  <p className="text-2xl font-bold text-gray-900">{myApplications.length}</p>
                </div>
              </div>
            </div>

            <div
              className="cursor-pointer rounded-3xl border border-amber-200 bg-gradient-to-r from-yellow-50 to-amber-100 p-6 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => setActiveView('aiPredictions')}
            >
              <div className="flex items-center">
                <div className="rounded-full bg-purple-100 p-3">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{t('dashboard.cropPricePredictions')}</p>
                  <p className="text-2xl font-bold text-gray-900">{cropPrices.length}</p>
                </div>
              </div>
            </div>

            <div
              className="cursor-pointer rounded-3xl border border-slate-100 bg-white p-6 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
              onClick={() => setActiveView('profile')}
            >
              <div className="flex items-center">
                <div className="rounded-full bg-orange-100 p-3">
                  <User className="h-6 w-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Labourer Profile</p>
                  <p className="text-2xl font-bold text-gray-900">{myApplications.length}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {userRole === 'farmer' ? (
        <div className="rounded-[28px] bg-gradient-to-r from-green-500 to-green-600 p-6 text-white shadow-lg">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="mb-2 text-xl font-bold">{t('dashboard.readyToHire')}</h3>
              <p className="opacity-90">{t('dashboard.postJobDescription')}</p>
            </div>
            <button
              onClick={() => setIsJobModalOpen(true)}
              className="flex items-center rounded-lg bg-white px-6 py-3 font-semibold text-green-600 transition-colors hover:bg-gray-100"
            >
              <Plus className="mr-2 h-5 w-5" />
              {t('dashboard.postNewJob')}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-[28px] bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white shadow-lg">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="mb-2 text-xl font-bold">{t('dashboard.lookingForWork')}</h3>
              <p className="opacity-90">{t('dashboard.browseJobsDescription')}</p>
            </div>
            <button
              onClick={() => setActiveView('findJobs')}
              className="flex items-center rounded-lg bg-white px-6 py-3 font-semibold text-blue-600 transition-colors hover:bg-gray-100"
            >
              <Search className="mr-2 h-5 w-5" />
              {t('dashboard.findJobs')}
            </button>
          </div>
        </div>
      )}

      <div className="rounded-[28px] border border-slate-100 bg-white p-6 shadow-md">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Normal crop prices</p>
            <h3 className="text-2xl font-bold text-slate-900">Daily market highlights</h3>
          </div>
          <button
            onClick={() => setActiveView('prices')}
            className="inline-flex items-center rounded-full border border-green-200 px-5 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-50"
          >
            Open Crop Prices
          </button>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {featuredPrices.map((item) => (
            <div key={item.id} className="rounded-3xl bg-slate-50 p-5">
              <p className="text-sm font-semibold text-slate-900">{item.crop}</p>
              <p className="mt-1 text-sm text-slate-500">{item.location}</p>
              <p className="mt-4 text-3xl font-bold text-slate-900">Rs. {Math.round(item.price)}</p>
              <p className="mt-2 text-sm text-emerald-600">Confidence {Math.round(item.confidence * 100)}%</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderMyJobs = () => (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setActiveView('overview')}
          className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          {t('common.backToDashboard')}
        </button>
        <h2 className="text-2xl font-bold text-gray-900">{t('dashboard.allJobsPosted')}</h2>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={() => setIsJobModalOpen(true)}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          {t('jobs.postJob')}
        </button>
      </div>

      {myJobs.length === 0 ? (
        <div className="text-center py-12">
          <Briefcase className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">{t('dashboard.noJobsPosted')}</h3>
          <p className="text-gray-600 mb-4">{t('dashboard.postFirstJob')}</p>
          <button
            onClick={() => setIsJobModalOpen(true)}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
          >
            {t('dashboard.postNewJob')}
          </button>
        </div>
      ) : (
        <div className="grid gap-6">
          {myJobs.map((job) => (
            <div key={job.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{job.title}</h3>
                  <p className="text-gray-600 mb-2">{job.description}</p>
                  <div className="flex items-center text-sm text-gray-500 space-x-4">
                    <span className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {job.location}
                    </span>
                    <span className="flex items-center">
                      <DollarSign className="h-4 w-4 mr-1" />
                      ₹{job.pay_rate}/day
                    </span>
                    <span className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(job.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    job.status === 'open' ? 'bg-green-100 text-green-800' :
                    job.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                    job.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {t(`jobs.${job.status}`)}
                  </span>
                  <button
                    onClick={async () => {
                      const jobApplications = await JobService.getJobApplications(job.id);
                      setApplications(jobApplications);
                      setSelectedJob(job);
                      setActiveView('applications');
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    {t('dashboard.viewApplications')}
                  </button>
                </div>
              </div>
              
              {job.required_skills && job.required_skills.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {job.required_skills.map((skill, index) => (
                    <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderApplications = () => (
    <div className="space-y-6">
      <div className="flex items-center">
        <button
          onClick={() => setActiveView('myJobs')}
          className="mr-4 p-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="text-2xl font-bold text-gray-900">
          {t('jobs.applicationsFor')} "{selectedJob?.title}"
        </h2>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-12">
          <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">{t('jobs.noApplications')}</h3>
        </div>
      ) : (
        <div className="grid gap-6">
          {applications.map((application) => (
            <div key={application.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 mr-3">
                      {application.labourer?.full_name || 'Applicant'}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      application.status === 'accepted' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {t(`jobs.${application.status}`)}
                    </span>
                  </div>
                  
                  {application.labourer?.rating && (
                    <div className="flex items-center mb-2">
                      <Star className="h-4 w-4 text-yellow-400 mr-1" />
                      <span className="text-sm text-gray-600">
                        {application.labourer.rating} ({application.labourer.experience_years} years exp.)
                      </span>
                    </div>
                  )}
                  
                  {application.message && (
                    <p className="text-gray-600 mb-3">{application.message}</p>
                  )}
                  
                  <p className="text-sm text-gray-500">
                    Applied on {new Date(application.applied_at).toLocaleDateString()}
                  </p>
                </div>
                
                {application.status === 'pending' && (
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleApplicationAction(application.id, 'accepted')}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {t('jobs.accept')}
                    </button>
                    <button
                      onClick={() => handleApplicationAction(application.id, 'rejected')}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      {t('jobs.reject')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderFindJobs = () => (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setActiveView('overview')}
          className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          {t('common.backToDashboard')}
        </button>
        <h2 className="text-2xl font-bold text-gray-900">{t('dashboard.availableJobs')}</h2>
      </div>

      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('dashboard.search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <button
            onClick={loadJobs}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('jobs.filterByLocation')}
            </label>
            <input
              type="text"
              placeholder={t('jobs.enterLocation')}
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('jobs.requiredSkills')}
            </label>
            <select
              multiple
              value={skillsFilter}
              onChange={(e) => setSkillsFilter(Array.from(e.target.selectedOptions, option => option.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="Harvesting">{t('jobs.harvesting')}</option>
              <option value="Plowing">{t('jobs.plowing')}</option>
              <option value="Seeding">{t('jobs.seeding')}</option>
              <option value="Weeding">{t('jobs.weeding')}</option>
              <option value="Pesticide Application">{t('jobs.pesticideApplication')}</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => {
              setLocationFilter('');
              setSkillsFilter([]);
              setSearchTerm('');
              loadJobs();
            }}
            className="text-green-600 hover:text-green-700"
          >
            {t('jobs.clearFilters')}
          </button>
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="text-center py-12">
          <Briefcase className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">{t('jobs.noJobsFound')}</h3>
          <p className="text-gray-600">{t('jobs.adjustFilters')}</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredJobs.map((job) => (
            <div key={job.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{job.title}</h3>
                  <p className="text-gray-600 mb-3">{job.description}</p>
                  <div className="flex items-center text-sm text-gray-500 space-x-4 mb-3">
                    <span className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {job.location}
                    </span>
                    <span className="flex items-center">
                      <DollarSign className="h-4 w-4 mr-1" />
                      ₹{job.pay_rate}/day
                    </span>
                    <span className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {job.start_date ? new Date(job.start_date).toLocaleDateString() : 'Flexible'}
                    </span>
                  </div>
                  
                  {job.farmer && (
                    <div className="flex items-center text-sm text-gray-600 mb-3">
                      <span className="mr-4">{t('jobs.postedBy')}: {job.farmer.full_name}</span>
                      {job.farmer.rating && (
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 mr-1" />
                          <span>{job.farmer.rating}</span>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {job.required_skills && job.required_skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {job.required_skills.map((skill, index) => (
                        <span key={index} className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="flex flex-col space-y-2 ml-4">
                  <button
                    onClick={() => {
                      setSelectedJob(job);
                      setIsApplicationModalOpen(true);
                    }}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    {t('jobs.apply')}
                  </button>
                  
                  {job.contact_number && (
                    <a
                      href={`tel:${job.contact_number}`}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center text-center"
                    >
                      <Phone className="h-4 w-4 mr-2" />
                      {t('jobs.callFarmer')}
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderMyApplications = () => (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setActiveView('overview')}
          className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          {t('common.backToDashboard')}
        </button>
        <h2 className="text-2xl font-bold text-gray-900">My Applications</h2>
      </div>
      
      {myApplications.length === 0 ? (
        <div className="text-center py-12">
          <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Applications Yet</h3>
          <p className="text-gray-600 mb-4">Start applying for jobs to see your applications here.</p>
          <button
            onClick={() => setActiveView('findJobs')}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
          >
            Find Jobs
          </button>
        </div>
      ) : (
        <div className="grid gap-6">
          {myApplications.map((application) => (
            <div key={application.id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {application.job?.title}
                  </h3>
                  <p className="text-gray-600 mb-2">{application.job?.description}</p>
                  <div className="flex items-center text-sm text-gray-500 space-x-4 mb-3">
                    <span className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {application.job?.location}
                    </span>
                    <span className="flex items-center">
                      <DollarSign className="h-4 w-4 mr-1" />
                      ₹{application.job?.pay_rate}/day
                    </span>
                    <span className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Applied: {new Date(application.applied_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  {application.message && (
                    <p className="text-gray-600 mb-3">
                      <strong>Cover Message:</strong> {application.message}
                    </p>
                  )}
                </div>
                
                <div className="ml-4">
                  <span className={`px-4 py-2 rounded-full text-sm font-medium ${
                    application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    application.status === 'accepted' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {t(`jobs.${application.status}`)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCropPrices = () => (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setActiveView('overview')}
          className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          {t('common.backToDashboard')}
        </button>
        <h2 className="text-2xl font-bold text-gray-900">Crop Prices</h2>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={loadCropPrices}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          {t('prices.refreshPrices')}
        </button>
      </div>

      {/* Government Daily Prices */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('prices.governmentDailyPrices')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { crop: 'Rice (Paddy)', location: 'Andhra Pradesh', price: 2650 + Math.floor(Math.random() * 200), unit: 'quintal', variety: 'Common', change: '+5.2%' },
            { crop: 'Cotton', location: 'Telangana', price: 6200 + Math.floor(Math.random() * 400), unit: 'quintal', variety: 'Medium Staple', change: '+8.1%' },
            { crop: 'Tomato', location: 'Karnataka', price: 2200 + Math.floor(Math.random() * 300), unit: 'quintal', variety: 'Hybrid', change: '-3.5%' },
            { crop: 'Wheat', location: 'Punjab', price: 2100 + Math.floor(Math.random() * 150), unit: 'quintal', variety: 'HD-2967', change: '+2.8%' },
            { crop: 'Onion', location: 'Maharashtra', price: 1500 + Math.floor(Math.random() * 250), unit: 'quintal', variety: 'Red', change: '+12.3%' },
            { crop: 'Sugarcane', location: 'Uttar Pradesh', price: 350 + Math.floor(Math.random() * 50), unit: 'quintal', variety: 'Co-238', change: '+1.5%' },
          ].map((item, index) => (
            <div key={index} className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900">{item.crop}</h4>
              <p className="text-sm text-gray-600">{item.location} • {item.variety}</p>
              <p className="text-2xl font-bold text-green-600">₹{item.price}</p>
              <p className="text-sm text-gray-500">per {item.unit}</p>
              <p className={`text-sm font-medium ${item.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                {item.change} from last week
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Price Predictions - Remove empty section and add real data */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('prices.aiPricePredictions')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { crop: 'Rice', location: 'Andhra Pradesh', currentPrice: 2650, predictedPrice: 2850, date: '2024-01-15', confidence: 0.87 },
            { crop: 'Cotton', location: 'Telangana', currentPrice: 6200, predictedPrice: 6800, date: '2024-01-15', confidence: 0.82 },
            { crop: 'Tomato', location: 'Karnataka', currentPrice: 2200, predictedPrice: 1950, date: '2024-01-15', confidence: 0.75 },
            { crop: 'Wheat', location: 'Punjab', currentPrice: 2100, predictedPrice: 2250, date: '2024-01-15', confidence: 0.89 },
          ].map((prediction, index) => (
            <div key={index} className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-gray-900">{prediction.crop}</h4>
                  <p className="text-sm text-gray-600">{prediction.location}</p>
                  <p className="text-sm text-gray-500">Current: ₹{prediction.currentPrice}</p>
                  <p className="text-2xl font-bold text-blue-600">₹{prediction.predictedPrice}</p>
                  <p className="text-sm text-gray-500">{t('prices.predictedFor')} {prediction.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">{t('prices.confidence')}</p>
                  <div className="flex items-center">
                    <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${prediction.confidence * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{Math.round(prediction.confidence * 100)}%</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderLiveCropPrices = () => (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setActiveView('overview')}
          className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          {t('common.backToDashboard')}
        </button>
        <h2 className="text-2xl font-bold text-gray-900">Crop Prices</h2>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={async () => {
            await Promise.all([loadCropPrices(), loadLiveMarketPrices()]);
          }}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          {t('prices.refreshPrices')}
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('prices.governmentDailyPrices')}</h3>
        {liveMarketPrices.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-600">
            Live market prices are not available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {liveMarketPrices.map((item) => (
              <div key={`${item.crop}-${item.market}`} className="rounded-lg bg-gradient-to-r from-green-50 to-green-100 p-4">
                <h4 className="font-semibold text-gray-900">{item.crop}</h4>
                <p className="text-sm text-gray-600">{item.state} - {item.market} - {item.variety}</p>
                <p className="text-2xl font-bold text-green-600">Rs.{item.modalPrice ?? 'N/A'}</p>
                <p className="text-sm text-gray-500">per {item.unit}</p>
                <p className="text-sm text-gray-500">Updated: {item.arrivalDate || 'N/A'}</p>
                <p className={`text-sm font-medium ${item.changePercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {item.changePercent >= 0 ? '+' : ''}{item.changePercent}% from previous record
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('prices.aiPricePredictions')}</h3>
        {cropPrices.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-600">
            <p>No saved AI predictions are available yet.</p>
            <button
              onClick={() => setActiveView('aiPredictions')}
              className="mt-4 inline-flex items-center rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600"
            >
              Open Crop Price Predictions
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {cropPrices.slice(0, 6).map((prediction) => (
              <div key={prediction._id} className="rounded-lg border border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-gray-900">{prediction.crop?.name || 'Crop'}</h4>
                    <p className="text-sm text-gray-600">{prediction.location}</p>
                    <p className="text-2xl font-bold text-blue-600">Rs.{Math.round(prediction.predictedPrice)}</p>
                    <p className="text-sm text-gray-500">{t('prices.predictedFor')} {prediction.predictionDate}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">{t('prices.confidence')}</p>
                    <div className="flex items-center">
                      <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${(prediction.confidenceScore || 0) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{Math.round((prediction.confidenceScore || 0) * 100)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderSmartTools = () => (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setActiveView('overview')}
          className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          {t('common.backToDashboard')}
        </button>
        <h2 className="text-2xl font-bold text-gray-900">{t('dashboard.smartFarmingTools')}</h2>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={loadSmartTools}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          {t('tools.refreshTools')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            name: 'Smart Drip Irrigation System',
            category: 'Water Management',
            description: 'IoT-enabled automated irrigation system with soil moisture sensors and weather integration for optimal water usage.',
            benefits: ['70% water savings', 'Automated scheduling', 'Mobile monitoring', 'Weather integration'],
            suitable_crops: ['Cotton', 'Tomato', 'Chili', 'Grapes'],
            cost_estimate: 45000,
            usage_count: 156,
            avg_rating: 4.6,
            efficiency: '85%'
          },
          {
            name: 'Soil Health Testing Kit',
            category: 'Soil Analysis',
            description: 'Digital soil testing device that measures pH, NPK levels, moisture, and organic matter content instantly.',
            benefits: ['Instant results', 'Multiple parameters', 'GPS mapping', 'Data logging'],
            suitable_crops: ['All crops'],
            cost_estimate: 8500,
            usage_count: 289,
            avg_rating: 4.4,
            efficiency: '92%'
          },
          {
            name: 'Drone Crop Monitoring',
            category: 'Surveillance',
            description: 'Agricultural drone with multispectral cameras for crop health monitoring, pest detection, and yield estimation.',
            benefits: ['Early pest detection', 'Crop health mapping', 'Yield prediction', 'Time efficient'],
            suitable_crops: ['Rice', 'Wheat', 'Cotton', 'Sugarcane'],
            cost_estimate: 125000,
            usage_count: 78,
            avg_rating: 4.3,
            efficiency: '78%'
          },
          {
            name: 'Weather Monitoring Station',
            category: 'Climate Monitoring',
            description: 'Comprehensive weather station with sensors for temperature, humidity, rainfall, wind speed, and solar radiation.',
            benefits: ['Real-time weather data', 'Forecast alerts', 'Historical data', 'Mobile app'],
            suitable_crops: ['All crops'],
            cost_estimate: 35000,
            usage_count: 203,
            avg_rating: 4.5,
            efficiency: '88%'
          },
          {
            name: 'Precision Seed Planter',
            category: 'Planting Equipment',
            description: 'GPS-guided seed planting machine with variable rate technology for optimal seed placement and spacing.',
            benefits: ['Precise seed placement', 'Reduced seed waste', 'GPS guidance', 'Variable rate seeding'],
            suitable_crops: ['Corn', 'Soybean', 'Cotton', 'Sunflower'],
            cost_estimate: 185000,
            usage_count: 45,
            avg_rating: 4.7,
            efficiency: '91%'
          },
          {
            name: 'Smart Greenhouse Controller',
            category: 'Greenhouse Management',
            description: 'Automated greenhouse control system managing temperature, humidity, ventilation, and irrigation based on crop requirements.',
            benefits: ['Climate control', 'Energy efficient', 'Remote monitoring', 'Automated systems'],
            suitable_crops: ['Vegetables', 'Flowers', 'Herbs', 'Seedlings'],
            cost_estimate: 75000,
            usage_count: 92,
            avg_rating: 4.8,
            efficiency: '94%'
          }
        ].map((tool, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{tool.name}</h3>
                <p className="text-gray-600 mb-3">{tool.description}</p>
                <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                  {tool.category}
                </span>
              </div>
              <div className="text-right">
                {tool.avg_rating > 0 && (
                  <div className="flex items-center mb-2">
                    <Star className="h-4 w-4 text-yellow-400 mr-1" />
                    <span className="text-sm font-medium">{tool.avg_rating}</span>
                  </div>
                )}
                <p className="text-sm text-gray-500">{tool.usage_count} {t('tools.uses')}</p>
                <p className="text-sm text-green-600 font-medium">{tool.efficiency} efficient</p>
              </div>
            </div>

            {tool.benefits && tool.benefits.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">{t('tools.benefits')}:</h4>
                <div className="flex flex-wrap gap-2">
                  {tool.benefits.map((benefit, idx) => (
                    <span key={idx} className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm">
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {tool.suitable_crops && tool.suitable_crops.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">{t('tools.suitableFor')}:</h4>
                <div className="flex flex-wrap gap-2">
                  {tool.suitable_crops.map((crop, idx) => (
                    <span key={idx} className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm">
                      {crop}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-4 border-t">
              <span className="text-lg font-bold text-green-600">₹{tool.cost_estimate.toLocaleString()}</span>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm">
                {t('dashboard.learnMore')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderRecentActivity = () => (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setActiveView('overview')}
          className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          {t('common.backToDashboard')}
        </button>
        <h2 className="text-2xl font-bold text-gray-900">{t('dashboard.recentActivity')}</h2>
      </div>

      
      {recentActivity.length === 0 ? (
        <div className="text-center py-12">
          <Activity className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Recent Activity</h3>
          <p className="text-gray-600">Activity will appear here as you interact with the platform.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {recentActivity.map((activity, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-4">
              {userRole === 'farmer' ? (
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-900">
                      {t('dashboard.applicationFrom')} {activity.labourer?.full_name}
                    </p>
                    <p className="text-sm text-gray-600">
                      Job: {activity.job?.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(activity.applied_at).toLocaleDateString()}
                    </p>
                  </div>
                  
                  {activity.status === 'pending' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleApplicationAction(activity.id, 'accepted')}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 flex items-center"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        {t('jobs.accept')}
                      </button>
                      <button
                        onClick={() => handleApplicationAction(activity.id, 'rejected')}
                        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 flex items-center"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        {t('jobs.reject')}
                      </button>
                    </div>
                  )}
                  
                  {activity.status !== 'pending' && (
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      activity.status === 'accepted' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {t(`jobs.${activity.status}`)}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-900">
                      Application for: {activity.job?.title}
                    </p>
                    <p className="text-sm text-gray-600">
                      Farmer: {activity.job?.farmer?.full_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Applied: {new Date(activity.applied_at).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    activity.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    activity.status === 'accepted' ? 'bg-green-100 text-green-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {t(`jobs.${activity.status}`)}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderWeatherFeature = () => {
    const weather = weatherData || {
      location: currentLocationLabel || defaultWeatherLocation,
      temperature: 28,
      humidity: 65,
      rainfall: 2.5,
      weather_condition: 'Partly Cloudy',
      date: new Date().toISOString().split('T')[0]
    };

    const weatherSignals = [
      {
        title: 'Field conditions',
        value: weather.weather_condition,
        detail: 'Good visibility for crop inspection and harvest planning.'
      },
      {
        title: 'Humidity',
        value: `${weather.humidity}%`,
        detail: weather.humidity > 70 ? 'Watch for fungal pressure in dense crops.' : 'Comfortable range for most daytime farm work.'
      },
      {
        title: 'Rainfall',
        value: `${weather.rainfall} mm`,
        detail: weather.rainfall > 5 ? 'Expect softer soil and slower mandi arrivals.' : 'Low rain impact expected on field access and market transport.'
      },
      {
        title: 'Temperature',
        value: `${weather.temperature} C`,
        detail: weather.temperature > 32 ? 'Consider irrigation timing and worker hydration.' : 'Favorable working window for most field operations.'
      }
    ];

    return (
      <div className="space-y-6">
        <div className="mb-6 flex items-center">
          <button
            onClick={() => setActiveView('overview')}
            className="mr-4 flex items-center rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            {t('common.backToDashboard')}
          </button>
          <h2 className="text-2xl font-bold text-gray-900">Weather Feature</h2>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
          <div className="rounded-[28px] bg-gradient-to-br from-sky-600 via-cyan-500 to-emerald-400 p-8 text-white shadow-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-100">Weather dashboard</p>
            <div className="mt-4 max-w-sm">
              <label className="mb-2 block text-sm font-medium text-sky-50">Select location</label>
              <select
                value={weatherSelection}
                onChange={(e) => setWeatherSelection(e.target.value)}
                className="w-full rounded-xl border border-white/30 bg-white/15 px-4 py-3 text-sm text-white outline-none backdrop-blur"
              >
                {WEATHER_LOCATION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value} className="text-slate-900">
                    {option.value === 'default' ? `${option.label} (${defaultWeatherLocation})` : option.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-sky-100">
                {weatherSelection === 'current'
                  ? 'Current Location will ask browser permission before showing weather.'
                  : 'Select any city to load live weather data.'}
              </p>
            </div>
            <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h3 className="text-4xl font-bold">{weather.location}</h3>
                <p className="mt-2 text-lg text-sky-50">{weather.weather_condition}</p>
                <p className="mt-6 text-6xl font-bold">{weatherLoading ? '--' : weather.temperature} C</p>
                <p className="mt-3 text-sm text-sky-100">
                  Source: {weatherData?.source || 'fallback'}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:min-w-[280px]">
                <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                  <p className="text-sm text-sky-100">Humidity</p>
                  <p className="mt-2 text-2xl font-bold">{weatherLoading ? '--' : weather.humidity}%</p>
                </div>
                <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                  <p className="text-sm text-sky-100">Rainfall</p>
                  <p className="mt-2 text-2xl font-bold">{weatherLoading ? '--' : weather.rainfall} mm</p>
                </div>
              </div>
            </div>
            {weatherError && (
              <p className="mt-4 text-sm text-amber-100">
                {weatherError}
              </p>
            )}
          </div>

          <div className="rounded-[28px] border border-slate-100 bg-white p-6 shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Quick actions</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900">Work with weather</h3>
              </div>
              <CloudSun className="h-8 w-8 text-sky-500" />
            </div>
            <div className="mt-6 space-y-3">
              <button
                onClick={loadWeatherSnapshot}
                className="flex w-full items-center justify-between rounded-2xl border border-slate-200 px-4 py-4 text-left transition hover:bg-slate-50"
              >
                <span>
                  <span className="block font-semibold text-slate-900">Refresh weather</span>
                  <span className="block text-sm text-slate-500">Pull the latest farming weather snapshot.</span>
                </span>
                <RefreshCw className="h-5 w-5 text-slate-500" />
              </button>
              <button
                onClick={() => setActiveView('aiPredictions')}
                className="flex w-full items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-left transition hover:bg-amber-100"
              >
                <span>
                  <span className="block font-semibold text-slate-900">Use in predictions</span>
                  <span className="block text-sm text-slate-500">Jump into the highlighted mandi forecast workspace.</span>
                </span>
                <TrendingUp className="h-5 w-5 text-amber-600" />
              </button>
              <button
                onClick={() => setActiveView('prices')}
                className="flex w-full items-center justify-between rounded-2xl border border-emerald-200 px-4 py-4 text-left transition hover:bg-emerald-50"
              >
                <span>
                  <span className="block font-semibold text-slate-900">Check crop prices</span>
                  <span className="block text-sm text-slate-500">Compare weather impact with daily market movements.</span>
                </span>
                <Activity className="h-5 w-5 text-emerald-600" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {weatherSignals.map((signal) => (
            <div key={signal.title} className="rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">{signal.title}</p>
              <p className="mt-3 text-2xl font-bold text-slate-900">{signal.value}</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">{signal.detail}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderProfile = () => {
    const profileStats = userRole === 'farmer'
      ? [
          { label: 'Jobs posted', value: myJobs.length, detail: 'Active hiring and completed work requests' },
          { label: 'Applications received', value: applications.length, detail: 'Responses from labourers on your jobs' },
          { label: 'Pending actions', value: applications.filter((app) => app.status === 'pending').length, detail: 'Applications waiting for a decision' }
        ]
      : [
          { label: 'Jobs available', value: jobs.length, detail: 'Open listings matching your current filters' },
          { label: 'Applications sent', value: myApplications.length, detail: 'Applications tracked from your account' },
          { label: 'Recent activity', value: recentActivity.length, detail: 'Latest updates on your job activity' }
        ];

    return (
      <div className="space-y-6">
        <div className="mb-6 flex items-center">
          <button
            onClick={() => setActiveView('overview')}
            className="mr-4 flex items-center rounded-lg p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            {t('common.backToDashboard')}
          </button>
          <h2 className="text-2xl font-bold text-gray-900">{userRole === 'farmer' ? 'Farmer Profile' : 'Labourer Profile'}</h2>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
          <div className="rounded-[28px] border border-slate-100 bg-white p-8 shadow-md">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">Account details</p>
                <h3 className="mt-3 text-3xl font-bold text-slate-900">
                  {user?.user_metadata?.full_name || 'CropNex User'}
                </h3>
                <p className="mt-3 text-sm text-slate-600">
                  {userRole === 'farmer'
                    ? 'Manage your farm-side hiring, watch market changes, and keep prediction tools close to your account.'
                    : 'Keep your work profile, applications, and daily agri updates organized from one screen.'}
                </p>
              </div>
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-100">
                <User className="h-10 w-10 text-slate-700" />
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Full name</p>
                <p className="mt-2 text-xl font-semibold text-slate-900">{user?.user_metadata?.full_name || 'Not provided'}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Email</p>
                <p className="mt-2 break-all text-xl font-semibold text-slate-900">{user?.email || 'Not provided'}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Role</p>
                <p className="mt-2 text-xl font-semibold capitalize text-slate-900">{userRole}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">Account ID</p>
                <p className="mt-2 break-all text-xl font-semibold text-slate-900">{userId}</p>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-700 p-6 text-white shadow-lg">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-emerald-100">Suggested next step</p>
            <h3 className="mt-3 text-2xl font-bold">
              {userRole === 'farmer' ? 'Use predictions before listing your next job.' : 'Track mandi signals before applying for field work.'}
            </h3>
            <p className="mt-3 text-sm text-slate-200">
              Crop price forecasting and weather context now sit beside your profile, so your account acts like a real work dashboard instead of a separate page.
            </p>
            <button
              onClick={() => setActiveView('aiPredictions')}
              className="mt-6 inline-flex items-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Open Crop Price Predictions
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {profileStats.map((stat) => (
            <div key={stat.label} className="rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">{stat.label}</p>
              <p className="mt-3 text-3xl font-bold text-slate-900">{stat.value}</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">{stat.detail}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeView) {
      case 'overview':
        return renderOverview();
      case 'myJobs':
        return renderMyJobs();
      case 'applications':
        return renderApplications();
      case 'findJobs':
        return renderFindJobs();
      case 'myApplications':
        return renderMyApplications();
      case 'prices':
        return renderLiveCropPrices();
      case 'weather':
        return renderWeatherFeature();
      case 'aiPredictions':
        return <PricePredictionPage onBack={() => setActiveView('overview')} />;
      case 'tools':
        return renderSmartTools();
      case 'profile':
        return renderProfile();
      case 'activity':
        return renderRecentActivity();
      default:
        return renderOverview();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto max-w-[96rem] px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-lg font-bold">🌾</span>
                </div>
                <span className="ml-2 text-xl font-bold text-gray-900">CropNex</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <LanguageSelector />
              <span className="text-sm text-gray-600">
                {t('common.welcome')}, {user?.user_metadata?.full_name || user?.email}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center text-gray-600 hover:text-gray-900"
              >
                <LogOut className="h-5 w-5 mr-1" />
                {t('dashboard.logout')}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-6 overflow-x-auto whitespace-nowrap">
            {navigationItems.map((item) => {
              const isActive = activeView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id)}
                  className={`border-b-2 px-1 py-4 text-sm font-medium transition ${
                    item.highlighted
                      ? isActive
                        ? 'border-amber-500 text-amber-600'
                        : 'border-transparent text-amber-600 hover:border-amber-300 hover:text-amber-700'
                      : isActive
                        ? 'border-green-500 text-green-600'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {userRole === 'farmer' ? (
              <button
                onClick={() => setActiveView('myJobs')}
                className={`border-b-2 px-1 py-4 text-sm font-medium transition ${
                  activeView === 'myJobs'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                {t('dashboard.myJobs')}
              </button>
            ) : (
              <>
                <button
                  onClick={() => setActiveView('findJobs')}
                  className={`border-b-2 px-1 py-4 text-sm font-medium transition ${
                    activeView === 'findJobs'
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                  }`}
                >
                  {t('dashboard.findJobs')}
                </button>
                <button
                  onClick={() => setActiveView('myApplications')}
                  className={`border-b-2 px-1 py-4 text-sm font-medium transition ${
                    activeView === 'myApplications'
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                  }`}
                >
                  My Applications
                </button>
              </>
            )}
            {userRole === 'farmer' && (
              <button
                onClick={() => setActiveView('activity')}
                className={`border-b-2 px-1 py-4 text-sm font-medium transition ${
                  activeView === 'activity'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                }`}
              >
                {t('dashboard.recentActivity')}
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
          {renderContent()}
        </div>
      </main>

      {/* Modals */}
      <JobPostingModal
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
        onJobPosted={handleJobPosted}
        farmerId={userId}
      />

      {selectedJob && (
        <JobApplicationModal
          isOpen={isApplicationModalOpen}
          onClose={() => {
            setIsApplicationModalOpen(false);
            setSelectedJob(null);
          }}
          onApplicationSent={handleApplicationSent}
          job={selectedJob}
          labourerId={userId}
        />
      )}
    </div>
  );
};

export default Dashboard;
