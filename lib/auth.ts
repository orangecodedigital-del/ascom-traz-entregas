import { supabase } from './supabase';
import { User, UserType } from '@/types/database';

export interface AuthUser extends User {
  driver_details?: any;
}

export const authService = {
  async signUp(email: string, password: string, userData: Partial<User>) {
    try {
      // Create user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;

      if (authData.user) {
        // Create user profile in users table
        const { data, error } = await supabase
          .from('users')
          .insert({
            id: authData.user.id,
            email,
            ...userData,
          })
          .select()
          .single();

        if (error) throw error;
        return { user: data, authUser: authData.user };
      }

      return { user: null, authUser: null };
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    }
  },

  async signIn(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        // Get user profile
        const { data: userProfile, error: profileError } = await supabase
          .from('users')
          .select(`
            *,
            driver_details (*)
          `)
          .eq('id', data.user.id)
          .single();

        if (profileError) throw profileError;

        return { user: userProfile, authUser: data.user };
      }

      return { user: null, authUser: null };
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    }
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) return null;

      const { data: userProfile, error } = await supabase
        .from('users')
        .select(`
          *,
          driver_details (*)
        `)
        .eq('id', authUser.id)
        .single();

      if (error) throw error;

      return userProfile;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  },

  async updateUserProfile(userId: string, updates: Partial<User>) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async createDriverDetails(driverData: any) {
    const { data, error } = await supabase
      .from('driver_details')
      .insert(driverData)
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};