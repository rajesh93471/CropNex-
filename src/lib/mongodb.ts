// Mock database implementation for client-side use
// In production, this should call a backend API instead

interface MockDatabase {
  collections: Map<string, any[]>;
}

let mockDB: MockDatabase = {
  collections: new Map()
};

export const connectDB = async () => {
  console.log('Connected to mock database (for frontend development)');
  return mockDB;
};

export const getDB = () => {
  return mockDB;
};

export const getCollection = (collectionName: string) => {
  if (!mockDB.collections.has(collectionName)) {
    mockDB.collections.set(collectionName, []);
  }

  const collection = mockDB.collections.get(collectionName) || [];

  return {
    async find(query: any = {}) {
      return {
        sort: () => ({
          toArray: async () => collection.filter(doc => matchesQuery(doc, query)),
        }),
        async toArray() {
          return collection.filter(doc => matchesQuery(doc, query));
        }
      };
    },
    async findOne(query: any) {
      return collection.find(doc => matchesQuery(doc, query)) || null;
    },
    async findOneAndUpdate(query: any, update: any) {
      const index = collection.findIndex(doc => matchesQuery(doc, query));
      if (index !== -1) {
        const updated = { ...collection[index], ...update.$set };
        collection[index] = updated;
        return { value: updated };
      }
      return { value: null };
    },
    async insertOne(doc: any) {
      doc._id = doc._id || generateId();
      collection.push(doc);
      return { insertedId: doc._id };
    },
    async deleteOne(query: any) {
      const index = collection.findIndex(doc => matchesQuery(doc, query));
      if (index !== -1) {
        collection.splice(index, 1);
        return { deletedCount: 1 };
      }
      return { deletedCount: 0 };
    }
  };
};

export const closeDB = async () => {
  console.log('Closed mock database connection');
};

function matchesQuery(doc: any, query: any): boolean {
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      const queryObj = value as any;
      if ('$regex' in queryObj) {
        const regex = new RegExp(String(queryObj.$regex), String(queryObj.$options || ''));
        if (!regex.test(doc[key])) return false;
      } else if ('$in' in queryObj) {
        if (!(queryObj.$in as any[]).includes(doc[key])) return false;
      } else if ('$gte' in queryObj) {
        if (doc[key] < (queryObj.$gte as any)) return false;
      } else if ('$lt' in queryObj) {
        if (doc[key] >= (queryObj.$lt as any)) return false;
      }
    } else {
      if (doc[key] !== value) return false;
    }
  }
  return true;
}

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

// Database types
export interface Profile {
  _id?: string;
  id?: string;
  email: string;
  fullName: string;
  phone?: string;
  role: 'farmer' | 'labourer';
  location?: string;
  avatarUrl?: string;
  passwordHash?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Farmer {
  _id?: string;
  id?: string;
  userId: string;
  farmSize?: number;
  farmLocation?: string;
  primaryCrops?: string[];
  experienceYears: number;
  verified: boolean;
  rating: number;
  totalJobsPosted: number;
  createdAt: string;
}

export interface Labourer {
  _id?: string;
  id?: string;
  userId: string;
  skills?: string[];
  experienceYears: number;
  hourlyRate?: number;
  availability: boolean;
  rating: number;
  totalJobsCompleted: number;
  createdAt: string;
}

export interface JobPosting {
  _id?: string;
  id?: string;
  farmerId: string;
  title: string;
  description: string;
  requiredSkills?: string[];
  location: string;
  payRate: number;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  startDate?: string;
  createdAt: string;
}

export interface JobApplication {
  _id?: string;
  id?: string;
  jobId: string;
  labourerId: string;
  message?: string;
  status: 'pending' | 'accepted' | 'rejected';
  appliedAt: string;
}

export interface Crop {
  _id?: string;
  id?: string;
  name: string;
  category: 'cereals' | 'pulses' | 'vegetables' | 'fruits' | 'spices' | 'cash_crops';
  createdAt: string;
}

export interface PricePrediction {
  _id?: string;
  id?: string;
  cropId: string;
  location: string;
  predictedPrice: number;
  predictionDate: string;
  confidenceScore: number;
  createdAt: string;
}

export interface FarmingTool {
  _id?: string;
  id?: string;
  name: string;
  category: string;
  description: string;
  benefits?: string[];
  suitableCrops?: string[];
  createdAt: string;
}

export interface ToolUsage {
  _id?: string;
  id?: string;
  farmerId: string;
  toolId: string;
  usageDate: string;
  notes?: string;
  effectivenessRating?: number;
  createdAt: string;
}
