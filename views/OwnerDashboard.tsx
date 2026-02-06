
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Listing, Booking, Profile, RoomType, Notification, Review, SupportTicket } from '../types';
import { dataService } from '../services/dataService';
import { authService } from '../services/authService';
import ConfirmModal from '../components/ConfirmModal';

const AMENITIES_LIST = ['WiFi', 'AC', 'Power Backup', 'Food Included', 'Gym', 'Parking', 'Laundry', 'Security', 'Attached Washroom', 'CCTV'];
const ROOM_NAME_OPTIONS = ['Single Room', 'Double Sharing', 'Triple Sharing', 'Four Sharing', 'Dorm Bed'];

const OwnerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'properties' | 'rooms' | 'visits' | 'bookings' | 'reviews' | 'earnings' | 'notifications' | 'support' | 'profile'>('overview');
  
  const [listings, setListings] = useState<Listing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  // Property Modal State
  const [isPropertyModalOpen, setIsPropertyModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Partial<Listing> | null>(null);
  const [isSavingListing, setIsSavingListing] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const p = await authService.getCurrentProfile();
      if (!p || (p.role !== 'owner' && p.role !== 'admin')) {
        navigate('/');
        return;
      }
      setProfile(p);

      const [listingsData, bookingsData, notifData] = await Promise.all([
        dataService.getOwnerListings(p.id),
        dataService.getBookings(),
        dataService.getNotifications()
      ]);

      setListings(listingsData);
      setBookings(bookingsData.filter(b => listingsData.some(l => l.id === b.listingId)));
      setNotifications(notifData);
      setLoading(false);
    };
    fetchData();
    const unsubscribe = dataService.subscribe(fetchData);
    return () => unsubscribe();
  }, [navigate]);

  const stats = useMemo(() => {
    const confirmed = bookings.filter(b => ['TOKEN_PAID', 'MOVE_IN_CONFIRMED', 'COMPLETED'].includes(b.status));
    const visits = bookings.filter(b => b.status === 'VISIT_REQUESTED');
    return {
      totalListings: listings.length,
      activeBookings: confirmed.length,
      pendingVisits: visits.length,
      totalEarnings: confirmed.reduce((sum, b) => sum + (b.amount * 0.9), 0),
    };
  }, [listings, bookings]);

  const toggleListingVisibility = async (listing: Listing) => {
    try {
      const updatedListing = { ...listing, isActive: listing.isActive === false ? true : false };
      await dataService.saveListing(updatedListing);
      setListings(prev => prev.map(l => l.id === listing.id ? updatedListing : l));
    } catch (e) {
      alert("Failed to update visibility.");
    }
  };

  const openNewPropertyModal = () => {
    setEditingProperty({ 
      title: '',
      type: 'PG',
      city: '',
      area: '',
      roomTypes: [{ id: `rm_${Date.now()}`, name: 'Single Room', price: 10000, tokenAmount: 2000, totalBeds: 5, availableBeds: 5 }], 
      amenities: [], 
      houseRules: ['No smoking inside rooms', 'Gate closes at 11:00 PM', 'Inform before late entry'], 
      images: [], 
      videos: [], 
      testimonialVideos: [],
      price: 10000,
      gender: 'Unisex',
      isActive: true,
      description: '',
      isVerified: false // Explicitly set to false for new properties
    }); 
    setIsPropertyModalOpen(true);
  };

  const savePropertyChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !editingProperty) return;
    setIsSavingListing(true);
    try {
      const isNew = !editingProperty.id;
      const listingData: Listing = {
        id: editingProperty.id || `prop_${Date.now()}`,
        ownerId: profile.id,
        title: editingProperty.title || '',
        type: editingProperty.type || 'PG',
        gender: editingProperty.gender || 'Unisex',
        city: editingProperty.city || '',
        area: editingProperty.area || '',
        pincode: editingProperty.pincode || '',
        location: `${editingProperty.area}, ${editingProperty.city}`,
        description: editingProperty.description || '',
        mapsUrl: editingProperty.mapsUrl || '',
        houseRules: editingProperty.houseRules || [],
        amenities: editingProperty.amenities || [],
        images: editingProperty.images && editingProperty.images.length > 0 ? editingProperty.images : ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800'],
        videos: editingProperty.videos || [],
        testimonialVideos: editingProperty.testimonialVideos || [],
        price: editingProperty.price || (editingProperty.roomTypes?.[0]?.price || 0),
        rating: editingProperty.rating || 4.5,
        coordinates: editingProperty.coordinates || { lat: 12.9716, lng: 77.5946 },
        sharing: editingProperty.sharing || 'Shared',
        roomTypes: editingProperty.roomTypes || [],
        // If it's a new property or edited by an owner, it needs re-verification
        isVerified: profile.role === 'admin' ? (editingProperty.isVerified || false) : false,
        isActive: editingProperty.isActive ?? true
      };
      await dataService.saveListing(listingData);
      setIsPropertyModalOpen(false);
      setEditingProperty(null);
    } catch (e) {
      alert("Please fill all required fields correctly.");
    } finally {
      setIsSavingListing(false);
    }
  };

  const handleAddRoomType = () => {
    const newRoom: RoomType = {
      id: `rm_${Date.now()}`,
      name: 'Double Sharing',
      price: 8000,
      tokenAmount: 2000,
      totalBeds: 10,
      availableBeds: 10
    };
    setEditingProperty({
      ...editingProperty,
      roomTypes: [...(editingProperty?.roomTypes || []), newRoom]
    });
  };

  const sidebarTabs = [
    { id: 'overview', icon: 'fa-chart-line', label: 'Dashboard' },
    { id: 'properties', icon: 'fa-building', label: 'My PGs' },
    { id: 'rooms', icon: 'fa-bed', label: 'Beds' },
    { id: 'visits', icon: 'fa-calendar-day', label: 'Visits' },
    { id: 'bookings', icon: 'fa-receipt', label: 'Bookings' },
    { id: 'reviews', icon: 'fa-star', label: 'Reviews' },
    { id: 'earnings', icon: 'fa-wallet', label: 'Earnings' },
    { id: 'notifications', icon: 'fa-bell', label: 'Alerts' },
    { id: 'profile', icon: 'fa-user-circle', label: 'Profile' },
  ];

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="syncopate text-[10px] font-black uppercase tracking-widest text-orange-600">Loading Dashboard...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fcfcfc] flex pt-16">
      <aside className="w-72 bg-white border-r border-gray-100 hidden lg:flex flex-col fixed h-[calc(100vh-64px)] overflow-y-auto no-scrollbar">
        <div className="p-8 border-b border-gray-50 bg-gray-50/50">
           <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-xl bg-orange-600 flex items-center justify-center text-white text-xl font-black">
                {profile?.full_name.charAt(0)}
              </div>
              <div className="overflow-hidden">
                 <h4 className="text-sm font-black text-gray-900 truncate">{profile?.full_name}</h4>
                 <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">PG Owner</p>
              </div>
           </div>
        </div>
        <nav className="p-4 space-y-1">
          {sidebarTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center space-x-4 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab.id 
                ? 'bg-orange-600 text-white shadow-xl' 
                : 'text-gray-400 hover:bg-orange-50 hover:text-orange-600'
              }`}
            >
              <i className={`fas ${tab.icon} w-5`}></i>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 lg:ml-72 p-6 lg:p-12">
        <div className="max-w-6xl mx-auto space-y-12">
          
          <div className="flex justify-between items-center border-b border-gray-100 pb-8">
            <div className="space-y-1">
              <h2 className="syncopate text-2xl font-black text-orange-950 tracking-tighter uppercase">{sidebarTabs.find(t => t.id === activeTab)?.label}</h2>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Manage your property business</p>
            </div>
            <button 
              onClick={openNewPropertyModal}
              className="bg-orange-600 text-white px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-orange-700 transition-all flex items-center space-x-2"
            >
              <i className="fas fa-plus"></i>
              <span>Add New PG</span>
            </button>
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === 'overview' && (
              <div className="space-y-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'My Properties', value: stats.totalListings, icon: 'fa-building', color: 'bg-orange-100 text-orange-600' },
                    { label: 'Active Bookings', value: stats.activeBookings, icon: 'fa-bed', color: 'bg-blue-100 text-blue-600' },
                    { label: 'Pending Visits', value: stats.pendingVisits, icon: 'fa-calendar-check', color: 'bg-green-100 text-green-600' },
                    { label: 'Total Earnings', value: `₹${stats.totalEarnings.toLocaleString()}`, icon: 'fa-wallet', color: 'bg-purple-100 text-purple-600' },
                  ].map((s, i) => (
                    <div key={i} className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between h-40 hover:shadow-md transition-all">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                          <i className={`fas ${s.icon}`}></i>
                      </div>
                      <div>
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">{s.label}</p>
                          <p className="text-2xl font-black text-gray-900">{s.value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-orange-950 rounded-[2.5rem] p-10 text-white flex flex-col md:flex-row items-center justify-between shadow-2xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-64 h-64 bg-orange-600/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
                   <div className="space-y-4 relative z-10 text-center md:text-left">
                      <h3 className="syncopate text-2xl font-black tracking-tighter">Expand Your Business</h3>
                      <p className="text-orange-50/60 text-sm max-w-md font-medium">Add more properties to reach thousands of students and working professionals.</p>
                   </div>
                   <button 
                    onClick={openNewPropertyModal}
                    className="mt-8 md:mt-0 bg-white text-orange-950 px-10 py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-orange-50 transition-all transform hover:scale-105"
                   >
                     Add New PG
                   </button>
                </div>
              </div>
            )}

            {activeTab === 'properties' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                 {listings.map(l => (
                   <div key={l.id} className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all group">
                      <div className="aspect-video relative overflow-hidden bg-gray-100">
                        <img src={l.images[0]} className={`w-full h-full object-cover transition-transform duration-700 ${l.isActive === false ? 'grayscale opacity-50' : ''}`} alt="" />
                        <div className="absolute top-4 left-4 flex flex-col space-y-1">
                           {l.isVerified ? (
                             <span className="bg-green-500 text-white text-[8px] font-black px-2 py-1 rounded shadow-lg uppercase"><i className="fas fa-check-circle mr-1"></i> Verified Stay</span>
                           ) : (
                             <span className="bg-orange-600 text-white text-[8px] font-black px-2 py-1 rounded shadow-lg uppercase"><i className="fas fa-clock mr-1"></i> Pending Verification</span>
                           )}
                           {l.isActive === false && (
                             <span className="bg-gray-900 text-white text-[8px] font-black px-2 py-1 rounded shadow-lg uppercase"><i className="fas fa-eye-slash mr-1"></i> Hidden from Users</span>
                           )}
                        </div>
                      </div>
                      <div className="p-6 space-y-4">
                         <h3 className="text-lg font-black text-gray-900 uppercase truncate">{l.title}</h3>
                         <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate">{l.area}, {l.city}</p>
                         <div className="flex justify-between items-center pt-4 border-t border-gray-50 gap-4">
                            <button onClick={() => { setEditingProperty(l); setIsPropertyModalOpen(true); }} className="text-[9px] font-black text-orange-600 uppercase tracking-widest hover:underline">Edit Info</button>
                            <div className="flex items-center space-x-2">
                              <span className="text-[8px] font-black uppercase text-gray-400">Online</span>
                              <button 
                                onClick={() => toggleListingVisibility(l)}
                                className={`w-8 h-4 rounded-full relative transition-colors ${l.isActive !== false ? 'bg-green-500' : 'bg-gray-200'}`}
                              >
                                <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${l.isActive !== false ? 'left-[18px]' : 'left-0.5'}`} />
                              </button>
                            </div>
                            <span className="text-[10px] font-black text-gray-900 uppercase">₹{l.price}/mo</span>
                         </div>
                      </div>
                   </div>
                 ))}
                 {listings.length === 0 && (
                   <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-100 rounded-[2rem] space-y-4">
                      <i className="fas fa-building text-4xl text-gray-200"></i>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No PGs listed yet</p>
                      <button onClick={openNewPropertyModal} className="text-xs font-bold text-orange-600 hover:underline">Add your first PG now</button>
                   </div>
                 )}
              </div>
            )}
            
            {['rooms', 'visits', 'bookings', 'reviews', 'earnings', 'notifications', 'profile'].includes(activeTab) && (
              <div className="py-20 text-center text-gray-400 bg-white rounded-[2rem] border border-gray-50">
                 <i className={`fas ${sidebarTabs.find(t => t.id === activeTab)?.icon} text-3xl mb-4 opacity-20`}></i>
                 <p className="text-[10px] font-black uppercase tracking-widest">Tab Locked</p>
                 <p className="text-[9px] mt-2 font-bold uppercase tracking-widest">Full panel management coming soon.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Property Modal */}
      {isPropertyModalOpen && editingProperty && (
        <div className="fixed inset-0 z-[500] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
           <div className="bg-white w-full max-w-4xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col my-8">
              <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 sticky top-0 z-10 backdrop-blur-md">
                 <h2 className="syncopate text-lg font-black uppercase text-orange-950">Property Details</h2>
                 <button onClick={() => { setIsPropertyModalOpen(false); setEditingProperty(null); }} className="text-gray-400 hover:text-orange-950"><i className="fas fa-times"></i></button>
              </div>
              <div className="p-10 overflow-y-auto no-scrollbar flex-1">
                 <form className="space-y-10" onSubmit={savePropertyChanges}>
                    <div className="space-y-6">
                       <h4 className="text-[10px] font-black text-orange-600 uppercase tracking-widest border-l-2 border-orange-600 pl-4">Primary Information</h4>
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-400 uppercase">PG Name *</label>
                             <input type="text" required value={editingProperty.title || ''} onChange={e => setEditingProperty({...editingProperty, title: e.target.value})} className="w-full p-4 rounded-xl bg-gray-50 border-none font-bold text-sm text-gray-900 outline-none" placeholder="e.g. Royal PG for Men" />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-400 uppercase">Gender Preference *</label>
                             <select value={editingProperty.gender || 'Unisex'} onChange={e => setEditingProperty({...editingProperty, gender: e.target.value as any})} className="w-full p-4 rounded-xl bg-gray-50 border-none font-bold text-sm text-gray-900 outline-none">
                                <option value="Male">Boys Only</option><option value="Female">Girls Only</option><option value="Unisex">Unisex / Co-living</option>
                             </select>
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-400 uppercase">Type *</label>
                             <select value={editingProperty.type || 'PG'} onChange={e => setEditingProperty({...editingProperty, type: e.target.value as any})} className="w-full p-4 rounded-xl bg-gray-50 border-none font-bold text-sm text-gray-900 outline-none">
                                <option value="PG">Paying Guest (PG)</option><option value="Hostel">Hostel</option><option value="Co-living">Premium Co-living</option>
                             </select>
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-400 uppercase">City *</label>
                             <input type="text" required value={editingProperty.city || ''} onChange={e => setEditingProperty({...editingProperty, city: e.target.value})} className="w-full p-4 rounded-xl bg-gray-50 border-none font-bold text-sm text-gray-900 outline-none" placeholder="e.g. Hyderabad" />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] font-black text-gray-400 uppercase">Area *</label>
                             <input type="text" required value={editingProperty.area || ''} onChange={e => setEditingProperty({...editingProperty, area: e.target.value})} className="w-full p-4 rounded-xl bg-gray-50 border-none font-bold text-sm text-gray-900 outline-none" placeholder="e.g. Gachibowli" />
                          </div>
                       </div>
                    </div>

                    <div className="space-y-6">
                       <div className="flex justify-between items-center">
                          <h4 className="text-[10px] font-black text-orange-600 uppercase tracking-widest border-l-2 border-orange-600 pl-4">Available Rooms</h4>
                          <button type="button" onClick={handleAddRoomType} className="text-[9px] font-black text-orange-600 uppercase tracking-widest">+ Add Option</button>
                       </div>
                       <div className="space-y-4">
                          {editingProperty.roomTypes?.map((room, idx) => (
                             <div key={room.id} className="p-6 rounded-2xl bg-gray-50 grid grid-cols-1 md:grid-cols-4 gap-4 items-end animate-in fade-in slide-in-from-top-1 duration-300">
                                <div className="space-y-2">
                                   <label className="text-[8px] font-black text-gray-400 uppercase">Sharing Type</label>
                                   <select value={room.name} onChange={e => {
                                      const updated = [...(editingProperty.roomTypes || [])];
                                      updated[idx] = { ...room, name: e.target.value };
                                      setEditingProperty({...editingProperty, roomTypes: updated});
                                   }} className="w-full p-3 rounded-lg bg-white border-none font-bold text-xs outline-none">
                                      {ROOM_NAME_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                   </select>
                                </div>
                                <div className="space-y-2">
                                   <label className="text-[8px] font-black text-gray-400 uppercase">Monthly Rent (₹)</label>
                                   <input type="number" value={room.price} onChange={e => {
                                      const updated = [...(editingProperty.roomTypes || [])];
                                      updated[idx] = { ...room, price: parseInt(e.target.value) };
                                      setEditingProperty({...editingProperty, roomTypes: updated});
                                   }} className="w-full p-3 rounded-lg bg-white border-none font-bold text-xs outline-none" />
                                </div>
                                <div className="space-y-2">
                                   <label className="text-[8px] font-black text-gray-400 uppercase">Booking Advance (₹)</label>
                                   <input type="number" value={room.tokenAmount} onChange={e => {
                                      const updated = [...(editingProperty.roomTypes || [])];
                                      updated[idx] = { ...room, tokenAmount: parseInt(e.target.value) };
                                      setEditingProperty({...editingProperty, roomTypes: updated});
                                   }} className="w-full p-3 rounded-lg bg-white border-none font-bold text-xs outline-none" />
                                </div>
                                <button type="button" onClick={() => {
                                   const updated = (editingProperty.roomTypes || []).filter((_, i) => i !== idx);
                                   setEditingProperty({...editingProperty, roomTypes: updated});
                                }} className="text-red-400 p-2 mb-1 hover:text-red-600 transition-colors"><i className="fas fa-trash"></i></button>
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-6">
                       <h4 className="text-[10px] font-black text-orange-600 uppercase tracking-widest border-l-2 border-orange-600 pl-4">Description & Rules</h4>
                       <textarea required value={editingProperty.description || ''} onChange={e => setEditingProperty({...editingProperty, description: e.target.value})} className="w-full p-6 rounded-2xl bg-gray-50 border-none font-bold text-sm h-32 resize-none outline-none text-gray-900" placeholder="Mention food, housekeeping, laundry, etc."></textarea>
                       <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                          {AMENITIES_LIST.map(a => (
                            <label key={a} className={`flex items-center space-x-2 p-3 rounded-xl cursor-pointer border transition-all ${editingProperty.amenities?.includes(a) ? 'bg-orange-600 text-white border-orange-600' : 'bg-gray-50 text-gray-400 border-transparent hover:border-orange-100'}`}>
                               <input 
                                 type="checkbox" 
                                 className="hidden" 
                                 checked={editingProperty.amenities?.includes(a)}
                                 onChange={(e) => {
                                    const current = editingProperty.amenities || [];
                                    setEditingProperty({...editingProperty, amenities: e.target.checked ? [...current, a] : current.filter(x => x !== a)});
                                 }}
                               />
                               <span className="text-[9px] font-black uppercase tracking-tight">{a}</span>
                            </label>
                          ))}
                       </div>
                    </div>

                    <div className="pt-10 border-t border-gray-50 flex justify-end space-x-4">
                       <button type="button" onClick={() => { setIsPropertyModalOpen(false); setEditingProperty(null); }} className="px-8 py-4 rounded-xl font-black text-[10px] uppercase text-gray-400 tracking-widest">Cancel</button>
                       <button type="submit" disabled={isSavingListing} className="bg-orange-600 text-white px-10 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center space-x-3 hover:bg-orange-700 active:scale-95 transition-all">
                          {isSavingListing ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-check"></i>}
                          <span>Submit for Verification</span>
                       </button>
                    </div>
                 </form>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
