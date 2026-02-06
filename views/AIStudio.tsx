
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { geminiService } from '../services/geminiService';
import { DUMMY_LISTINGS } from '../constants';

const PROMO_STYLES = [
  { name: 'Upbeat', icon: 'fa-bolt', prompt: 'fast-paced, high energy, bright lighting, dynamic transitions' },
  { name: 'Luxurious', icon: 'fa-crown', prompt: 'slow cinematic pans, golden hour lighting, elegant atmosphere, premium feel' },
  { name: 'Cinematic', icon: 'fa-film', prompt: 'dramatic angles, professional film look, deep shadows, artistic focus' },
  { name: 'Cozy', icon: 'fa-mug-hot', prompt: 'warm lighting, soft focus, intimate close-ups of amenities, welcoming vibe' },
  { name: 'Modern', icon: 'fa-couch', prompt: 'clean lines, contemporary design, sleek furniture, bright high-key lighting, professional architectural photography style' },
  { name: 'Minimalist', icon: 'fa-leaf', prompt: 'sparse decor, vast open spaces, soft natural shadows, peaceful and functional atmosphere, white and neutral tones' },
  { name: 'Vintage', icon: 'fa-camera-retro', prompt: 'nostalgic grainy film aesthetic, sepia or warm muted tones, classic decor, light leaks, 70s retro vibe' }
];

const DESIGN_STYLES = [
  { name: 'Scandinavian', icon: 'fa-tree', prompt: 'Nordic design, light wood, white walls, functional furniture, cozy textiles, bright and airy' },
  { name: 'Industrial', icon: 'fa-industry', prompt: 'Exposed brick, metal accents, concrete floors, raw textures, dark moody lighting, open pipes' },
  { name: 'Bohemian', icon: 'fa-clover', prompt: 'Eclectic mix, patterned rugs, indoor plants, macrame, warm colors, relaxed floor seating' },
  { name: 'Japandi', icon: 'fa-yin-yang', prompt: 'Japanese and Scandi fusion, minimalist but warm, bamboo, clean lines, organic shapes, zen atmosphere' },
  { name: 'Futuristic', icon: 'fa-rocket', prompt: 'Cyberpunk aesthetic, neon lighting, sleek curved surfaces, holographic displays, high-tech PG room' },
  { name: 'Art Deco', icon: 'fa-gem', prompt: 'Geometric patterns, gold accents, rich velvet, bold colors, 1920s luxury hostel vibe' },
  { name: 'Minimalist', icon: 'fa-circle-dot', prompt: 'Clean lines, monochromatic palette, clutter-free, essential furniture, airy and simple design' },
  { name: 'Coastal', icon: 'fa-umbrella-beach', prompt: 'Light blues and whites, natural materials like rattan and jute, airy seaside atmosphere, driftwood accents' },
  { name: 'Rustic', icon: 'fa-mountain', prompt: 'Natural weathered wood, stone elements, warm earthy tones, cozy farmhouse textures, rugged comfort' }
];

const LOADING_MESSAGES = [
  "Connecting to neural cluster...",
  "Synchronizing spatial nodes...",
  "Synthesizing visual protocols...",
  "Optimizing resolution layers...",
  "Finalizing creative output...",
  "Validating architectural integrity...",
  "Polishing pixel luminosity..."
];

const AIStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'video' | 'image' | 'search' | 'promo' | 'design'>('video');
  const [loading, setLoading] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [searchResponse, setSearchResponse] = useState<{text: string, links: any[]} | null>(null);
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  
  // Promo/Design State
  const [selectedListingId, setSelectedListingId] = useState(DUMMY_LISTINGS[0].id);
  const [selectedStyle, setSelectedStyle] = useState(PROMO_STYLES[0].name);
  const [selectedDesignStyle, setSelectedDesignStyle] = useState(DESIGN_STYLES[0].name);

  useEffect(() => {
    // Initial check for API key selection state
    const checkKey = async () => {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasApiKey(selected);
    };
    checkKey();
  }, []);

  useEffect(() => {
    // Cycle through reassuring loading messages during generation
    let interval: any;
    if (loading) {
      interval = setInterval(() => {
        setLoadingMsgIdx(prev => (prev + 1) % LOADING_MESSAGES.length);
      }, 4000);
    } else {
      setLoadingMsgIdx(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const ensureApiKey = async () => {
    if (!(await (window as any).aistudio.hasSelectedApiKey())) {
      await (window as any).aistudio.openSelectKey();
      // Assume success as per race condition guidelines
      setHasApiKey(true);
    }
    return true;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setUploadedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const getBase64FromUrl = async (url: string): Promise<string> => {
    const data = await fetch(url);
    const blob = await data.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => resolve(reader.result as string);
    });
  };

  const runVideoGen = async () => {
    await ensureApiKey();
    setLoading(true);
    setResult(null);
    try {
      const videoUrl = await geminiService.generatePropertyVideo(prompt, '16:9', uploadedImage || undefined);
      setResult(videoUrl);
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes("Requested entity was not found.")) {
        // Reset key state if billing project not found
        setHasApiKey(false);
        await (window as any).aistudio.openSelectKey();
      } else {
        alert('Error generating video. Make sure you have a valid API key.');
      }
    } finally {
      setLoading(false);
    }
  };

  const runPromoGen = async () => {
    await ensureApiKey();
    setLoading(true);
    setResult(null);
    try {
      const listing = DUMMY_LISTINGS.find(l => l.id === selectedListingId);
      const style = PROMO_STYLES.find(s => s.name === selectedStyle);
      if (!listing || !style) return;

      const promoPrompt = `A ${style.prompt} promotional tour of ${listing.title} in ${listing.location}. 
      Features ${listing.amenities.join(', ')}. Showcase the ${listing.type} luxury lifestyle.`;
      
      const startImageBase64 = await getBase64FromUrl(listing.images[0]);
      const videoUrl = await geminiService.generatePropertyVideo(promoPrompt, '16:9', startImageBase64);
      setResult(videoUrl);
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes("Requested entity was not found.")) {
        setHasApiKey(false);
        await (window as any).aistudio.openSelectKey();
      } else {
        alert('Error generating promo video.');
      }
    } finally {
      setLoading(false);
    }
  };

  const runDesignGen = async () => {
    await ensureApiKey();
    setLoading(true);
    setResult(null);
    try {
      const style = DESIGN_STYLES.find(s => s.name === selectedDesignStyle);
      const fullPrompt = `${style?.prompt}. ${prompt || 'A modern studio PG room layout'}. Interior design photography, high quality, highly detailed.`;
      const imageUrl = await geminiService.generateRoomImage(fullPrompt, imageSize);
      setResult(imageUrl);
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes("Requested entity was not found.")) {
        setHasApiKey(false);
        await (window as any).aistudio.openSelectKey();
      } else {
        alert('Error generating design concept.');
      }
    } finally {
      setLoading(false);
    }
  };

  const runImageGen = async () => {
    await ensureApiKey();
    setLoading(true);
    setResult(null);
    try {
      const imageUrl = await geminiService.generateRoomImage(prompt, imageSize);
      setResult(imageUrl);
    } catch (err: any) {
      console.error(err);
      if (err?.message?.includes("Requested entity was not found.")) {
        setHasApiKey(false);
        await (window as any).aistudio.openSelectKey();
      } else {
        alert('Error generating image.');
      }
    } finally {
      setLoading(false);
    }
  };

  const runSearch = async () => {
    setLoading(true);
    setSearchResponse(null);
    try {
      const data = await geminiService.searchStaysWithGrounding(prompt);
      setSearchResponse(data);
    } catch (err) {
      console.error(err);
      alert('Search failed.');
    } finally {
      setLoading(false);
    }
  };

  const runEdit = async () => {
    if (!uploadedImage) return;
    setLoading(true);
    try {
      const editedUrl = await geminiService.editRoomImage(uploadedImage, prompt);
      setResult(editedUrl);
    } catch (err) {
      console.error(err);
      alert('Edit failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 relative overflow-hidden">
      {/* Enhanced Studio Background Animations */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-500/20 to-transparent animate-scan"></div>
        <div className="absolute top-[15%] left-[5%] w-2 h-2 bg-orange-500 rounded-full animate-pulse blur-[1px]"></div>
        <div className="absolute top-[40%] right-[8%] w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse blur-[1px] delay-700"></div>
        <div className="absolute bottom-[25%] left-[12%] w-2 h-2 bg-orange-600 rounded-full animate-pulse blur-[1px] delay-1000"></div>
        <div className="absolute -top-32 -left-32 w-96 h-96 border border-orange-500/5 rounded-full animate-[spin_60s_linear_infinite]">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-8 bg-orange-500/10"></div>
        </div>
        <div className="absolute inset-0 opacity-[0.15]">
           {[...Array(6)].map((_, i) => (
             <div 
               key={i} 
               className="absolute bg-orange-400 rounded-full blur-xl animate-pulse"
               style={{
                 width: `${Math.random() * 200 + 100}px`,
                 height: `${Math.random() * 200 + 100}px`,
                 top: `${Math.random() * 100}%`,
                 left: `${Math.random() * 100}%`,
                 animationDuration: `${Math.random() * 10 + 5}s`,
                 animationDelay: `${i * -2}s`
               }}
             />
           ))}
        </div>
        <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-200/5 to-transparent rotate-12 -translate-y-32"></div>
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <Link to="/" className="inline-flex items-center space-x-2 text-[10px] font-black uppercase tracking-[0.2em] text-orange-600 hover:text-orange-950 transition-colors mb-12">
          <i className="fas fa-arrow-left"></i>
          <span>Back to Home</span>
        </Link>
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-6xl font-black mb-6 text-orange-950 tracking-tighter">
            Creative <span className="text-orange-600">AI</span> Studio
          </h1>
          <p className="text-gray-500 font-medium max-w-2xl mx-auto uppercase text-[10px] tracking-[0.3em] opacity-60">
            Design · Visualize · Optimize · Find
          </p>
        </div>

        <div className="flex justify-center flex-wrap gap-2 mb-10 bg-white/80 backdrop-blur-md p-2 rounded-2xl shadow-lg border border-orange-100 max-w-2xl mx-auto">
          {[
            { id: 'video', icon: 'fa-clapperboard', label: 'Veo Pro' },
            { id: 'promo', icon: 'fa-rectangle-ad', label: 'Promo Gen' },
            { id: 'design', icon: 'fa-couch', label: 'Design Gen' },
            { id: 'image', icon: 'fa-wand-magic-sparkles', label: 'Space Gen' },
            { id: 'search', icon: 'fa-magnifying-glass-location', label: 'Smart Search' }
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => { setActiveTab(tab.id as any); setResult(null); setSearchResponse(null); }}
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-3 rounded-xl font-black text-sm transition-all duration-300 min-w-[100px] ${
                activeTab === tab.id 
                  ? 'bg-orange-600 text-white shadow-md' 
                  : 'bg-transparent text-gray-400 hover:bg-orange-50 hover:text-orange-600'
              }`}
            >
              <i className={`fas ${tab.icon}`}></i>
              <span className="hidden sm:inline uppercase tracking-widest text-[9px]">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* API Key Selection Prompt for Billing-restricted Models */}
        {!hasApiKey && ['video', 'promo', 'design', 'image'].includes(activeTab) && (
          <div className="mb-10 p-10 rounded-[2.5rem] bg-orange-950 text-white text-center space-y-6 shadow-2xl border border-white/10 animate-in zoom-in duration-500">
             <i className="fas fa-key text-4xl text-orange-500"></i>
             <h2 className="syncopate text-lg font-black uppercase tracking-tighter">Paid API Key Required</h2>
             <p className="text-orange-50/60 text-sm max-w-md mx-auto leading-relaxed">
                Generative Video (Veo) and High-Resolution Imaging (Gemini 3) require a linked billing project. Please select your key to initialize.
             </p>
             <button 
              onClick={() => (window as any).aistudio.openSelectKey().then(() => setHasApiKey(true))}
              className="bg-orange-600 px-10 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-orange-500 transition-all shadow-xl"
             >
                Select API Key
             </button>
             <p className="text-[10px] opacity-40 uppercase tracking-widest pt-2">
                Refer to <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline hover:text-white">billing documentation</a>
             </p>
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-12 border border-orange-100">
          {activeTab === 'promo' ? (
            <div className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-[10px] font-black text-orange-400 mb-4 uppercase tracking-widest">Target Residence</label>
                  <div className="space-y-2 max-h-64 overflow-y-auto no-scrollbar p-1">
                    {DUMMY_LISTINGS.map(listing => (
                      <button
                        key={listing.id}
                        onClick={() => setSelectedListingId(listing.id)}
                        className={`w-full flex items-center space-x-4 p-3 rounded-xl transition-all border ${
                          selectedListingId === listing.id 
                          ? 'border-orange-500 bg-orange-50/50 shadow-sm' 
                          : 'border-transparent bg-gray-50 hover:bg-gray-100'
                        }`}
                      >
                        <img src={listing.images[0]} className="w-10 h-10 rounded-lg object-cover" alt="" />
                        <div className="text-left overflow-hidden">
                          <p className="text-xs font-bold truncate text-gray-800">{listing.title}</p>
                          <p className="text-[9px] text-gray-400 uppercase font-black">{listing.location}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-orange-400 mb-4 uppercase tracking-widest">Narrative Style</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PROMO_STYLES.map(style => (
                      <button
                        key={style.name}
                        onClick={() => setSelectedStyle(style.name)}
                        className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all border space-y-2 ${
                          selectedStyle === style.name
                          ? 'border-orange-500 bg-orange-50/50 text-orange-600'
                          : 'border-transparent bg-gray-50 text-gray-400 hover:bg-gray-100'
                        }`}
                      >
                        <i className={`fas ${style.icon} text-lg`}></i>
                        <span className="text-[9px] font-black uppercase tracking-widest">{style.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                onClick={runPromoGen}
                disabled={loading}
                className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg hover:bg-orange-700 transition-all disabled:opacity-50 flex items-center justify-center space-x-3"
              >
                {loading ? (
                  <>
                    <i className="fas fa-circle-notch fa-spin"></i>
                    <span>{LOADING_MESSAGES[loadingMsgIdx]}</span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-video"></i>
                    <span>Generate Promotional Unit</span>
                  </>
                )}
              </button>
            </div>
          ) : activeTab === 'design' ? (
            <div className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                   <label className="block text-[10px] font-black text-orange-400 mb-4 uppercase tracking-widest">Design Parameters</label>
                   <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder='e.g. "Compact workspace, integrated charging nodes, ergonomic chair, warm accent lighting"'
                    className="w-full rounded-2xl border border-orange-50 focus:border-orange-500 focus:ring-4 focus:ring-orange-100/50 p-6 bg-orange-50/20 h-44 text-sm font-medium text-gray-800 transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-orange-400 mb-4 uppercase tracking-widest">Aesthetic Preset</label>
                  <div className="grid grid-cols-2 gap-2 max-h-[176px] overflow-y-auto no-scrollbar p-1">
                    {DESIGN_STYLES.map(style => (
                      <button
                        key={style.name}
                        onClick={() => setSelectedDesignStyle(style.name)}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all border space-y-1 ${
                          selectedDesignStyle === style.name
                          ? 'border-orange-500 bg-orange-50/50 text-orange-600'
                          : 'border-transparent bg-gray-50 text-gray-400 hover:bg-gray-100'
                        }`}
                      >
                        <i className={`fas ${style.icon} text-base`}></i>
                        <span className="text-[8px] font-black uppercase tracking-tight">{style.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                 <div className="flex-1 w-full">
                    <label className="block text-[9px] font-black text-orange-400 uppercase tracking-widest mb-3">Resolution Output</label>
                    <div className="flex space-x-2">
                      {['1K', '2K', '4K'].map(s => (
                        <button 
                          key={s} 
                          onClick={() => setImageSize(s as any)}
                          className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${
                            imageSize === s ? 'bg-orange-600 text-white shadow-md' : 'bg-gray-50 text-gray-400 border border-transparent hover:border-orange-200'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                 </div>
                 <button 
                  onClick={runDesignGen}
                  disabled={loading}
                  className="w-full sm:w-auto sm:min-w-[280px] bg-orange-600 text-white py-5 px-10 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg hover:bg-orange-700 transition-all disabled:opacity-50 flex items-center justify-center space-x-3 self-end"
                >
                  {loading ? (
                    <>
                      <i className="fas fa-circle-notch fa-spin"></i>
                      <span>{LOADING_MESSAGES[loadingMsgIdx]}</span>
                    </>
                  ) : (
                    <>
                      <i className="fas fa-palette"></i>
                      <span>Compute Design</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-10">
              <div>
                <label className="block text-[10px] font-black text-orange-400 mb-4 uppercase tracking-widest">Neural Prompt Input</label>
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={
                    activeTab === 'video' ? 'e.g. "Slow drone shot of a high-tech common area with floor-to-ceiling windows..." ' :
                    activeTab === 'image' ? 'e.g. "Minimalist shared room, white furniture, plenty of sunlight, plants on shelves..." ' :
                    'e.g. "Highly rated student PGs near North Campus with gym access... "'
                  }
                  className="w-full rounded-2xl border border-orange-50 focus:border-orange-500 focus:ring-4 focus:ring-orange-100/50 p-6 bg-orange-50/20 h-44 text-sm font-medium text-gray-800 transition-all resize-none"
                />
              </div>

              {(activeTab === 'video' || activeTab === 'image') && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="border-2 border-dashed border-orange-100 rounded-3xl p-8 text-center cursor-pointer hover:border-orange-400 transition-colors bg-orange-50/10 group relative overflow-hidden">
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer z-10" onChange={handleFileUpload} />
                    {uploadedImage ? (
                      <img src={uploadedImage} className="max-h-44 mx-auto rounded-xl shadow-md border-2 border-white" alt="Upload" />
                    ) : (
                      <div className="flex flex-col items-center py-4">
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow text-orange-400 group-hover:scale-110 transition-transform mb-4">
                          <i className="fas fa-file-image text-xl"></i>
                        </div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Upload Reference Node</p>
                      </div>
                    )}
                  </div>
                  
                  {activeTab === 'image' && (
                    <div className="flex flex-col justify-center space-y-4">
                      <div>
                        <label className="block text-[9px] font-black text-orange-400 uppercase tracking-widest mb-3">Target Size</label>
                        <div className="flex space-x-2">
                          {['1K', '2K', '4K'].map(s => (
                            <button 
                              key={s} 
                              onClick={() => setImageSize(s as any)}
                              className={`flex-1 py-3 rounded-xl text-xs font-black transition-all ${
                                imageSize === s ? 'bg-orange-600 text-white shadow-md' : 'bg-gray-50 text-gray-400 border border-transparent'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button 
                        onClick={runEdit} 
                        disabled={!uploadedImage || loading} 
                        className="w-full bg-white border border-orange-500 text-orange-600 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-orange-50 transition-colors disabled:opacity-30"
                      >
                        Execute AI Refinement
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button 
                onClick={activeTab === 'video' ? runVideoGen : activeTab === 'image' ? runImageGen : runSearch}
                disabled={loading || !prompt}
                className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg hover:bg-orange-700 transition-all disabled:opacity-50 flex items-center justify-center space-x-3"
              >
                {loading ? (
                  <>
                    <i className="fas fa-circle-notch fa-spin"></i>
                    <span>{LOADING_MESSAGES[loadingMsgIdx]}</span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-bolt"></i>
                    <span>Initialize Process</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Result Visualization */}
          {(result || searchResponse) && (
            <div className="mt-16 pt-12 border-t border-orange-50 animate-in fade-in slide-in-from-bottom duration-700">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-4">
                  <h3 className="text-xl font-black text-gray-900 flex items-center uppercase tracking-tighter">
                    <span className="bg-orange-600 text-white w-7 h-7 rounded flex items-center justify-center mr-3 text-xs">
                      <i className="fas fa-microchip"></i>
                    </span>
                    Generated Output
                  </h3>
                  {activeTab === 'search' && searchResponse && (
                    <div className="px-3 py-1 rounded bg-orange-100 text-orange-600 text-[10px] font-black uppercase tracking-widest">
                      {searchResponse.links.length} NODE{searchResponse.links.length !== 1 ? 'S' : ''} DISCOVERED
                    </div>
                  )}
                </div>
                <button className="text-orange-500 font-black text-[9px] uppercase tracking-widest hover:underline" onClick={() => { setResult(null); setSearchResponse(null); }}>
                  Purge Result
                </button>
              </div>
              
              <div className="rounded-2xl overflow-hidden bg-gray-50 border border-orange-100 shadow-inner">
                {(activeTab === 'video' || activeTab === 'promo') && result && (
                  <video src={result} controls className="w-full bg-black aspect-video" />
                )}

                {(activeTab === 'image' || activeTab === 'design') && result && (
                  <img src={result} className="w-full object-cover" alt="Generated Concept" />
                )}

                {activeTab === 'search' && searchResponse && (
                  <div className="p-8 space-y-8">
                    <div className="prose prose-sm prose-orange max-w-none">
                      <p className="text-gray-700 leading-relaxed font-medium whitespace-pre-wrap">
                        {searchResponse.text}
                      </p>
                    </div>
                    {searchResponse.links.length > 0 && (
                      <div className="space-y-4">
                        <div className="h-px bg-orange-100 w-12"></div>
                        <div className="flex flex-wrap gap-2">
                          {searchResponse.links.map((link: any, idx: number) => (
                            <a 
                              key={idx} 
                              href={link.web?.uri || link.maps?.uri} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center space-x-2 px-4 py-2 bg-white border border-orange-100 text-orange-600 rounded-lg text-[9px] font-black hover:border-orange-500 transition-all uppercase tracking-tight"
                            >
                              <i className={`fas ${link.maps ? 'fa-map' : 'fa-link'} opacity-40`}></i>
                              <span className="truncate max-w-[150px]">{link.web?.title || link.maps?.title || 'Resource'}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIStudio;
