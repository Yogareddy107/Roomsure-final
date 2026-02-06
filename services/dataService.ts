
import { createClient } from '@supabase/supabase-js';
import { Listing, Booking, BookingStatus, Notification, SupportTicket, Profile, Review } from '../types';
import { DUMMY_LISTINGS, DEMO_OWNER_ID } from '../constants';

export const RAZORPAY_CONFIG = {
  key_id: 'rzp_test_51MzS2SIzO8f7qR'
};

// Read from environment variables with fallback to defaults
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ugqbutvminpbhyzecdht.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVncWJ1dHZtaW5wYmh5emVjZGh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyNjYzNDksImV4cCI6MjA4NTg0MjM0OX0.7a_O1WHlJuV1LOW1wX_Hlk6F1UXPBguQRZC2-G-Dr9s';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn('Supabase credentials not found in environment variables. Some features may not work.');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const dataService = {
  init() {
    console.log("RoomSure Data Engine Initialized");
  },

  subscribe(callback: () => void) {
    const channel = supabase
      .channel('roomsure-realtime-global')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'listings' }, callback)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, callback)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, callback)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, callback)
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  },

  async getAllProfiles(): Promise<Profile[]> {
    const { data } = await supabase.from('profiles').select('*').order('full_name');
    return (data as Profile[]) || [];
  },

  async updateProfileStatus(userId: string, status: Profile['account_status']) {
    const { error } = await supabase.from('profiles').update({ account_status: status }).eq('id', userId);
    if (error) throw error;
  },

  async getListings(): Promise<Listing[]> {
    const { data } = await supabase.from('listings').select('*').order('rating', { ascending: false });
    const dbListings = (data as Listing[]) || [];
    const dbIds = new Set(dbListings.map(l => l.id));
    const merged = [...dbListings, ...DUMMY_LISTINGS.filter(l => !dbIds.has(l.id))];
    return merged;
  },

  async getListingById(id: string): Promise<Listing | undefined> {
    const { data } = await supabase.from('listings').select('*').eq('id', id).single();
    if (data) return data as Listing;
    return DUMMY_LISTINGS.find(l => l.id === id);
  },

  async getOwnerListings(ownerId: string): Promise<Listing[]> {
    const { data } = await supabase.from('listings').select('*').eq('ownerId', ownerId);
    const dbListings = (data as Listing[]) || [];
    if (ownerId === DEMO_OWNER_ID || ownerId === 'admin-root') {
      const demoListings = DUMMY_LISTINGS.filter(l => l.ownerId === DEMO_OWNER_ID);
      const dbIds = new Set(dbListings.map(l => l.id));
      return [...dbListings, ...demoListings.filter(l => !dbIds.has(l.id))];
    }
    return dbListings;
  },

  async saveListing(listing: Listing) {
    const { error } = await supabase.from('listings').upsert(listing);
    if (error) throw error;
  },

  async deleteListing(id: string) {
    const { error } = await supabase.from('listings').delete().eq('id', id);
    if (error) throw error;
  },

  async verifyListing(id: string, isVerified: boolean) {
    const { error } = await supabase.from('listings').update({ isVerified }).eq('id', id);
    if (error) throw error;
  },

  async getBookings(): Promise<Booking[]> {
    const { data } = await supabase.from('bookings').select('*').order('date', { ascending: false });
    return (data as Booking[]) || [];
  },

  async createBooking(booking: Omit<Booking, 'id' | 'userId' | 'userName' | 'date'>) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      if (localStorage.getItem('roomsure_mock_owner_session') === 'true') {
        const newBooking = {
          ...booking,
          id: `bk_${Math.random().toString(36).substr(2, 9)}`,
          userId: DEMO_OWNER_ID,
          userName: 'Owner (Demo)',
          date: new Date().toISOString().split('T')[0]
        };
        return newBooking;
      }
      throw new Error("Authentication required");
    }
    const newBooking = {
      ...booking,
      id: `bk_${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      userName: user.user_metadata.full_name || 'User',
      date: new Date().toISOString().split('T')[0]
    };
    const { error } = await supabase.from('bookings').insert(newBooking);
    if (error) throw error;
    return newBooking;
  },

  async updateBookingStatus(id: string, status: BookingStatus) {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
    if (error) throw error;
  },

  // Added missing getNotifications method for Owner Dashboard functionality
  async getNotifications(): Promise<Notification[]> {
    const { data } = await supabase.from('notifications').select('*').order('date', { ascending: false });
    return (data as Notification[]) || [];
  },

  async getReviews(): Promise<Review[]> {
    const { data } = await supabase.from('reviews').select('*').order('date', { ascending: false });
    return (data as Review[]) || [];
  },

  async replyToReview(reviewId: string, reply: string) {
    const { error } = await supabase.from('reviews').update({ ownerReply: reply }).eq('id', reviewId);
    if (error) throw error;
  },

  async getPlatformStats() {
    const [listings, bookings, profiles] = await Promise.all([
      this.getListings(),
      this.getBookings(),
      this.getAllProfiles()
    ]);
    const activeBookings = bookings.filter(b => ['TOKEN_PAID', 'MOVE_IN_CONFIRMED', 'COMPLETED'].includes(b.status));
    const totalRevenue = activeBookings.reduce((sum, b) => sum + b.amount, 0);
    return {
      totalUsers: profiles.length,
      activeOwners: new Set(listings.map(l => l.ownerId)).size,
      totalListings: listings.length,
      verifiedListings: listings.filter(l => l.isVerified).length,
      totalRevenue,
      platformCommission: totalRevenue * 0.1,
      activeEscrow: bookings.filter(b => b.status === 'TOKEN_PAID').reduce((sum, b) => sum + b.amount, 0),
      visitRequests: bookings.filter(b => b.status === 'VISIT_REQUESTED').length,
      bookingsToday: bookings.filter(b => b.date === new Date().toISOString().split('T')[0]).length,
      payoutPending: activeBookings.filter(b => b.status !== 'COMPLETED').reduce((sum, b) => sum + (b.amount * 0.9), 0)
    };
  }
};
