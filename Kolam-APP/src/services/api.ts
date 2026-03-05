// API service for backend communication

// Get API URL from environment variables (Vite)
// @ts-ignore - Vite provides import.meta.env but TypeScript may not recognize it
// Default to port 5001 which is used by the unified Flask backend in local development
const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  role?: string;
  rewardPoints?: number;
  level?: number;
  completedCourses?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Activity {
  _id: string;
  userId: string;
  action: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardInfo {
  profile: User;
  activityCount: number;
  recentActivities: Activity[];
}

export interface Lesson {
  lessonId: string;
  title: string;
  content: string;
  videoUrl?: string;
  order: number;
  isCompleted?: boolean;
}

export interface Course {
  _id: string;
  level: number;
  title: string;
  description: string;
  difficulty: string;
  order: number;
  lessons: Lesson[];
  points: number;
  image?: string;
  imageUrl?: string;
  skills?: string[];
  instructor?: string;
  duration?: string;
  students?: number;
  rating?: number;
  isLocked?: boolean;
  isUnlocked?: boolean;
  progressPercentage?: number;
  completedLessons?: string[];
  completedLessonsCount?: number;
  isCompleted?: boolean;
  totalLessons?: number;
  status?: 'locked' | 'available' | 'in-progress' | 'completed';
  progress?: {
    completedLessons: string[];
    progressPercentage: number;
    isCompleted: boolean;
    nextCourseUnlocked: boolean;
  };
}

export interface LevelStatus {
  level: number;
  unlocked: boolean;
  progressPercentage: number;
  hasCourse: boolean;
  courseId?: string;
  courseTitle?: string;
}

export interface LeaderboardUser {
  _id?: string;
  user: {
    id: string;
    username: string;
    email?: string;
    level?: number;
    avatar?: string | null;
  };
  totalPoints: number;
  totalCompletedCourses?: number;
  totalCompletedSteps?: number;
  rank: number;
}

class ApiService {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = localStorage.getItem('kolamToken');
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers,
      });

      const data: ApiResponse<T> = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed');
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error occurred');
    }
  }

  // Auth endpoints
  async signup(username: string, email: string, password: string): Promise<ApiResponse<AuthResponse>> {
    return this.request<AuthResponse>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
  }

  async login(email: string, password: string): Promise<ApiResponse<AuthResponse>> {
    return this.request<AuthResponse>('/api/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async forgotPassword(email: string): Promise<ApiResponse<{}>> {
    return this.request<{}>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(token: string, password: string, confirmPassword: string): Promise<ApiResponse<{}>> {
    return this.request<{}>(`/api/auth/reset-password/${token}`, {
      method: 'POST',
      body: JSON.stringify({ password, confirmPassword }),
    });
  }

  // Dashboard endpoints
  async getDashboardInfo(): Promise<ApiResponse<DashboardInfo>> {
    return this.request<DashboardInfo>('/api/dashboard/info');
  }

  async getActivityHistory(): Promise<ApiResponse<{ history: Activity[] }>> {
    return this.request<{ history: Activity[] }>('/api/dashboard/history');
  }

  async createActivity(action: string, metadata?: Record<string, any>): Promise<ApiResponse<{ activity: Activity }>> {
    return this.request<{ activity: Activity }>('/api/dashboard/activity', {
      method: 'POST',
      body: JSON.stringify({ action, metadata }),
    });
  }

  // Course endpoints
  async getAllCourses(): Promise<ApiResponse<{ courses: Course[] }>> {
    return this.request<{ courses: Course[] }>('/api/courses');
  }

  async getCourseById(courseId: string): Promise<ApiResponse<{ course: Course }>> {
    return this.request<{ course: Course }>(`/api/courses/${courseId}`);
  }

  async completeLesson(courseId: string, lessonId: string): Promise<ApiResponse<{ progress: { completedLessons: string[]; completedLessonsCount?: number; progressPercentage: number; isCompleted: boolean; nextCourseUnlocked: boolean }; completedLessonsCount?: number; pointsAwarded?: number; totalPoints?: number; level?: number }>> {
    return this.request<{ progress: { completedLessons: string[]; completedLessonsCount?: number; progressPercentage: number; isCompleted: boolean; nextCourseUnlocked: boolean }; completedLessonsCount?: number; pointsAwarded?: number; totalPoints?: number; level?: number }>(`/api/courses/${courseId}/complete-lesson`, {
      method: 'POST',
      body: JSON.stringify({ lessonId }),
    });
  }

  async getLevelStatus(): Promise<ApiResponse<{ levelStatus: LevelStatus[] }>> {
    return this.request<{ levelStatus: LevelStatus[] }>('/api/courses/level-status');
  }

  // Leaderboard endpoints
  async getLeaderboard(): Promise<ApiResponse<{ leaderboard: LeaderboardUser[]; currentUser?: LeaderboardUser }>> {
    return this.request<{ leaderboard: LeaderboardUser[]; currentUser?: LeaderboardUser }>('/api/leaderboard');
  }

  async getFriendsLeaderboard(): Promise<ApiResponse<{ leaderboard: LeaderboardUser[] }>> {
    return this.request<{ leaderboard: LeaderboardUser[] }>('/api/leaderboard/friends');
  }

  // Token management
  setToken(token: string) {
    localStorage.setItem('kolamToken', token);
  }

  getToken(): string | null {
    return localStorage.getItem('kolamToken');
  }

  removeToken() {
    localStorage.removeItem('kolamToken');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
  // QR Login — Generate QR session
async generateQR(): Promise<ApiResponse<{ token: string; qrUrl: string }>> {
  return this.request<{ token: string; qrUrl: string }>('/api/qr/generate', {
    method: 'GET',
  });
}

// QR Login — Check session status (polling)
async checkQRStatus(token: string): Promise<ApiResponse<{ approved: boolean; expired?: boolean; jwt?: string }>> {
  return this.request(`/api/qr/status/${token}`, {
    method: 'GET',
  });
}

  // QR Login — Phone confirms login
async confirmQR(token: string): Promise<ApiResponse<{ message: string }>> {
  return this.request('/api/qr/confirm', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

  // Friend endpoints
  async searchUsers(query: string): Promise<ApiResponse<{ users: User[] }>> {
    return this.request<{ users: User[] }>(`/api/users/search?q=${encodeURIComponent(query)}`);
  }

  async sendFriendRequest(userId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>('/api/friends/request', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  async cancelFriendRequest(requestId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>(`/api/friends/request/${requestId}`, {
      method: 'DELETE',
    });
  }

  async acceptFriendRequest(requestId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>(`/api/friends/request/${requestId}/accept`, {
      method: 'POST',
    });
  }

  async rejectFriendRequest(requestId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>(`/api/friends/request/${requestId}/reject`, {
      method: 'POST',
    });
  }

  async getFriendRequests(): Promise<ApiResponse<{ received: any[]; sent: any[] }>> {
    return this.request<{ received: any[]; sent: any[] }>('/api/friends/requests');
  }

  async getFriends(): Promise<ApiResponse<{ friends: User[] }>> {
    return this.request<{ friends: User[] }>('/api/friends');
  }

  async removeFriend(friendId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<{ message: string }>(`/api/friends/${friendId}`, {
      method: 'DELETE',
    });
  }

}
export const apiService = new ApiService();
export default apiService;