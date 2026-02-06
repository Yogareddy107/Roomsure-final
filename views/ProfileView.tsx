
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { dataService } from '../services/dataService';
import { Profile, UserIntent, Booking, Listing, Review } from '../types';
import ConfirmModal from '../components/ConfirmModal';

const ProfileView: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'profile' | 'visits' | 'bookings' | 'reviews' | 'notifications' | 'security'>('profile');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [listings, setListings] = useState<Record<string, Listing>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Modals
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isNotifConfirmOpen, setIsNotifConfirmOpen] = useState(false);
  const [pendingNotifAction, setPendingNotifAction] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [intent, setIntent] = useState<UserIntent>({
    lookingFor: 'Any',
    preferredCity: '',
    preferredArea: '',
    moveInMonth: '',
    budgetRange: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      const p = await authService.getCurrentProfile();
      if (!p) {
        navigate('/auth');
        return;
      }
      setProfile(p);
      setName(p.full_name);
      setPhone(p.phone_number || '');
      if (p.intent) setIntent(p.intent);

      const [allBookings, allListings, allReviews] = await Promise.all([
        dataService.getBookings(),
        dataService.getListings(),
        dataService.getReviews()
      ]);

      const userBookings = allBookings.filter(b => b.userId === p.id);
      setBookings(userBookings);
      
      const userReviews = allReviews.filter(r => r.userId === p.id);
      setReviews(userReviews);

      const listingMap: Record<string, Listing> = {};
      allListings.forEach(l => listingMap[l.id] = l);
      setListings(listingMap);
      
      setLoading(false);
    };
    fetchData();
    const unsubscribe = dataService.subscribe(fetchData);
    return () => unsubscribe();
  }, [navigate]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authService.updateProfile({
        full_name: name,
        phone_number: phone,
        intent: intent
      });
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await authService.signOut();
    navigate('/');
  };

  const executeNotifChange = () => {
    alert(`Preferences updated.`);
    setPendingNotifAction(null);
  };

  const handleDeleteAccount = () => {
    alert("In a real app, this would initiate account deletion. For safety, this action is currently disabled in demo mode.");
  };

  const tabs = [
    { id: 'profile', icon: 'fa-user-circle', label: 'My Info' },
    { id: 'visits', icon: 'fa-calendar-check', label: 'My Visits' },
    { id: 'bookings', icon: 'fa-bed', label: 'My Bookings' },
    { id: 'reviews', icon: 'fa-star', label: 'My Reviews' },
    { id: 'notifications', icon: 'fa-bell', label: 'Settings' },
    { id: 'security', icon: 'fa-shield-halved', label: 'Privacy' },
  ];

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center">
       <div className="w-10 h-10 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mb-4"></div>
       <p className="syncopate text-[10px] font-black uppercase tracking-widest text-orange-600">Syncing Profile...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fcfcfc] pt-28 pb-20 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar Nav */}
        <aside className="lg:w-72 flex flex-col space-y-4">
          <div className="bg-white p-8 rounded-[2rem] border border-gray-100 flex items-center space-x-4 shadow-sm">
             <div className="w-14 h-14 bg-orange-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg">
               {profile?.full_name.charAt(0)}
             </div>
             <div className="overflow-hidden">
                <p className="text-sm font-black text-gray-900 truncate uppercase tracking-tighter">{profile?.full_name}</p>
                <p className="text-[9px] text-orange-600 font-bold uppercase tracking-widest truncate">{profile?.role}</p>
             </div>
          </div>
          <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible no-scrollbar p-1 gap-2">
            {tabs.map(tab => (
              <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id as any)} 
                className={`flex items-center space-x-4 px-6 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                  activeTab === tab.id 
                  ? 'bg-orange-600 text-white shadow-xl translate-x-1' 
                  : 'bg-white text-gray-400 hover:bg-orange-50 hover:text-orange-600 border border-gray-50'
                }`}
              >
                <i className={`fas ${tab.icon} w-5`}></i>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
          <button 
            onClick={() => setIsLogoutConfirmOpen(true)} 
            className="mt-4 flex items-center space-x-4 px-6 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-50 transition-all border border-gray-50"
          >
            <i className="fas fa-sign-out-alt w-5"></i>
            <span>Logout</span>
          </button>
        </aside>

        {/* Content Area */}
        <main className="flex-1">
          <div className="bg-white rounded-[2.5rem] p-8 sm:p-12 shadow-xl border border-gray-100 min-h-[650px] animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {activeTab === 'profile' && (
              <form onSubmit={handleUpdateProfile} className="space-y-12">
                <div className="space-y-8">
                  <h3 className="syncopate text-xs font-black text-gray-900 tracking-widest uppercase border-l-4 border-orange-600 pl-4">Personal Info</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                      <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold text-sm text-gray-900 outline-none focus:ring-2 focus:ring-orange-100 transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Mobile Number</label>
                      <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold text-sm text-gray-900 outline-none focus:ring-2 focus:ring-orange-100 transition-all" placeholder="e.g. +91 9876543210" />
                    </div>
                  </div>
                </div>

                <div className="space-y-8 pt-10 border-t border-gray-50">
                  <h3 className="syncopate text-xs font-black text-gray-900 tracking-widest uppercase border-l-4 border-orange-600 pl-4">My Stay Preferences</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Looking For</label>
                      <select value={intent.lookingFor} onChange={e => setIntent({...intent, lookingFor: e.target.value as any})} className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold text-sm text-gray-900 outline-none appearance-none">
                        <option value="Any">Any Stay Type</option>
                        <option value="Boys PG">Boys PG Only</option>
                        <option value="Girls PG">Girls PG Only</option>
                        <option value="Co-living">Co-living / Shared Living</option>
                        <option value="Hostel">Hostel Accommodation</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Preferred City</label>
                      <input type="text" value={intent.preferredCity} onChange={e => setIntent({...intent, preferredCity: e.target.value})} placeholder="e.g. Bangalore" className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold text-sm text-gray-900 outline-none focus:ring-2 focus:ring-orange-100 transition-all" />
                    </div>
                  </div>
                </div>

                <div className="pt-6">
                  <button type="submit" disabled={saving} className="bg-orange-600 text-white px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-orange-700 active:scale-95 transition-all disabled:opacity-50">
                    {saving ? 'Syncing...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'visits' && (
              <div className="space-y-8">
                <h3 className="syncopate text-xs font-black text-gray-900 tracking-widest uppercase border-l-4 border-orange-600 pl-4">Scheduled Visits</h3>
                <div className="space-y-4">
                  {bookings.filter(b => b.status === 'VISIT_REQUESTED').map(visit => (
                    <div key={visit.id} className="p-8 bg-gray-50 rounded-[2rem] border border-transparent hover:border-orange-100 transition-all flex flex-col md:flex-row justify-between items-center group">
                       <div className="flex items-center space-x-6">
                          <img src={listings[visit.listingId]?.images[0]} className="w-16 h-16 rounded-2xl object-cover shadow-sm" alt="" />
                          <div>
                            <h4 className="text-sm font-black text-gray-900 uppercase tracking-tight mb-1">{listings[visit.listingId]?.title || 'Unknown Stay'}</h4>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{listings[visit.listingId]?.area || 'N/A'}</p>
                          </div>
                       </div>
                       <div className="mt-6 md:mt-0 text-center md:text-right">
                          <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest mb-1">{visit.visitDate} @ {visit.visitTime}</p>
                          <span className="px-3 py-1 bg-orange-100 text-orange-600 text-[8px] font-black uppercase tracking-widest rounded-full">Visit Requested</span>
                       </div>
                    </div>
                  ))}
                  {bookings.filter(b => b.status === 'VISIT_REQUESTED').length === 0 && (
                    <div className="py-20 text-center text-gray-300">
                      <i className="fas fa-calendar-alt text-4xl mb-4 opacity-10"></i>
                      <p className="text-[10px] font-black uppercase tracking-widest">No site visits scheduled</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'bookings' && (
              <div className="space-y-8">
                <h3 className="syncopate text-xs font-black text-gray-900 tracking-widest uppercase border-l-4 border-orange-600 pl-4">Active Bookings</h3>
                <div className="space-y-6">
                  {bookings.filter(b => b.status !== 'VISIT_REQUESTED' && b.status !== 'CANCELLED').map(booking => (
                    <div key={booking.id} className="p-10 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center hover:shadow-md transition-all">
                       <div className="space-y-4">
                          <div className="flex items-center space-x-4">
                             <span className="text-xs font-black text-gray-900 uppercase">{listings[booking.listingId]?.title}</span>
                             <span className={`px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest ${booking.status === 'TOKEN_PAID' ? 'bg-orange-600 text-white' : 'bg-green-500 text-white'}`}>
                               {booking.status.replace('_', ' ')}
                             </span>
                          </div>
                          <div className="flex items-center space-x-8 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                             <span className="flex items-center"><i className="fas fa-receipt mr-2 text-orange-600"></i> Advance Paid: ₹{booking.amount}</span>
                             <span className="flex items-center"><i className="fas fa-clock mr-2 text-orange-600"></i> Booked on: {booking.date}</span>
                          </div>
                       </div>
                       <Link to={`/listing/${booking.listingId}`} className="mt-6 md:mt-0 text-[10px] font-black text-orange-600 uppercase tracking-widest hover:underline">View Residence Details</Link>
                    </div>
                  ))}
                  {bookings.filter(b => b.status !== 'VISIT_REQUESTED' && b.status !== 'CANCELLED').length === 0 && (
                    <div className="py-20 text-center text-gray-300">
                      <i className="fas fa-receipt text-4xl mb-4 opacity-10"></i>
                      <p className="text-[10px] font-black uppercase tracking-widest">No active stays found</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-8">
                <h3 className="syncopate text-xs font-black text-gray-900 tracking-widest uppercase border-l-4 border-orange-600 pl-4">My Reviews</h3>
                <div className="space-y-6">
                  {reviews.map(review => (
                    <div key={review.id} className="p-8 bg-gray-50 rounded-[2rem] space-y-4">
                       <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase text-orange-950 tracking-tight">{review.listingTitle || 'PG Stay'}</span>
                          <div className="flex space-x-1 text-orange-500 text-[10px]">
                             {[...Array(5)].map((_, i) => <i key={i} className={`${i < review.rating ? 'fas' : 'far'} fa-star`}></i>)}
                          </div>
                       </div>
                       <p className="text-sm text-gray-600 italic font-medium">"{review.comment}"</p>
                       <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest">{review.date}</p>
                    </div>
                  ))}
                  {reviews.length === 0 && (
                    <div className="py-20 text-center text-gray-300">
                      <i className="fas fa-star text-4xl mb-4 opacity-10"></i>
                      <p className="text-[10px] font-black uppercase tracking-widest">You haven't left any reviews yet</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-12">
                <h3 className="syncopate text-xs font-black text-gray-900 tracking-widest uppercase border-l-4 border-orange-600 pl-4">Communication Hub</h3>
                <div className="space-y-4">
                   {[
                     { id: 'whatsapp', label: 'WhatsApp Alerts', desc: 'Direct owner chat & booking links', icon: 'fa-whatsapp' },
                     { id: 'email', label: 'Email Receipts', desc: 'Detailed payment and move-in logs', icon: 'fa-envelope' },
                     { id: 'sms', label: 'SMS Status', desc: 'Critical move-in alerts only', icon: 'fa-comment-sms' }
                   ].map(pref => (
                     <div key={pref.id} className="flex items-center justify-between p-8 bg-gray-50 rounded-[2rem] group hover:bg-orange-50/50 transition-all border border-transparent hover:border-orange-100">
                        <div className="flex items-center space-x-6">
                           <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-orange-600 shadow-sm"><i className={`fas ${pref.icon}`}></i></div>
                           <div>
                             <p className="text-xs font-black text-gray-900 uppercase tracking-tight">{pref.label}</p>
                             <p className="text-[9px] text-gray-400 uppercase font-bold tracking-widest mt-1">{pref.desc}</p>
                           </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" defaultChecked onChange={() => { setPendingNotifAction(`UPDATE_${pref.id.toUpperCase()}`); setIsNotifConfirmOpen(true); }} />
                          <div className="w-12 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-orange-600"></div>
                        </label>
                     </div>
                   ))}
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-12">
                <h3 className="syncopate text-xs font-black text-gray-900 tracking-widest uppercase border-l-4 border-orange-600 pl-4">Account Integrity</h3>
                
                <div className="p-8 bg-orange-950 rounded-[2rem] text-white flex flex-col sm:flex-row justify-between items-center shadow-xl">
                   <div className="space-y-2 text-center sm:text-left">
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Profile Trust Score</p>
                      <p className="text-3xl font-black tracking-tighter">{profile?.trust_score || 85}%</p>
                   </div>
                   <div className="mt-4 sm:mt-0 px-4 py-2 bg-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest">Identity Verified</div>
                </div>

                <div className="space-y-6">
                   <div className="p-8 bg-gray-50 rounded-[2rem] space-y-4">
                      <h4 className="text-[10px] font-black text-gray-900 uppercase tracking-widest">Active Login Node</h4>
                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">IP: 192.168.1.1 (Last active 2 mins ago)</p>
                   </div>
                   
                   <div className="pt-10 border-t border-gray-50">
                      <button onClick={() => setIsDeleteModalOpen(true)} className="flex items-center space-x-3 text-red-500 hover:text-red-700 transition-colors">
                         <i className="fas fa-trash-alt text-[10px]"></i>
                         <span className="text-[10px] font-black uppercase tracking-[0.2em]">Deactivate Entire Node</span>
                      </button>
                      <p className="mt-3 text-[9px] text-gray-300 font-bold uppercase tracking-widest leading-relaxed max-w-sm">This action will purge your residency history and active bookings across the network.</p>
                   </div>
                </div>
              </div>
            )}

          </div>
        </main>
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal 
        isOpen={isLogoutConfirmOpen} 
        onClose={() => setIsLogoutConfirmOpen(false)} 
        onConfirm={handleLogout} 
        title="Confirm Logout" 
        message="Sign out of the RoomSure residency network?" 
        confirmText="Logout Now" 
        type="info" 
      />
      
      <ConfirmModal 
        isOpen={isNotifConfirmOpen} 
        onClose={() => setIsNotifConfirmOpen(false)} 
        onConfirm={executeNotifChange} 
        title="Settings Sync" 
        message="Update your notification communication protocols?" 
        confirmText="Confirm Change" 
        type="info" 
      />

      <ConfirmModal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        onConfirm={handleDeleteAccount} 
        title="Node Purge Requested" 
        message="This will permanently delete your account and history. Proceed with extreme caution." 
        confirmText="Delete Account" 
        type="danger" 
      />
    </div>
  );
};

export default ProfileView;
