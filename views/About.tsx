
import React from 'react';
import { Link } from 'react-router-dom';

const About: React.FC = () => {
  return (
    <div className="min-h-screen pt-32 pb-20 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto">
        <Link to="/" className="inline-flex items-center space-x-2 text-[10px] font-black uppercase tracking-[0.2em] text-orange-600 hover:text-orange-950 transition-colors mb-12">
          <i className="fas fa-arrow-left"></i>
          <span>Back to Home</span>
        </Link>
        <div className="space-y-24">
          {/* Hero Section */}
          <section className="text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="inline-block px-4 py-1.5 rounded bg-orange-600 text-white text-[9px] font-black uppercase tracking-[0.3em] shadow-lg mb-4">
              OUR GENESIS
            </div>
            <h1 className="syncopate text-4xl sm:text-7xl font-black text-orange-950 leading-tight tracking-tighter">
              Architecting the <br />
              <span className="text-orange-600">Future of Living</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed italic">
              "RoomSure isn't just a platform; it's a neural network connecting modern nomads to spaces that feel like home, optimized by intelligence."
            </p>
          </section>

          {/* Vision & Mission Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-10 bg-white rounded-[2.5rem] border border-orange-100 shadow-xl space-y-6 hover:border-orange-500 transition-all duration-500">
              <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 text-2xl">
                <i className="fas fa-eye"></i>
              </div>
              <h3 className="syncopate text-lg font-black text-orange-950 uppercase tracking-tight">The Vision</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                To build a global residency protocol where finding a home is as seamless as streaming data. We envision a world where physical boundaries are minimized through digital transparency and AI-verified trust.
              </p>
            </div>
            <div className="p-10 bg-orange-950 rounded-[2.5rem] text-white shadow-2xl space-y-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-orange-600/20 transition-all"></div>
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-orange-500 text-2xl border border-white/10">
                <i className="fas fa-target-shot"></i>
              </div>
              <h3 className="syncopate text-lg font-black uppercase tracking-tight">The Mission</h3>
              <p className="text-orange-50/70 text-sm leading-relaxed">
                Empowering students and professionals to secure high-quality PG and hostel stays using cutting-edge Gemini AI. From virtual neural tours to secure escrow payments, we ensure your next node is verified and ready.
              </p>
            </div>
          </div>

          {/* Technology Pillars */}
          <section className="space-y-12">
            <div className="text-center">
              <h2 className="syncopate text-xs font-black text-orange-400 tracking-[0.4em] uppercase mb-4">Core Technology</h2>
              <div className="h-px w-24 bg-orange-200 mx-auto"></div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-12">
              {[
                {
                  title: "Neural Tours",
                  icon: "fa-vr-cardboard",
                  desc: "AI-generated immersive scripts and voice narration that bring properties to life before you even visit."
                },
                {
                  title: "Voice Sync",
                  icon: "fa-microphone-lines",
                  desc: "Natural language residency search and voice-guided reservation protocols for hands-free exploration."
                },
                {
                  title: "Escrow Secure",
                  icon: "fa-shield-halved",
                  desc: "Integrated Razorpay tunneling ensuring your token stays safe until move-in verification is completed."
                }
              ].map((tech, idx) => (
                <div key={idx} className="text-center space-y-4">
                  <div className="text-orange-600 text-3xl mb-6">
                    <i className={`fas ${tech.icon}`}></i>
                  </div>
                  <h4 className="syncopate text-sm font-black text-orange-950 uppercase">{tech.title}</h4>
                  <p className="text-gray-500 text-xs leading-relaxed uppercase tracking-widest font-bold opacity-80">{tech.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Commitment Section */}
          <section className="p-12 sm:p-20 bg-orange-50 rounded-[3rem] border border-orange-100 text-center space-y-8">
             <i className="fas fa-handshake text-orange-600 text-4xl"></i>
             <h2 className="syncopate text-2xl sm:text-3xl font-black text-orange-950 uppercase tracking-tighter">Our Commitment to Transparency</h2>
             <p className="text-gray-600 max-w-3xl mx-auto text-sm sm:text-base leading-relaxed font-medium">
               At RoomSure, we solve the trust deficit in the fragmented PG market. Every "Verified Node" undergoes a multi-point inspection protocol, from physical amenity checks to host background verification. We act as the protective layer between your search and your stay.
             </p>
             <div className="pt-6">
               <button 
                  onClick={() => window.history.back()}
                  className="bg-orange-600 text-white px-10 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-orange-700 transition-all shadow-xl"
               >
                  Initialize Search
               </button>
             </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default About;
