
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { geminiService } from '../services/geminiService';
import { dataService, RAZORPAY_CONFIG } from '../services/dataService';
import { authService } from '../services/authService';
import { Listing, BookingStatus, RoomType, Booking, Profile } from '../types';
import ConfirmModal from '../components/ConfirmModal';

declare var Razorpay: any;

const ListingDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState<Listing | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  
  // UI States
  const [activeTab, setActiveTab] = useState<'details' | 'rules' | 'rooms'>('details');
  const [currentMediaIdx, setCurrentMediaIdx] = useState(0);
  const [isTourActive, setIsTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [tourScript, setTourScript] = useState<string[]>([]);
  const [loadingTour, setLoadingTour] = useState(false);
  
  // Booking Flows
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('');
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  const [showNotificationLog, setShowNotificationLog] = useState(false);
  const [notifLog, setNotifLog] = useState<{title: string, msg: string, type: 'whatsapp' | 'email' | 'app'}[]>([]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    const refresh = async () => {
      const p = await authService.getCurrentProfile();
      setProfile(p);
      const data = await dataService.getListingById(id || '');
      setListing(data);
      if (p) {
        const allBookings = await dataService.getBookings();
        const myBooking = allBookings.find(b => b.listingId === id && b.userId === p.id);
        if (myBooking) setActiveBooking(myBooking);
      }
      setLoading(false);
    };
    refresh();
    const unsubscribe = dataService.subscribe(refresh);
    return () => unsubscribe();
  }, [id]);

  const media = useMemo(() => {
    if (!listing) return [];
    const items: { url: string; type: string }[] = [];
    listing.images.forEach(img => items.push({ url: img, type: 'Photo' }));
    (listing.videos || []).forEach(vid => items.push({ url: vid, type: 'Tour' }));
    return items;
  }, [listing]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center">
       <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mb-4"></div>
       <p className="syncopate text-[10px] font-black uppercase tracking-widest">Loading Property...</p>
    </div>
  );

  if (!listing) return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <p className="syncopate text-xs font-black">Room Not Found</p>
      <button onClick={() => navigate('/')} className="mt-4 underline text-orange-600 font-bold uppercase text-[10px]">Go Back Home</button>
    </div>
  );

  const checkAuth = () => {
    if (!profile) {
      navigate('/auth', { state: { from: { pathname: `/listing/${id}` } } });
      return false;
    }
    return true;
  };

  const startTour = async () => {
    setLoadingTour(true);
    try {
      const script = await geminiService.generateTourScript(JSON.stringify(listing));
      setTourScript(script);
      setIsTourActive(true);
      if (!audioContextRef.current) audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      playStep(0, script);
    } catch (err) { console.error(err); }
    finally { setLoadingTour(false); }
  };

  const playStep = async (idx: number, script: string[]) => {
    if (idx >= script.length) { setIsTourActive(false); return; }
    setTourStep(idx);
    try {
      const base64 = await geminiService.textToSpeech(script[idx]);
      const data = new Uint8Array(atob(base64).split("").map(c => c.charCodeAt(0)));
      const dataInt16 = new Int16Array(data.buffer);
      const buffer = audioContextRef.current!.createBuffer(1, dataInt16.length, 24000);
      buffer.copyToChannel(new Float32Array(dataInt16).map(v => v / 32768.0), 0);
      const source = audioContextRef.current!.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current!.destination);
      source.onended = () => isTourActive && playStep(idx + 1, script);
      sourceRef.current = source;
      source.start();
    } catch (e) { setIsTourActive(false); }
  };

  const addLog = (title: string, msg: string, type: 'whatsapp' | 'email' | 'app') => {
    setNotifLog(prev => [{ title, msg, type }, ...prev].slice(0, 5));
    setShowNotificationLog(true);
  };

  const handleScheduleVisit = async () => {
    if (!checkAuth()) return;
    if (!visitDate || !visitTime) return;
    const bk = await dataService.createBooking({
      listingId: listing.id,
      roomId: listing.roomTypes?.[0].id || 'any',
      amount: 0,
      status: 'VISIT_REQUESTED',
      visitDate,
      visitTime
    });
    setActiveBooking(bk);
    setIsVisitModalOpen(false);
    addLog("WhatsApp Sent", `Manager notified for your visit on ${visitDate}.`, 'whatsapp');
    addLog("Booking Update", "Visit requested successfully!", 'app');
  };

  const handleReserve = async (roomOverride?: RoomType) => {
    if (!checkAuth()) return;
    const roomToBook = roomOverride || selectedRoom || listing.roomTypes?.[0];
    if (!roomToBook) {
      alert("Please select a room type first from the 'Rooms' tab.");
      return;
    }
    
    setIsProcessingPayment(true);
    const options = {
      key: RAZORPAY_CONFIG.key_id,
      amount: roomToBook.tokenAmount * 100,
      currency: "INR",
      name: "RoomSure Booking",
      description: `Advance for ${listing.title} - ${roomToBook.name}`,
      image: listing.images[0],
      handler: async function(response: any) {
        try {
          const bk = await dataService.createBooking({
            listingId: listing.id,
            roomId: roomToBook.id,
            amount: roomToBook.tokenAmount,
            status: 'TOKEN_PAID'
          });
          setActiveBooking(bk);
          setIsReserveModalOpen(false);
          setIsProcessingPayment(false);
          addLog("Payment Success", `Advance Received. Ref: ${response.razorpay_payment_id}`, 'app');
        } catch (e) {
          alert("Payment successful but system update failed. Please contact support.");
          setIsProcessingPayment(false);
        }
      },
      prefill: { name: profile?.full_name || "", email: profile?.email || "" },
      theme: { color: "#f97316" },
      modal: { ondismiss: () => setIsProcessingPayment(false) }
    };
    const rzp = new Razorpay(options);
    rzp.open();
  };

  const confirmMoveIn = async () => {
    if (activeBooking) {
      await dataService.updateBookingStatus(activeBooking.id, 'MOVE_IN_CONFIRMED');
      setActiveBooking({...activeBooking, status: 'MOVE_IN_CONFIRMED'});
      addLog("Welcome!", "You have successfully moved in.", 'app');
    }
  };

  const handleCancel = async () => {
    if (activeBooking) {
      await dataService.updateBookingStatus(activeBooking.id, 'CANCELLED');
      setActiveBooking({...activeBooking, status: 'CANCELLED'});
      addLog("Cancelled", "Your booking request has been cancelled.", 'email');
    }
  };

  const bookingStatus = activeBooking?.status || 'IDLE';

  return (
    <div className="w-full bg-white min-h-screen">
      <div className="pt-28 pb-10 px-4 sm:px-8 max-w-7xl mx-auto">
        <Link to="/" className="inline-flex items-center space-x-2 text-[10px] font-black uppercase tracking-[0.2em] text-orange-600 hover:text-orange-950 transition-colors mb-6">
          <i className="fas fa-arrow-left"></i>
          <span>Back to Search</span>
        </Link>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <div className="flex space-x-2">
              <span className="bg-green-500 text-white text-[9px] font-black px-2 py-1 rounded uppercase flex items-center shadow-sm">
                <i className="fas fa-check-circle mr-1.5"></i> Verified Property
              </span>
              <span className="bg-orange-100 text-orange-600 text-[9px] font-black px-2 py-1 rounded uppercase">{listing.gender} {listing.type}</span>
            </div>
            <h1 className="syncopate text-4xl sm:text-6xl font-black text-orange-950 leading-tight tracking-tighter">{listing.title}</h1>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center">
              <i className="fas fa-location-dot mr-2 text-orange-600"></i> {listing.location}
            </p>
          </div>
          <div className="flex gap-4">
            <button onClick={() => { if(checkAuth()) setIsVisitModalOpen(true); }} className="flex-1 bg-white border-2 border-orange-600 p-6 rounded-2xl flex flex-col items-center hover:bg-orange-50 transition-all group">
              <i className="fas fa-calendar-check text-orange-600 mb-2 group-hover:scale-110 transition-transform"></i>
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-950">Schedule Visit</span>
              <p className="text-[8px] text-gray-400 mt-1 uppercase">Meet the Warden</p>
            </button>
            <button 
              onClick={() => { if (!checkAuth()) return; if (bookingStatus === 'IDLE' || bookingStatus === 'VISIT_REQUESTED') setIsReserveModalOpen(true); }}
              className={`flex-1 p-6 rounded-2xl flex flex-col items-center transition-all group ${
                bookingStatus === 'TOKEN_PAID' || bookingStatus === 'MOVE_IN_CONFIRMED' || bookingStatus === 'COMPLETED'
                ? 'bg-green-600 text-white' : 'bg-orange-600 text-white hover:bg-orange-700 shadow-xl'
              }`}
            >
              <i className={`fas ${bookingStatus === 'IDLE' || bookingStatus === 'VISIT_REQUESTED' ? 'fa-bolt' : 'fa-check-circle'} mb-2 group-hover:scale-110 transition-transform`}></i>
              <span className="text-[10px] font-black uppercase tracking-widest">
                {bookingStatus === 'IDLE' || bookingStatus === 'VISIT_REQUESTED' ? 'Book Room' : bookingStatus.replace('_', ' ')}
              </span>
              <p className="text-[8px] opacity-60 mt-1 uppercase">Pay Advance</p>
            </button>
          </div>
        </div>
      </div>

      <div className="w-full h-[50vh] sm:h-[65vh] relative bg-black">
        <div ref={scrollContainerRef} onScroll={(e) => setCurrentMediaIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.offsetWidth))} className="absolute inset-0 flex overflow-x-auto snap-x snap-mandatory no-scrollbar">
          {media.map((item, i) => (
            <div key={i} className="min-w-full h-full snap-start relative">
              {item.type === 'Photo' ? (<img src={item.url} className="w-full h-full object-cover opacity-80" alt="" />) : (<video src={item.url} className="w-full h-full object-cover" autoPlay muted loop playsInline />)}
              <div className="absolute bottom-8 left-8"><span className="bg-orange-600/80 backdrop-blur-md text-white text-[9px] font-black px-4 py-2 uppercase tracking-[0.2em] rounded-sm">{item.type}</span></div>
            </div>
          ))}
        </div>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
           {media.map((_, i) => (<div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === currentMediaIdx ? 'w-8 bg-orange-600' : 'w-2 bg-white/30'}`} />))}
        </div>
        <button onClick={startTour} className="absolute bottom-10 right-10 bg-white text-orange-950 px-8 py-4 rounded-xl font-black text-[10px] uppercase shadow-2xl hover:bg-orange-600 hover:text-white transition-all transform hover:scale-105 active:scale-95">
          {loadingTour ? 'Loading Tour...' : 'Play AI Audio Tour'}
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <div className="flex space-x-10 border-b border-orange-50">
            {['details', 'rules', 'rooms'].map(t => (
              <button key={t} onClick={() => setActiveTab(t as any)} className={`pb-4 text-[10px] font-black uppercase tracking-widest relative transition-all ${activeTab === t ? 'text-orange-600' : 'text-gray-400 hover:text-orange-950'}`}>
                {t === 'details' ? 'About this PG' : t === 'rules' ? 'House Rules' : 'Available Rooms'}
                {activeTab === t && <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-600 rounded-full animate-in fade-in"></div>}
              </button>
            ))}
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            {activeTab === 'details' && (
              <div className="space-y-12">
                <p className="text-gray-600 leading-relaxed font-medium text-lg italic">"{listing.description}"</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {listing.amenities.map(a => (
                    <div key={a} className="p-5 rounded-2xl bg-orange-50/50 border border-orange-100 flex items-center space-x-3 group hover:border-orange-500 transition-all">
                       <i className="fas fa-check-circle text-orange-600 text-[10px]"></i>
                       <span className="text-[10px] font-black text-orange-900 uppercase tracking-tight">{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'rules' && (
              <div className="space-y-4">
                {listing.houseRules && listing.houseRules.length > 0 ? listing.houseRules.map((r, i) => (
                  <div key={i} className="p-6 bg-gray-50 border border-transparent hover:border-orange-200 rounded-2xl flex items-center space-x-6 transition-all">
                     <span className="text-xs font-black text-orange-300">#{i+1}</span>
                     <p className="text-sm font-bold text-gray-700 uppercase tracking-wide">{r}</p>
                  </div>
                )) : (
                  <p className="text-sm text-gray-400 font-bold uppercase tracking-widest text-center py-10">Standard PG rules apply (Timings, Cleanliness, Visitor Policy).</p>
                )}
              </div>
            )}
            {activeTab === 'rooms' && (
              <div className="grid gap-6">
                 {listing.roomTypes?.map(r => (
                   <div key={r.id} className="p-8 bg-white border border-orange-100 rounded-[2rem] flex flex-col sm:flex-row justify-between items-center hover:shadow-2xl transition-all group">
                      <div className="space-y-2">
                        <h4 className="text-2xl font-black uppercase tracking-tighter text-orange-950">{r.name}</h4>
                        <div className="flex items-center space-x-3">
                           <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase ${r.availableBeds > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                             {r.availableBeds > 0 ? `${r.availableBeds} Vacant Beds` : 'Fully Occupied'}
                           </span>
                           <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Capacity: {r.totalBeds}</span>
                        </div>
                      </div>
                      <div className="mt-6 sm:mt-0 text-right">
                         <p className="text-3xl font-black text-orange-600">₹{r.price.toLocaleString()}</p>
                         <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-4">Per Month</p>
                         <button disabled={r.availableBeds === 0 || bookingStatus !== 'IDLE'} onClick={() => { if(checkAuth()) { setSelectedRoom(r); setIsReserveModalOpen(true); } }} className="bg-orange-950 text-white px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-black transition-all disabled:opacity-20">
                           {r.availableBeds > 0 ? 'Book Room' : 'Join Waitlist'}
                         </button>
                      </div>
                   </div>
                 ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-32 space-y-8">
            <div className="p-10 bg-orange-950 rounded-[2.5rem] text-white space-y-8 shadow-2xl relative overflow-hidden border border-white/5">
               <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600/10 rounded-full blur-3xl -mr-16 -mt-16 animate-pulse"></div>
               {bookingStatus === 'IDLE' || bookingStatus === 'VISIT_REQUESTED' ? (
                 <div className="relative z-10 space-y-8">
                   <div className="space-y-1">
                     <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Monthly Rent</p>
                     <h2 className="text-5xl font-black tracking-tighter">₹{listing.price.toLocaleString()}</h2>
                     <div className="flex items-center text-[9px] opacity-40 uppercase tracking-[0.2em] mt-2"><i className="fas fa-check mr-2"></i> No Brokerage Charged</div>
                   </div>
                   <div className="space-y-3">
                     <button onClick={() => { if(checkAuth()) setIsReserveModalOpen(true); }} className="w-full bg-orange-600 py-5 rounded-2xl font-black text-xs uppercase shadow-xl hover:bg-orange-500 transition-all transform hover:-translate-y-1 active:scale-95">Pay Advance</button>
                     <p className="text-center text-[8px] font-bold opacity-30 uppercase tracking-[0.2em]">Block your bed instantly</p>
                   </div>
                 </div>
               ) : (
                 <div className="relative z-10 space-y-8">
                    <div>
                       <p className="text-[9px] font-black uppercase opacity-40 mb-1">Booking Status</p>
                       <span className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest ${bookingStatus === 'TOKEN_PAID' ? 'bg-orange-600' : 'bg-green-500'}`}>{bookingStatus.replace('_', ' ')}</span>
                    </div>
                    {bookingStatus === 'TOKEN_PAID' && (
                      <div className="space-y-4">
                        <p className="text-[10px] opacity-60 leading-relaxed italic text-center">Your advance payment is received. Reach out to the warden for move-in formalities.</p>
                        <button onClick={confirmMoveIn} className="w-full bg-white text-orange-950 py-5 rounded-2xl font-black text-xs uppercase shadow-xl hover:bg-orange-50 transition-all">I have Moved In</button>
                        <button onClick={() => setIsCancelConfirmOpen(true)} className="w-full text-white/40 hover:text-white text-[9px] font-black uppercase py-2 tracking-widest">Cancel Booking</button>
                      </div>
                    )}
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal isOpen={isCancelConfirmOpen} onClose={() => setIsCancelConfirmOpen(false)} onConfirm={handleCancel} title="Confirm Cancellation" message="Refunds are subject to house policy. Are you sure?" confirmText="Cancel Booking" type="danger" />
      
      {isReserveModalOpen && (
        <div className="fixed inset-0 z-[400] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl border border-orange-100 animate-in zoom-in duration-300">
            {isProcessingPayment ? (
              <div className="p-12 text-center space-y-8">
                 <div className="w-24 h-24 mx-auto relative"><div className="absolute inset-0 border-4 border-orange-100 rounded-full"></div><div className="absolute inset-0 border-4 border-orange-600 rounded-full border-t-transparent animate-spin"></div><div className="absolute inset-0 flex items-center justify-center"><i className="fas fa-wallet text-orange-600 text-3xl animate-pulse"></i></div></div>
                 <div className="space-y-2"><h3 className="syncopate text-sm font-black text-orange-950 tracking-widest uppercase">Securing Payment...</h3><p className="text-[9px] text-gray-400 font-black uppercase tracking-[0.3em] animate-pulse">Do not close this window</p></div>
              </div>
            ) : (
              <div className="p-8 sm:p-12 space-y-8">
                 <div className="flex justify-between items-center"><h2 className="syncopate text-lg font-black text-orange-950 tracking-tighter uppercase">Confirm Booking</h2><button onClick={() => setIsReserveModalOpen(false)} className="text-gray-400 hover:text-orange-600"><i className="fas fa-times"></i></button></div>
                 <div className="space-y-6">
                    <div className="p-8 rounded-[2rem] bg-orange-50 space-y-4">
                       <div className="flex justify-between text-[10px] font-black uppercase tracking-widest opacity-60"><span>Selected Option</span><span className="text-orange-950 font-bold">{selectedRoom?.name || listing.roomTypes?.[0]?.name || 'Standard'}</span></div>
                       <div className="h-px bg-orange-200 w-full"></div>
                       <div className="flex justify-between items-center"><span className="text-[10px] font-black text-orange-950 uppercase tracking-widest">Booking Advance</span><span className="text-2xl font-black text-orange-600">₹{(selectedRoom?.tokenAmount || 2000).toLocaleString()}</span></div>
                       <p className="text-[8px] text-gray-400 uppercase text-center font-bold tracking-widest">Will be adjusted in 1st month rent</p>
                    </div>
                    <button onClick={() => handleReserve()} className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center hover:bg-orange-700 transition-all">
                       <i className="fas fa-shield-check mr-3"></i> Pay Safe via Razorpay
                    </button>
                 </div>
              </div>
            )}
          </div>
        </div>
      )}

      {isVisitModalOpen && (
        <div className="fixed inset-0 z-[400] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden p-8 sm:p-12 shadow-2xl border border-orange-100 animate-in zoom-in duration-300">
            <div className="text-center space-y-8">
               <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto text-orange-600 text-3xl shadow-inner"><i className="fas fa-calendar-alt"></i></div>
               <h2 className="syncopate text-lg font-black text-orange-950 uppercase">Schedule Visit</h2>
               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Select a convenient time for your visit</p>
               <div className="space-y-4">
                  <input type="date" value={visitDate} min={new Date().toISOString().split('T')[0]} onChange={e => setVisitDate(e.target.value)} className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-orange-100 font-bold text-sm text-orange-950 outline-none" />
                  <input type="time" value={visitTime} onChange={e => setVisitTime(e.target.value)} className="w-full p-4 rounded-2xl bg-gray-50 border-2 border-transparent focus:border-orange-100 font-bold text-sm text-orange-950 outline-none" />
               </div>
               <button onClick={handleScheduleVisit} disabled={!visitDate || !visitTime} className="w-full bg-orange-600 text-white py-4 rounded-2xl font-black text-xs uppercase shadow-xl disabled:opacity-20 transition-all">Request Visit</button>
               <button onClick={() => setIsVisitModalOpen(false)} className="w-full text-gray-400 text-[10px] font-black uppercase py-2 hover:text-orange-950">Go Back</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListingDetail;
