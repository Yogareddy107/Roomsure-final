
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Listing, Booking, Profile, SupportTicket } from '../types';
import { dataService } from '../services/dataService';
import { authService } from '../services/authService';
import { geminiService } from '../services/geminiService';
import ConfirmModal from '../components/ConfirmModal';

type AdminPanel = 
  | 'Overview' 
  | 'Verify Stays' 
  | 'Bookings' 
  | 'User Network' 
  | 'Security' 
  | 'System Logs';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activePanel, setActivePanel] = useState<AdminPanel>('Overview');
  const [loading, setLoading] = useState(true);
  
  const [properties, setProperties] = useState<Listing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [stats, setStats] = useState<any>(null);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isBanConfirmOpen, setIsBanConfirmOpen] = useState(false);
  const [pendingBanId, setPendingBanId] = useState<string | null>(null);
  const [isVerifyConfirmOpen, setIsVerifyConfirmOpen] = useState(false);
  const [pendingVerifyData, setPendingVerifyData] = useState<{id: string, state: boolean} | null>(null);

  const refresh = async () => {
    const p = await authService.getCurrentProfile();
    if (!p || p.role !== 'admin') {
      navigate('/');
      return;
    }
    const [listingsData, bookingsData, profilesData, statsData] = await Promise.all([
      dataService.getListings(),
      dataService.getBookings(),
      dataService.getAllProfiles(),
      dataService.getPlatformStats()
    ]);
    setProperties(listingsData);
    setBookings(bookingsData);
    setProfiles(profilesData);
    setStats(statsData);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
    const unsubscribe = dataService.subscribe(refresh);
    return () => unsubscribe();
  }, []);

  const executeBan = async () => {
    if (!pendingBanId) return;
    try {
      await dataService.updateProfileStatus(pendingBanId, 'Suspended');
      setPendingBanId(null);
      alert("User account suspended.");
    } catch (e) { alert("Action failed."); }
  };

  const executeVerify = async () => {
    if (!pendingVerifyData) return;
    try {
      await dataService.verifyListing(pendingVerifyData.id, pendingVerifyData.state);
      setPendingVerifyData(null);
      // Local update for snappier feel
      setProperties(prev => prev.map(p => p.id === pendingVerifyData.id ? {...p, isVerified: pendingVerifyData.state} : p));
    } catch (e) { alert("Verification update failed."); }
  };

  const menuItems: { id: AdminPanel; icon: string; badge?: number }[] = [
    { id: 'Overview', icon: 'fa-chart-line' },
    { id: 'Verify Stays', icon: 'fa-shield-check', badge: properties.filter(p => !p.isVerified).length },
    { id: 'Bookings', icon: 'fa-receipt' },
    { id: 'User Network', icon: 'fa-users' },
    { id: 'Security', icon: 'fa-lock' },
    { id: 'System Logs', icon: 'fa-list-ul' },
  ];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
       <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="syncopate text-[9px] font-black tracking-widest text-orange-900">Loading Central Control...</p>
       </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fcfcfc] flex pt-16">
      <aside className={`fixed lg:relative z-40 transition-all duration-500 bg-white border-r border-gray-100 flex flex-col h-[calc(100vh-64px)] ${isSidebarOpen ? 'w-72' : 'w-20'}`}>
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
           {isSidebarOpen && (
             <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded bg-black flex items-center justify-center text-white text-xs"><i className="fas fa-bolt"></i></div>
                <div><h3 className="syncopate text-[9px] font-black text-black tracking-widest uppercase">Admin Hub</h3><p className="text-[8px] text-green-500 font-bold uppercase">All Nodes Online</p></div>
             </div>
           )}
           <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-gray-300 hover:text-black transition-colors"><i className={`fas ${isSidebarOpen ? 'fa-angle-left' : 'fa-bars'}`}></i></button>
        </div>
        <nav className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-1">
          {menuItems.map(item => (
            <button key={item.id} onClick={() => setActivePanel(item.id)} className={`w-full flex items-center rounded-xl p-3.5 transition-all group relative ${activePanel === item.id ? 'bg-orange-600 text-white shadow-xl' : 'text-gray-400 hover:bg-orange-50 hover:text-orange-600'}`}>
              <i className={`fas ${item.icon} text-sm ${isSidebarOpen ? 'mr-4' : 'mx-auto'}`}></i>
              {isSidebarOpen && <span className="text-[9px] font-black uppercase tracking-widest flex-1 text-left">{item.id}</span>}
              {item.badge ? (<span className={`absolute top-2 right-2 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[8px] font-bold ${activePanel === item.id ? 'bg-white text-orange-600' : 'bg-orange-600 text-white shadow-lg'}`}>{item.badge}</span>) : null}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 overflow-x-hidden p-6 lg:p-12">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-gray-100 pb-8">
             <div className="space-y-1">
                <h2 className="syncopate text-2xl font-black text-black tracking-tighter uppercase">{activePanel}</h2>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Platform Integrity & Verification</p>
             </div>
          </div>
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activePanel === 'Overview' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                 {[{ label: 'Users', value: stats.totalUsers, icon: 'fa-users' }, { label: 'Verified Stays', value: stats.verifiedListings, icon: 'fa-circle-check' }, { label: 'Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: 'fa-chart-line' }, { label: 'Escrow', value: `₹${stats.activeEscrow.toLocaleString()}`, icon: 'fa-vault' }].map((kpi, idx) => (
                   <div key={idx} className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between h-40 group hover:shadow-lg transition-all">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600"><i className={`fas ${kpi.icon}`}></i></div>
                      <div><p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">{kpi.label}</p><p className="text-2xl font-black text-gray-900">{kpi.value}</p></div>
                   </div>
                 ))}
              </div>
            )}

            {activePanel === 'Verify Stays' && (
              <div className="space-y-6">
                 <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 border-b border-gray-100">
                        <tr>
                          <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase">PG Property</th>
                          <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase">Owner Details</th>
                          <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase text-center">Location</th>
                          <th className="px-8 py-5 text-right text-[10px] font-black text-gray-400 uppercase">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {properties.filter(p => !p.isVerified).map(p => (
                          <tr key={p.id} className="hover:bg-gray-50/50 transition-all">
                            <td className="px-8 py-6">
                              <div className="flex items-center space-x-4">
                                <img src={p.images[0]} className="w-14 h-14 rounded-xl object-cover shadow-sm" alt="" />
                                <div>
                                  <p className="text-xs font-black uppercase text-gray-900">{p.title}</p>
                                  <p className="text-[9px] font-bold text-orange-600 uppercase tracking-widest">{p.type} - {p.gender}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <p className="text-[10px] font-black text-gray-900 uppercase">UID: {p.ownerId.substring(0, 8)}...</p>
                              <p className="text-[9px] font-bold text-gray-400 uppercase">Manager Node</p>
                            </td>
                            <td className="px-8 py-6 text-center">
                              <p className="text-[10px] font-black text-gray-700 uppercase">{p.area}, {p.city}</p>
                            </td>
                            <td className="px-8 py-6 text-right">
                              <button onClick={() => { setPendingVerifyData({id: p.id, state: true}); setIsVerifyConfirmOpen(true); }} className="bg-orange-600 text-white px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-orange-700 shadow-md active:scale-95 transition-all">Approve Stay</button>
                            </td>
                          </tr>
                        ))}
                        {properties.filter(p => !p.isVerified).length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-20 text-center">
                               <i className="fas fa-check-circle text-4xl text-green-100 mb-4 block"></i>
                               <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No Properties Pending Approval</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                 </div>

                 <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm">
                    <div className="p-8 border-b border-gray-50">
                       <h3 className="syncopate text-[10px] font-black text-gray-900 uppercase tracking-widest">Active Verified Network</h3>
                    </div>
                    <table className="w-full text-left">
                      <tbody className="divide-y divide-gray-50">
                        {properties.filter(p => p.isVerified).map(p => (
                          <tr key={p.id} className="hover:bg-gray-50/50">
                            <td className="px-8 py-4"><p className="text-[10px] font-black text-gray-900 uppercase">{p.title}</p></td>
                            <td className="px-8 py-4"><span className="px-3 py-1 bg-green-50 text-green-600 text-[8px] font-black uppercase tracking-widest rounded-full">Active</span></td>
                            <td className="px-8 py-4 text-right">
                               <button onClick={() => { setPendingVerifyData({id: p.id, state: false}); setIsVerifyConfirmOpen(true); }} className="text-[9px] font-black text-red-500 uppercase tracking-widest hover:underline">Revoke Stay</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                 </div>
              </div>
            )}
            
            {['Bookings', 'User Network', 'Security', 'System Logs'].includes(activePanel) && (
              <div className="py-40 text-center bg-white rounded-[2.5rem] border border-gray-100">
                 <i className={`fas ${menuItems.find(i => i.id === activePanel)?.icon} text-4xl mb-4 opacity-10`}></i>
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Panel Function Locked</p>
                 <p className="text-[9px] mt-2 font-bold uppercase tracking-widest">Awaiting system firmware sync.</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <ConfirmModal isOpen={isBanConfirmOpen} onClose={() => setIsBanConfirmOpen(false)} onConfirm={executeBan} title="Confirm Restriction" message="Restrict this user's access to the platform immediately?" confirmText="Restrict" type="danger" />
      <ConfirmModal isOpen={isVerifyConfirmOpen} onClose={() => setIsVerifyConfirmOpen(false)} onConfirm={executeVerify} title="System Verification" message="Update the verification status for this property stay?" confirmText="Confirm Change" type="info" />
    </div>
  );
};

export default AdminDashboard;
