import { createClient } from '@supabase/supabase-js';

// Supabase configuration - Replace these with your actual Supabase project credentials
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Auth helper functions
export const supabaseAuth = {
  // Sign up with email and password
  async signUp(email: string, password: string, username?: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username || email.split('@')[0],
        },
      },
    });

    if (error) throw error;
    return data;
  },

  // Sign in with email and password
  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  },

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // Get current session
  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },

  // Get current user
  async getUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user;
  },

  // Reset password
  async resetPassword(email: string) {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;
    return data;
  },

  // Update password
  async updatePassword(newPassword: string) {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) throw error;
    return data;
  },

  // Listen to auth state changes
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },

  // Sign in with Google (OAuth)
  async signInWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });

    if (error) throw error;
    return data;
  },

  // Sign in with GitHub (OAuth)
  async signInWithGitHub() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });

    if (error) throw error;
    return data;
  },
};

// Course-related types
export interface Course {
  id: string;
  video_url: string;
  youtube_video_id: string;
  title: string;
  description: string | null;
  order_index: number;
  points: number;
  created_at: string;
  updated_at: string;
}

export interface UserCourseProgress {
  id: string;
  user_id: string;
  course_id: string;
  completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CourseWithProgress extends Course {
  completed: boolean;
  completed_at: string | null;
}

export interface UserProfile {
  id: string;
  username: string | null;
  email: string | null;
  points: number;
  level: number;
  created_at: string;
  updated_at: string;
}

// Course management functions
export const supabaseCourses = {
  // Get all courses with user progress
  async getAllCourses(): Promise<CourseWithProgress[]> {
    const user = await supabaseAuth.getUser();
    
    // Fetch all courses
    const { data: courses, error: coursesError } = await supabase
      .from('courses')
      .select('*')
      .order('order_index', { ascending: true });

    if (coursesError) throw coursesError;

    if (!user) {
      // Return courses without progress if not authenticated
      return courses.map(course => ({
        ...course,
        completed: false,
        completed_at: null,
      }));
    }

    // Fetch user progress for all courses
    const { data: progress, error: progressError } = await supabase
      .from('user_course_progress')
      .select('*')
      .eq('user_id', user.id);

    if (progressError) throw progressError;

    // Merge courses with progress
    const progressMap = new Map(
      progress?.map(p => [p.course_id, p]) || []
    );

    return courses.map(course => ({
      ...course,
      completed: progressMap.get(course.id)?.completed || false,
      completed_at: progressMap.get(course.id)?.completed_at || null,
    }));
  },

  // Get a single course by ID with user progress
  async getCourseById(courseId: string): Promise<CourseWithProgress | null> {
    const user = await supabaseAuth.getUser();

    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single();

    if (courseError) throw courseError;
    if (!course) return null;

    if (!user) {
      return {
        ...course,
        completed: false,
        completed_at: null,
      };
    }

    const { data: progress, error: progressError } = await supabase
      .from('user_course_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .maybeSingle();

    if (progressError) throw progressError;

    return {
      ...course,
      completed: progress?.completed || false,
      completed_at: progress?.completed_at || null,
    };
  },

  // Toggle course completion status
  async toggleCourseCompletion(courseId: string, completed: boolean): Promise<any> {
    const user = await supabaseAuth.getUser();
    if (!user) throw new Error('User not authenticated');

    if (completed) {
      // Use the database function to handle completion, points, and level
      const { data, error } = await supabase.rpc('complete_course', {
        p_user_id: user.id,
        p_course_id: courseId,
      });

      if (error) throw error;
      return data;
    } else {
      // Mark as incomplete (remove completion)
      const { data: progress, error: fetchError } = await supabase
        .from('user_course_progress')
        .select('*')
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (progress) {
        // Update existing record
        const { error: updateError } = await supabase
          .from('user_course_progress')
          .update({ completed: false, completed_at: null })
          .eq('id', progress.id);

        if (updateError) throw updateError;

        // Get course points to subtract
        const { data: course } = await supabase
          .from('courses')
          .select('points')
          .eq('id', courseId)
          .single();

        // Update user points (subtract)
        if (course) {
          const { data: profile } = await supabase
            .from('user_profiles')
            .select('points')
            .eq('id', user.id)
            .single();

          if (profile) {
            await supabase
              .from('user_profiles')
              .update({ points: Math.max(0, profile.points - course.points) })
              .eq('id', user.id);
          }
        }

        // Recalculate level
        const { count } = await supabase
          .from('user_course_progress')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('completed', true);

        const completedCount = count || 0;
        const newLevel = Math.floor(completedCount / 2) + 1;

        await supabase
          .from('user_profiles')
          .update({ level: newLevel })
          .eq('id', user.id);
      }

      return { success: true };
    }
  },

  // Get user profile
  async getUserProfile(): Promise<UserProfile | null> {
    const user = await supabaseAuth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      // If profile doesn't exist, create it
      if (error.code === 'PGRST116') {
        const { data: newProfile, error: insertError } = await supabase
          .from('user_profiles')
          .insert({
            id: user.id,
            username: user.user_metadata?.username || user.email?.split('@')[0] || 'User',
            email: user.email,
            points: 0,
            level: 1,
          })
          .select()
          .single();

        if (insertError) throw insertError;
        return newProfile;
      }
      throw error;
    }

    return data;
  },

  // Get leaderboard (top users by points)
  async getLeaderboard(limit: number = 10): Promise<UserProfile[]> {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .order('points', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  },

  // Get user's completed courses count
  async getCompletedCoursesCount(): Promise<number> {
    const user = await supabaseAuth.getUser();
    if (!user) return 0;

    const { count, error } = await supabase
      .from('user_course_progress')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('completed', true);

    if (error) throw error;
    return count || 0;
  },
};

// Cultural metadata types
export interface KolamCulturalMetadata {
  id: string;
  kolam_type: string;
  state: string;
  region: string | null;
  display_name: string;
  alternative_names: string[] | null;
  short_description: string;
  detailed_description: string;
  historical_significance: string | null;
  cultural_importance: string | null;
  religious_significance: string | null;
  occasions: string[] | null;
  materials_used: string[] | null;
  drawing_technique: string | null;
  symbols_and_meanings: any;
  seasonal_variations: string | null;
  difficulty_level: string | null;
  time_to_create: string | null;
  typical_size: string | null;
  color_significance: string | null;
  regional_variations: string | null;
  famous_practitioners: string[] | null;
  modern_adaptations: string | null;
  preservation_efforts: string | null;
  learning_resources: string[] | null;
  fun_facts: string[] | null;
  image_url: string | null;
  video_url: string | null;
  order_index: number;
  is_generator_type: boolean;
  generator_name: string | null;
  created_at: string;
  updated_at: string;
}

// Cultural metadata management functions
export const supabaseCulturalMetadata = {
  // Get all cultural metadata
  async getAllMetadata(): Promise<KolamCulturalMetadata[]> {
    const { data, error } = await supabase
      .from('kolam_cultural_metadata')
      .select('*')
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get metadata by state
  async getMetadataByState(state: string): Promise<KolamCulturalMetadata[]> {
    const { data, error } = await supabase
      .from('kolam_cultural_metadata')
      .select('*')
      .eq('state', state)
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get metadata by kolam type
  async getMetadataByType(kolamType: string): Promise<KolamCulturalMetadata | null> {
    const { data, error } = await supabase
      .from('kolam_cultural_metadata')
      .select('*')
      .eq('kolam_type', kolamType)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data;
  },

  // Get generator types only
  async getGeneratorTypes(): Promise<KolamCulturalMetadata[]> {
    const { data, error } = await supabase
      .from('kolam_cultural_metadata')
      .select('*')
      .eq('is_generator_type', true)
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Search metadata
  async searchMetadata(searchTerm: string): Promise<KolamCulturalMetadata[]> {
    const { data, error } = await supabase
      .from('kolam_cultural_metadata')
      .select('*')
      .or(`display_name.ilike.%${searchTerm}%,short_description.ilike.%${searchTerm}%,state.ilike.%${searchTerm}%`)
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  // Get unique states
  async getUniqueStates(): Promise<string[]> {
    const { data, error } = await supabase
      .from('kolam_cultural_metadata')
      .select('state')
      .order('state', { ascending: true });

    if (error) throw error;
    
    const uniqueStates = [...new Set(data?.map(item => item.state) || [])];
    return uniqueStates;
  },
};

// Friend request types
export interface FriendRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  created_at: string;
  updated_at: string;
}

export interface FriendRequestWithUser {
  id: string;
  sender_id: string;
  sender_username: string;
  sender_email: string;
  sender_points: number;
  sender_level: number;
  created_at: string;
}

export interface SentFriendRequestWithUser {
  id: string;
  receiver_id: string;
  receiver_username: string;
  receiver_email: string;
  receiver_points: number;
  receiver_level: number;
  created_at: string;
}

export interface FriendProfile {
  id: string;
  username: string;
  email: string;
  points: number;
  level: number;
  created_at: string;
}

export interface SearchUserResult {
  id: string;
  username: string;
  email: string;
  points: number;
  level: number;
}

// Friends management functions
export const supabaseFriends = {
  // Search for users (excluding current user and existing friends)
  async searchUsers(searchQuery: string, limit: number = 20): Promise<SearchUserResult[]> {
    const { data, error } = await supabase.rpc('search_users', {
      search_query: searchQuery,
      limit_count: limit
    });

    if (error) throw error;
    return data || [];
  },

  // Send a friend request
  async sendFriendRequest(receiverId: string): Promise<FriendRequest> {
    const user = await supabaseAuth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('friend_requests')
      .insert({
        sender_id: user.id,
        receiver_id: receiverId,
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  // Cancel a sent friend request
  async cancelFriendRequest(requestId: string): Promise<void> {
    const user = await supabaseAuth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('friend_requests')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', requestId)
      .eq('sender_id', user.id);

    if (error) throw error;
  },

  // Accept a friend request
  async acceptFriendRequest(requestId: string): Promise<void> {
    const { error } = await supabase.rpc('accept_friend_request', {
      request_id: requestId
    });

    if (error) throw error;
  },

  // Reject a friend request
  async rejectFriendRequest(requestId: string): Promise<void> {
    const user = await supabaseAuth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await supabase
      .from('friend_requests')
      .update({ status: 'rejected', updated_at: new Date().toISOString() })
      .eq('id', requestId)
      .eq('receiver_id', user.id);

    if (error) throw error;
  },

  // Get pending friend requests received by current user
  async getPendingFriendRequests(): Promise<FriendRequestWithUser[]> {
    const { data, error } = await supabase.rpc('get_pending_friend_requests');

    if (error) throw error;
    return data || [];
  },

  // Get sent friend requests (pending)
  async getSentFriendRequests(): Promise<SentFriendRequestWithUser[]> {
    const { data, error } = await supabase.rpc('get_sent_friend_requests');

    if (error) throw error;
    return data || [];
  },

  // Get user's friends
  async getUserFriends(userId?: string): Promise<FriendProfile[]> {
    const { data, error } = await supabase.rpc('get_user_friends', {
      target_user_id: userId || null
    });

    if (error) throw error;
    return data || [];
  },

  // Check friendship status with another user
  async checkFriendshipStatus(otherUserId: string): Promise<'friends' | 'request_sent' | 'request_received' | 'none'> {
    const { data, error } = await supabase.rpc('check_friendship_status', {
      other_user_id: otherUserId
    });

    if (error) throw error;
    return data;
  },

  // Remove a friend (delete friendship)
  async removeFriend(friendId: string): Promise<void> {
    const user = await supabaseAuth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Determine canonical ordering
    const user1 = user.id < friendId ? user.id : friendId;
    const user2 = user.id < friendId ? friendId : user.id;

    const { error } = await supabase
      .from('friendships')
      .delete()
      .eq('user_id_1', user1)
      .eq('user_id_2', user2);

    if (error) throw error;
  },

  // Get friends leaderboard (only friends, sorted by points)
  async getFriendsLeaderboard(): Promise<FriendProfile[]> {
    const friends = await this.getUserFriends();
    return friends.sort((a, b) => b.points - a.points);
  }
};

export default supabase;
