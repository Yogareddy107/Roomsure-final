
import { Link } from 'react-router-dom';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Listing } from '../types';
import { geminiService } from '../services/geminiService';

interface Props {
  listing: Listing;
  index?: number;
}

interface MediaItem {
  url: string;
  type: 'image' | 'video' | 'testimonial';
}

const ListingCard: React.FC<Props> = ({ listing, index = 0 }) => {
  const [isNearbyOpen, setIsNearbyOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [nearbyData, setNearbyData] = useState<{ text: string, links: any[] } | null>(null);
  const [currentMediaIdx, setCurrentMediaIdx] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isHeartAnimating, setIsHeartAnimating] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  
  // Visibility Observer for Scroll Transitions
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const totalAvailableBeds = useMemo(() => {
    if (!listing.roomTypes || listing.roomTypes.length === 0) return 0;
    return listing.roomTypes.reduce((acc, room) => acc + (room.availableBeds || 0), 0);
  }, [listing.roomTypes]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const media: MediaItem[] = useMemo(() => {
    const items: MediaItem[] = [];
    (listing.images || []).forEach(img => items.push({ url: img, type: 'image' }));
    (listing.videos || []).forEach(vid => items.push({ url: vid, type: 'video' }));
    (listing.testimonialVideos || []).forEach(vid => items.push({ url: vid, type: 'testimonial' }));
    return items;
  }, [listing]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('roomsure_saved_listings') || '[]');
    setIsSaved(saved.includes(listing.id));
  }, [listing.id]);

  const toggleSave = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const saved = JSON.parse(localStorage.getItem('roomsure_saved_listings') || '[]');
    let newSaved;
    if (saved.includes(listing.id)) {
      newSaved = saved.filter((id: string) => id !== listing.id);
      setIsSaved(false);
    } else {
      newSaved = [...saved, listing.id];
      setIsSaved(true);
      setIsHeartAnimating(true);
      setTimeout(() => setIsHeartAnimating(false), 400);
    }
    localStorage.setItem('roomsure_saved_listings', JSON.stringify(newSaved));
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const shareData = {
      title: listing.title,
      text: `Checkout this ${listing.gender} ${listing.type} in ${listing.location} on RoomSure!`,
      url: `${window.location.origin}/#/listing/${listing.id}`,
    };
    try {
      await navigator.clipboard.writeText(shareData.url);
      setShareFeedback('LINK COPIED');
    } catch (err) { console.error(err); }
    setTimeout(() => setShareFeedback(null), 2000);
  };

  return (
    <>
      <div 
        ref={cardRef}
        className={`group relative block rounded-[2rem] overflow-hidden grounded-card transition-all duration-700 transform ease-out ${
          isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-95'
        }`}
        style={{ transitionDelay: `${(index % 4) * 100}ms` }}
      >
        <Link to={`/listing/${listing.id}`}>
          <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
            <div className="absolute inset-0">
              {media.map((item, idx) => (
                <div key={idx} className={`absolute inset-0 transition-opacity duration-700 ${idx === currentMediaIdx ? 'opacity-100' : 'opacity-0'}`}>
                  {item.type === 'image' ? (
                    <img src={item.url} alt="" className="object-cover w-full h-full" />
                  ) : (
                    <video src={item.url} className="object-cover w-full h-full" autoPlay muted loop playsInline />
                  )}
                </div>
              ))}
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
            
            <div className="absolute top-4 left-4 flex flex-col space-y-2 z-20">
               <div className={`px-2 py-1 rounded-lg text-[8px] font-black text-white uppercase tracking-widest shadow-lg flex items-center ${listing.gender === 'Female' ? 'bg-pink-500' : listing.gender === 'Male' ? 'bg-blue-500' : 'bg-orange-600'}`}>
                  <i className={`fas ${listing.gender === 'Female' ? 'fa-venus' : listing.gender === 'Male' ? 'fa-mars' : 'fa-unisex'} mr-1`}></i>
                  {listing.gender === 'Unisex' ? 'CO-LIVING' : listing.gender.toUpperCase()}
               </div>
               {totalAvailableBeds > 0 && totalAvailableBeds < 10 && (
                 <div className="px-2 py-1 rounded-lg bg-red-600 text-[8px] font-black text-white uppercase tracking-widest shadow-lg animate-pulse">
                    {totalAvailableBeds} BEDS LEFT
                 </div>
               )}
            </div>

            <button onClick={toggleSave} className={`absolute top-4 right-4 w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center transition-all z-20 ${isSaved ? 'text-orange-500' : 'text-white'}`}>
              <i className={`${isSaved ? 'fas' : 'far'} fa-heart text-sm`}></i>
            </button>

            <div className="absolute bottom-5 left-5 right-5 z-20">
              <h3 className="text-xl font-black text-white leading-tight uppercase tracking-tighter mb-1 drop-shadow-lg">{listing.title}</h3>
              <p className="text-[9px] font-bold text-white/80 uppercase tracking-widest flex items-center">
                <i className="fas fa-location-dot mr-1.5 text-orange-500"></i>
                {listing.area}, {listing.city}
              </p>
            </div>
          </div>
        </Link>
        
        <div className="p-5 flex flex-col space-y-4 bg-white border-t border-gray-100">
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <span className="text-xl font-black text-orange-950 tracking-tighter flex items-baseline">
                ₹{listing.price.toLocaleString()}
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest ml-1.5">/ Month</span>
              </span>
              <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-1">Starting Price</span>
            </div>
            <button onClick={handleShare} className="w-9 h-9 rounded-xl border border-gray-100 text-orange-500 flex items-center justify-center hover:bg-orange-50 transition-all">
              <i className="fas fa-share-nodes text-xs"></i>
              {shareFeedback && <span className="absolute bottom-full mb-2 bg-black text-white text-[8px] px-2 py-1 rounded">{shareFeedback}</span>}
            </button>
          </div>
          <Link 
            to={`/listing/${listing.id}`}
            className="w-full bg-orange-600 text-white py-3 rounded-xl font-black text-[10px] text-center uppercase tracking-widest shadow-lg hover:bg-orange-700 transition-all flex items-center justify-center"
          >
            Check Availability
            <i className="fas fa-chevron-right ml-2 text-[8px]"></i>
          </Link>
        </div>
      </div>
    </>
  );
};

export default ListingCard;
