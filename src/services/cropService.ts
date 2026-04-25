import apiClient from '../api/client';

export interface Crop {
  _id: string;
  name: string;
  category: string;
  createdAt: string;
}

export interface PricePrediction {
  _id: string;
  cropId: string;
  location: string;
  predictedPrice: number;
  predictionDate: string;
  confidenceScore: number;
  createdAt: string;
}

export interface PricePredictionWithCrop extends PricePrediction {
  crop: Crop;
}

export interface LiveMarketPrice {
  crop: string;
  state: string;
  district: string;
  market: string;
  variety: string;
  modalPrice: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  arrivalDate: string | null;
  unit: string;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  recordCount: number;
}

export interface AIGeneratedPrediction {
  day: number;
  date: string;
  predictedPrice: number;
  confidenceScore: number;
  trendDirection: string;
  volatility: number;
  algorithm?: string;
}

export interface TrendAnalysis {
  currentPrice: number;
  averagePrice: number;
  minPrice: number;
  maxPrice: number;
  volatility: number;
  volatilityPercent?: number;
  trend: string;
  priceChangePercent: number;
  momentum?: number;
  momentumPercent?: number;
  rsi?: number;
  recommendation: string;
  strength?: string;
}

export interface OptimalSellingStrategy {
  optimalSellingPrice: number;
  optimalSellingDate: string;
  expectedProfitPercent: number;
  alternativePrice?: number;
  conservativePrice?: number;
  conservativeProfitPercent?: number;
  riskLevel: string;
  riskScore?: number;
  recommendedAction?: string;
  timeToOptimal?: number;
  models?: string;
}

export interface MandiPredictionResult {
  predictions: AIGeneratedPrediction[];
  trendAnalysis: TrendAnalysis | null;
  optimalSellingStrategy: OptimalSellingStrategy | null;
  validationMetrics: Record<string, { rmse: number; mae: number; mape: number }>;
  modelWeights: Record<string, number>;
  diagnostics: {
    monotonicityDetected: boolean;
    smoothnessFlag: boolean;
    retrainingTriggered: boolean;
    volatilityStdDev: number;
  };
  historicalDataSummary: {
    yearsCovered: number;
    dataPoints: number;
    governmentRecordsUsed: number;
    mandi: string;
    cropName: string;
  };
  featureSet: string[];
  externalFactors?: {
    governmentPrices?: any[];
    weather?: any;
  };
}

export class CropService {
  static async getLiveMarketPrices(): Promise<LiveMarketPrice[]> {
    try {
      const response = await apiClient.get('/crops/market-prices/live');
      return response.data?.prices || [];
    } catch (error) {
      console.error('Get live market prices error:', error);
      return [];
    }
  }

  static async getCrops(): Promise<Crop[]> {
    try {
      const response = await apiClient.get('/crops');
      return response.data;
    } catch (error) {
      console.error('Get crops error:', error);
      return [];
    }
  }

  static async getCropById(cropId: string): Promise<Crop | null> {
    try {
      const response = await apiClient.get(`/crops/${cropId}`);
      return response.data;
    } catch (error) {
      console.error('Get crop by ID error:', error);
      return null;
    }
  }

  static async getPricePredictions(filters?: {
    cropId?: string;
    location?: string;
  }): Promise<PricePredictionWithCrop[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.cropId) params.append('cropId', filters.cropId);
      if (filters?.location) params.append('location', filters.location);

      const response = await apiClient.get(`/crops/predictions/all?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Get price predictions error:', error);
      return [];
    }
  }

  static async getLatestPrices(cropId?: string): Promise<PricePredictionWithCrop[]> {
    try {
      const params = new URLSearchParams();
      if (cropId) params.append('cropId', cropId);

      const response = await apiClient.get(`/crops/predictions/all?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Get latest prices error:', error);
      return [];
    }
  }

  static async searchCrops(searchTerm: string): Promise<Crop[]> {
    try {
      const response = await apiClient.get(`/crops/search/${searchTerm}`);
      return response.data;
    } catch (error) {
      console.error('Search crops error:', error);
      return [];
    }
  }

  static calculatePriceChange(current: number, predicted: number): {
    change: number;
    percentage: number;
    trend: 'up' | 'down' | 'stable';
  } {
    const change = predicted - current;
    const percentage = (change / current) * 100;
    
    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (Math.abs(percentage) > 2) {
      trend = percentage > 0 ? 'up' : 'down';
    }

    return {
      change: Math.round(change * 100) / 100,
      percentage: Math.round(percentage * 100) / 100,
      trend,
    };
  }

  static async generateAIPredictions(
    cropId: string,
    daysAhead: number = 30,
    location?: string,
    historicalPrices?: number[]
  ): Promise<{
    predictions: AIGeneratedPrediction[];
    trendAnalysis: TrendAnalysis | null;
    optimalSellingStrategy: OptimalSellingStrategy | null;
    externalFactors?: {
      governmentPrices?: any;
      weather?: any;
    };
  }> {
    try {
      const payload: any = { cropId, daysAhead, location };
      if (historicalPrices && historicalPrices.length > 0) {
        payload.historicalPrices = historicalPrices;
      }

      const response = await apiClient.post('/crops/predictions/generate', payload);
      return response.data;
    } catch (error) {
      console.error('Generate AI predictions error:', error);
      throw error;
    }
  }

  static async generateAdvancedMandiPredictions(payload: {
    cropId?: string;
    cropName?: string;
    mandi: string;
    market?: string;
    state?: string;
    district?: string;
    daysAhead?: number;
    years?: number;
  }): Promise<MandiPredictionResult> {
    try {
      const response = await apiClient.post('/crops/predictions/mandi-advanced', payload);
      return response.data;
    } catch (error) {
      console.error('Generate advanced mandi predictions error:', error);
      throw error;
    }
  }

  static async analyzeTrends(historicalPrices: number[]): Promise<TrendAnalysis | null> {
    try {
      const response = await apiClient.post('/crops/predictions/analyze', {
        historicalPrices
      });
      return response.data.analysis;
    } catch (error) {
      console.error('Analyze trends error:', error);
      return null;
    }
  }

  static async calculateOptimalPrice(
    predictions: AIGeneratedPrediction[],
    currentHoldingPrice: number
  ): Promise<OptimalSellingStrategy | null> {
    try {
      const response = await apiClient.post('/crops/predictions/optimal-price', {
        predictions,
        currentHoldingPrice
      });
      return response.data.strategy;
    } catch (error) {
      console.error('Calculate optimal price error:', error);
      return null;
    }
  }
}
