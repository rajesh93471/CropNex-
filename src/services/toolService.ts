import apiClient from '../api/client';

export interface FarmingTool {
  _id: string;
  name: string;
  category: string;
  description: string;
  benefits: string[];
  suitableCrops: string[];
  createdAt: string;
}

export interface ToolUsage {
  _id: string;
  toolId: string;
  usageDate?: string;
  notes?: string;
  effectivenessRating?: number;
}

export interface ToolWithUsage extends FarmingTool {
  usageCount?: number;
  avgRating?: number;
}

export interface CreateToolUsageData {
  toolId: string;
  usageDate?: string;
  notes?: string;
  effectivenessRating?: number;
}

export class ToolService {
  static async getFarmingTools(category?: string): Promise<ToolWithUsage[]> {
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);

      const response = await apiClient.get(`/tools?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Get farming tools error:', error);
      return [];
    }
  }

  static async getToolById(toolId: string): Promise<ToolWithUsage | null> {
    try {
      const response = await apiClient.get(`/tools/${toolId}`);
      return response.data;
    } catch (error) {
      console.error('Get tool by ID error:', error);
      return null;
    }
  }

  static async getToolCategories(): Promise<string[]> {
    try {
      const response = await apiClient.get('/tools/categories/all');
      return response.data;
    } catch (error) {
      console.error('Get tool categories error:', error);
      return [];
    }
  }

  static async recordToolUsage(farmerId: string, usageData: CreateToolUsageData) {
    try {
      const response = await apiClient.post('/tools/usage', usageData);
      return response.data;
    } catch (error) {
      console.error('Record tool usage error:', error);
      throw error;
    }
  }

  static async getMyToolUsage(farmerId: string): Promise<(ToolUsage & { tool: FarmingTool })[]> {
    try {
      const response = await apiClient.get('/tools/my-usage');
      return response.data;
    } catch (error) {
      console.error('Get my tool usage error:', error);
      return [];
    }
  }

  static async searchTools(searchTerm: string): Promise<ToolWithUsage[]> {
    try {
      const response = await apiClient.get(`/tools/search/${searchTerm}`);
      return response.data;
    } catch (error) {
      console.error('Search tools error:', error);
      return [];
    }
  }

  static async getRecommendedTools(crops: string[]): Promise<ToolWithUsage[]> {
    try {
      const params = new URLSearchParams();
      params.append('crops', crops.join(','));

      const response = await apiClient.get(`/tools/recommended?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Get recommended tools error:', error);
      return [];
    }
  }
}