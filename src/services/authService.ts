import apiClient from '../api/client';

export interface SignUpData {
  email: string;
  password: string;
  fullName: string;
  role: 'farmer' | 'labourer';
  phone?: string;
  location?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  role: 'farmer' | 'labourer';
  phone?: string;
  location?: string;
  createdAt: string;
}

export class AuthService {
  static async signUp(data: SignUpData) {
    try {
      console.log('📝 Sending signup request:', { email: data.email, fullName: data.fullName, role: data.role });
      const response = await apiClient.post('/auth/signup', {
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        role: data.role,
        phone: data.phone,
        location: data.location
      });

      console.log('✅ Signup response:', response.data);
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('currentUser', JSON.stringify(user));

      return { 
        user: { 
          id: user._id || user.id, 
          email: user.email,
          user_metadata: {
            full_name: user.fullName,
            role: user.role
          }
        }, 
        session: null 
      };
    } catch (error: any) {
      console.error('❌ Sign up error:', error);
      const message = error.response?.data?.error || error.message || 'Sign up failed';
      console.error('Error message:', message);
      throw new Error(message);
    }
  }

  static async signIn(data: SignInData) {
    try {
      const response = await apiClient.post('/auth/signin', {
        email: data.email,
        password: data.password
      });

      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('currentUser', JSON.stringify(user));

      return { 
        user: { 
          id: user._id || user.id, 
          email: user.email,
          user_metadata: {
            full_name: user.fullName,
            role: user.role
          }
        }, 
        session: null 
      };
    } catch (error: any) {
      const message = error.response?.data?.error || 'Sign in failed';
      console.error('Sign in error:', message);
      throw new Error(message);
    }
  }

  static async signOut() {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  }

  static async getCurrentUser() {
    try {
      const userStr = localStorage.getItem('currentUser');
      if (!userStr) {
        return null;
      }
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  static async getUserProfile(userId: string): Promise<Profile | null> {
    try {
      const response = await apiClient.get('/auth/me');
      return response.data;
    } catch (error) {
      console.error('Get user profile error:', error);
      return null;
    }
  }

  static async updateProfile(userId: string, updates: Partial<Profile>) {
    try {
      const response = await apiClient.put(`/auth/profile`, updates);
      localStorage.setItem('currentUser', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  }
}
