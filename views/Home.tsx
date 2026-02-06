
import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import ListingCard from '../components/ListingCard';
import { LiveSession } from '../services/liveService';
import { dataService } from '../services/dataService';
import { geminiService } from '../services/geminiService';
import { Listing } from '../types';

const HERO_SLIDES = [
  {
    title: "Find Your Perfect PG or Hostel",
    subtitle: "Virtual tours, verified rooms, and direct bookings for students and professionals.",
    image: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80&w=1600",
    cta: "Start Searching",
    label: "NEW STAYS"
  },
  {
    title: "Modern Rooms for Easy Living",
    subtitle: "Book your stay instantly with fixed prices and zero deposit options in top cities.",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1600",
    cta: "View Rooms",
    label: "VERIFIED STAYS"
  }
];

const CITY_METADATA: Record<string, { img: string }> = {
  'Bangalore': { img: 'https://images.unsplash.com/photo-1596422846543-75c6fc18a5cf?auto=format&fit=crop&q=80&w=400' },
  'Mumbai': { img: 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&q=80&w=400' },
  'Delhi': { img: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&q=80&w=400' },
  'Hyderabad': { img: 'https://images.unsplash.com/photo-1529074963764-98f45c47344b?auto=format&fit=crop&q=80&w=400' },
  'Pune': { img: 'https://images.unsplash.com/photo-1562773131-fb7a7946b6c7?auto=format&fit=crop&q=80&w=400' },
  'Chennai': { img: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&q=80&w=400' }
};

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [type, setType] = useState('Any');
  const [gender, setGender] = useState('Any');
  const [sharing, setSharing] = useState('Any');
  const [maxPrice, setMaxPrice] = useState(30000);
  const [isSmartSearchLoading, setIsSmartSearchLoading] = useState(false);

  // Voice Search States
  const [isListening, setIsListening] = useState(false);
  const voiceSessionRef = useRef<LiveSession | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await dataService.getListings();
        setListings(data);
      } catch (error) {
        console.error('Error fetching listings:', error);
        setListings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    try {
      const unsubscribe = dataService.subscribe(fetchData);
      return () => unsubscribe();
    } catch (error) {
      console.error('Error subscribing to data updates:', error);
      return () => {};
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStatsVisible(true);
      },
      { threshold: 0.1 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  // Dynamic Popular Cities Logic
  const dynamicCities = useMemo(() => {
    const cityCounts: Record<string, number> = {};
    Object.keys(CITY_METADATA).forEach(city => { cityCounts[city] = 0; });

    // Only count verified listings for the city count
    listings.filter(l => l.isVerified).forEach(l => {
      const city = l.city || 'Unknown';
      if (cityCounts[city] !== undefined) {
        cityCounts[city] = (cityCounts[city] || 0) + 1;
      }
    });

    return Object.entries(cityCounts)
      .map(([name, count]) => ({
        name,
        count: `${count} Room${count !== 1 ? 's' : ''}`,
        img: CITY_METADATA[name]?.img || 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&q=80&w=400',
        rawCount: count
      }))
      .sort((a, b) => b.rawCount - a.rawCount || a.name.localeCompare(b.name));
  }, [listings]);

  const impactStats = useMemo(() => [
    { label: 'Verified Stays', value: listings.filter(l => l.isVerified).length, icon: 'fa-building-circle-check', delay: '0' },
    { label: 'Happy Tenants', value: '15,000+', icon: 'fa-users', delay: '150' },
    { label: 'Cities Covered', value: new Set(listings.filter(l => l.isVerified).map(l => l.city)).size, icon: 'fa-map-location-dot', delay: '300' },
    { label: 'User Rating', value: '4.9/5', icon: 'fa-star', delay: '450' },
  ], [listings]);

  const handleSmartSearch = async () => {
    if (!searchQuery.trim() || searchQuery.length < 5) return;
    setIsSmartSearchLoading(true);
    try {
      const filters = await geminiService.parseSmartSearch(searchQuery);
      if (filters) {
        if (filters.city !== 'Any') setSearchQuery(filters.city);
        if (filters.type !== 'Any') setType(filters.type);
        if (filters.gender !== 'Any') setGender(filters.gender);
        if (filters.maxPrice !== 0) setMaxPrice(filters.maxPrice);
        if (filters.sharing !== 'Any') setSharing(filters.sharing);
      }
    } catch (err) { console.error(err); }
    finally { setIsSmartSearchLoading(false); }
  };

  const toggleVoiceSearch = async () => {
    if (isListening) {
      voiceSessionRef.current?.stop();
      voiceSessionRef.current = null;
      setIsListening(false);
      return;
    }
    const session = new LiveSession();
    voiceSessionRef.current = session;
    setIsListening(true);
    try {
      await session.start({
        onInput: (text) => {
          if (text) {
             setSearchQuery(text);
             if (text.length > 10) handleSmartSearch();
          }
        },
        onOutput: () => {},
        onError: () => setIsListening(false)
      });
      setTimeout(() => { if (voiceSessionRef.current === session) { session.stop(); setIsListening(false); } }, 10000);
    } catch (err) { setIsListening(false); }
  };

  const filteredListings = useMemo(() => {
    return listings.filter(l => {
      // MANDATORY CHECK: Admin must have verified the property
      if (l.isVerified !== true) return false;
      
      const query = searchQuery.toLowerCase();
      const matchSearch = l.location.toLowerCase().includes(query) || 
                          l.city.toLowerCase().includes(query) || 
                          l.area.toLowerCase().includes(query) ||
                          l.title.toLowerCase().includes(query);
      const matchType = type === 'Any' || l.type === type;
      const matchGender = gender === 'Any' || l.gender === gender || l.gender === 'Unisex';
      const matchSharing = sharing === 'Any' || l.sharing === sharing;
      const matchPrice = l.price <= maxPrice;
      const matchVisibility = l.isActive !== false;
      return matchSearch && matchType && matchGender && matchSharing && matchPrice && matchVisibility;
    });
  }, [listings, searchQuery, type, gender, sharing, maxPrice]);

  const tickerContent = (
    <div className="flex items-center space-x-12 px-6">
      <span className="text-sm font-bold uppercase tracking-widest text-white flex items-center shrink-0">
        <i className="fas fa-check-circle mr-3 text-orange-500"></i>
        100% VERIFIED PROPERTIES
      </span>
      <span className="text-sm font-bold uppercase tracking-widest text-white flex items-center shrink-0">
        <i className="fas fa-bolt mr-3 text-orange-500"></i>
        INSTANT BOOKING PROCESS
      </span>
      <span className="text-sm font-bold uppercase tracking-widest text-white flex items-center shrink-0">
        <i className="fas fa-wallet mr-3 text-orange-500"></i>
        LOWEST SECURITY DEPOSIT
      </span>
    </div>
  );

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-screen w-full overflow-hidden bg-gray-900">
        {HERO_SLIDES.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
            }`}
          >
            <div className="absolute inset-0 bg-black/40 z-10" />
            <img src={slide.image} className="absolute inset-0 w-full h-full object-cover" alt="" />
            <div className="relative z-20 h-full flex flex-col justify-center px-6 sm:px-12 lg:px-24 max-w-7xl mx-auto">
              <span className="inline-block px-4 py-1.5 rounded-full bg-orange-600 text-white text-[10px] font-bold uppercase tracking-widest mb-6 self-start">{slide.label}</span>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight tracking-tight mb-6 max-w-3xl">{slide.title}</h1>
              <p className="text-base sm:text-xl text-white/90 font-medium max-w-2xl mb-10 leading-relaxed">{slide.subtitle}</p>
              <div className="flex">
                <button onClick={() => document.getElementById('listings-anchor')?.scrollIntoView({ behavior: 'smooth' })} className="bg-white text-orange-600 px-10 py-4 rounded-full font-bold text-sm uppercase shadow-xl hover:bg-orange-600 hover:text-white transition-all transform active:scale-95">{slide.cta}</button>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="bg-white py-12 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap justify-between items-center gap-8">
            {impactStats.map((stat, idx) => (
              <div key={idx} className={`flex items-center space-x-4 transition-all duration-1000 transform ${statsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`} style={{ transitionDelay: `${stat.delay}ms` }}>
                <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 text-xl shadow-sm"><i className={`fas ${stat.icon}`}></i></div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 leading-none mb-1">{stat.value}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div id="inventory-section" className="max-w-7xl mx-auto px-6 py-20 space-y-24">
        {/* Dynamic City Clusters */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
             <h3 className="text-xl font-bold text-gray-900">Popular Cities</h3>
             <Link to="/" className="text-xs font-bold text-orange-600 hover:underline">See All</Link>
          </div>
          <div className="flex flex-nowrap space-x-6 overflow-x-auto no-scrollbar -mx-6 px-6 snap-x">
            {dynamicCities.map(city => (
              <button key={city.name} onClick={() => setSearchQuery(city.name)} className="flex-shrink-0 w-64 group snap-center">
                <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-lg border border-gray-100 transition-all group-hover:shadow-2xl">
                  <img src={city.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={city.name} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-6 left-6 text-left">
                    <p className="text-white font-bold text-xl mb-1">{city.name}</p>
                    <p className="text-xs font-bold text-orange-400 uppercase tracking-widest">{city.count}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Ticker */}
        <div className="w-full overflow-hidden py-8 bg-gray-900 shadow-xl rounded-[2rem]">
          <div className="animate-marquee whitespace-nowrap flex items-center">
            {tickerContent}{tickerContent}
          </div>
        </div>

        {/* Search & Filter */}
        <div id="listings-anchor" className="space-y-12">
          <div className="space-y-4">
              <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Available Rooms</h2>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-widest">Found {filteredListings.length} verified stays for you</p>
          </div>
          <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 p-2 flex flex-col lg:flex-row items-center gap-2">
              <div className="flex-1 flex items-center px-6 py-4 border-b lg:border-b-0 lg:border-r border-gray-100 w-full">
                 <i className={`fas ${isSmartSearchLoading ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'} text-orange-600 mr-4`}></i>
                 <div className="flex-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">AI Smart Search</p>
                    <div className="flex items-center">
                      <input type="text" placeholder={isListening ? "Listening..." : "e.g. Boys PG in Koramangala under 15k..."} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onBlur={handleSmartSearch} className="bg-transparent border-none outline-none text-sm font-bold text-gray-900 w-full" />
                      <button onClick={toggleVoiceSearch} className={`ml-2 w-8 h-8 rounded-full flex items-center justify-center transition-all ${isListening ? 'bg-orange-600 text-white animate-pulse' : 'text-gray-400 hover:text-orange-600'}`}><i className={`fas ${isListening ? 'fa-microphone' : 'fa-microphone-lines'}`}></i></button>
                    </div>
                 </div>
              </div>
              <div className="px-6 py-4 border-b lg:border-b-0 lg:border-r border-gray-100 w-full lg:w-48">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Stay Type</p>
                 <select value={type} onChange={(e) => setType(e.target.value)} className="bg-transparent border-none outline-none text-sm font-bold text-gray-900 w-full cursor-pointer appearance-none">
                   <option value="Any">All Stays</option><option value="PG">PG Rooms</option><option value="Hostel">Hostel</option><option value="Co-living">Shared Living</option>
                 </select>
              </div>
              <div className="px-6 py-4 border-b lg:border-b-0 lg:border-r border-gray-100 w-full lg:w-44">
                 <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Gender</p>
                 <select value={gender} onChange={(e) => setGender(e.target.value)} className="bg-transparent border-none outline-none text-sm font-bold text-gray-900 w-full cursor-pointer appearance-none">
                   <option value="Any">Any</option><option value="Male">Male</option><option value="Female">Female</option><option value="Unisex">Unisex</option>
                 </select>
              </div>
              <div className="px-6 py-4 w-full lg:w-64">
                 <div className="flex justify-between items-center mb-1"><p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Max Monthly Rent</p><span className="text-xs font-bold text-orange-600">₹{maxPrice.toLocaleString()}</span></div>
                 <input type="range" min="1000" max="50000" step="500" value={maxPrice} onChange={(e) => setMaxPrice(parseInt(e.target.value))} className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-orange-600" />
              </div>
              <div className="p-2 w-full lg:w-auto">
                 <button onClick={() => { setSearchQuery(''); setType('Any'); setGender('Any'); setMaxPrice(30000); }} className="w-full lg:w-12 lg:h-12 bg-gray-900 text-white rounded-full flex items-center justify-center hover:bg-orange-600 transition-all shadow-lg" title="Clear Filters"><i className="fas fa-undo text-xs"></i></button>
              </div>
          </div>
          {loading ? (
            <div className="py-40 flex flex-col items-center justify-center space-y-4"><div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div><p className="text-xs font-bold text-gray-400 uppercase tracking-widest animate-pulse">Loading Rooms...</p></div>
          ) : filteredListings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">{filteredListings.map((listing, idx) => (<ListingCard key={listing.id} listing={listing} index={idx} />))}</div>
          ) : (
            <div className="py-20 text-center space-y-4 bg-gray-50 rounded-[2rem] border border-gray-100"><i className="fas fa-search text-3xl text-gray-200"></i><h3 className="text-lg font-bold text-gray-900">No rooms found</h3><p className="text-sm text-gray-500">Try searching for another area or budget.</p></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
