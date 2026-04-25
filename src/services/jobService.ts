import apiClient from '../api/client';

export interface CreateJobData {
  title: string;
  description: string;
  requiredSkills: string[];
  location: string;
  payRate: number;
  contactNumber: string;
  startDate?: string;
}

export interface JobPosting {
  _id: string;
  farmerId: string;
  title: string;
  description: string;
  requiredSkills: string[];
  location: string;
  payRate: number;
  status: string;
  startDate?: string;
  createdAt: string;
}

export interface JobWithFarmer extends JobPosting {
  farmer: any;
}

export interface ApplicationWithLabourer {
  _id: string;
  jobId: string;
  labourerId: string;
  status: string;
  appliedAt: string;
  labourer?: any;
}

export class JobService {
  static async createJob(farmerId: string, jobData: CreateJobData) {
    try {
      const response = await apiClient.post('/jobs', jobData);
      return response.data;
    } catch (error) {
      console.error('Create job error:', error);
      throw error;
    }
  }

  static async getJobs(filters?: {
    location?: string;
    skills?: string[];
    status?: string;
  }): Promise<JobWithFarmer[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.location) params.append('location', filters.location);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.skills?.length) params.append('skills', filters.skills.join(','));

      const response = await apiClient.get(`/jobs?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Get jobs error:', error);
      throw error;
    }
  }

  static async applyForJob(jobId: string, labourerId: string, applicationData: {
    message?: string;
    proposedRate?: number;
  }) {
    try {
      const response = await apiClient.post(`/jobs/${jobId}/apply`, applicationData);
      return response.data;
    } catch (error) {
      console.error('Apply for job error:', error);
      throw error;
    }
  }

  static async getJobApplications(jobId: string): Promise<ApplicationWithLabourer[]> {
    try {
      const response = await apiClient.get(`/jobs/${jobId}/applications`);
      return response.data;
    } catch (error) {
      console.error('Get job applications error:', error);
      return [];
    }
  }

  static async updateApplicationStatus(applicationId: string, status: 'accepted' | 'rejected') {
    try {
      const response = await apiClient.put(`/jobs/${applicationId}/status`, { status });
      return response.data;
    } catch (error) {
      console.error('Update application status error:', error);
      throw error;
    }
  }

  static async getMyApplications(labourerId: string): Promise<(JobPosting & { job: JobWithFarmer })[]> {
    try {
      const response = await apiClient.get(`/jobs/my-applications`);
      return response.data;
    } catch (error) {
      console.error('Get my applications error:', error);
      return [];
    }
  }

  static async getMyJobs(farmerId: string): Promise<JobPosting[]> {
    try {
      const response = await apiClient.get(`/jobs/my-jobs`);
      return response.data;
    } catch (error) {
      console.error('Get my jobs error:', error);
      return [];
    }
  }

  static async updateJobStatus(jobId: string, status: 'open' | 'in_progress' | 'completed' | 'cancelled') {
    try {
      const response = await apiClient.put(`/jobs/${jobId}/status`, { status });
      return response.data;
    } catch (error) {
      console.error('Update job status error:', error);
      throw error;
    }
  }

  static async deleteJob(jobId: string, farmerId: string) {
    try {
      await apiClient.delete(`/jobs/${jobId}`);
    } catch (error) {
      console.error('Delete job error:', error);
      throw error;
    }
  }
}