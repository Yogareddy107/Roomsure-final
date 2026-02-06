
import React, { useState } from 'react';
import { LiveSession } from '../services/liveService';

const LiveVoiceButton: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [session, setSession] = useState<LiveSession | null>(null);
  const [transcription, setTranscription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const toggleSession = async () => {
    setError(null);
    if (isActive) {
      session?.stop();
      setIsActive(false);
      setSession(null);
      setTranscription('');
    } else {
      const newSession = new LiveSession();
      setSession(newSession);
      setIsActive(true);
      try {
        await newSession.start({
          onOutput: (text) => setTranscription(text),
          onInput: (text) => setTranscription(text),
          onError: (e) => {
            console.error(e);
            setIsActive(false);
            if (e?.name === 'NotAllowedError' || e?.message?.includes('Permission denied')) {
              setError('MIC_DENIED');
            } else {
              setError('SYNC_FAILED');
            }
          }
        });
      } catch (err: any) {
        console.error(err);
        setIsActive(false);
        if (err?.name === 'NotAllowedError' || err?.message?.includes('Permission denied')) {
          setError('MIC_DENIED');
        } else {
          setError('INIT_FAILED');
        }
      }
    }
  };

  return (
    <div className="relative flex flex-col items-end space-y-3">
      {isActive && (
        <div className="bg-white px-5 py-3 rounded-xl shadow-2xl border border-orange-100 max-w-xs animate-in slide-in-from-right duration-300">
          <p className="text-[10px] text-orange-600 font-extrabold mb-1 tracking-widest uppercase flex items-center">
            <span className="w-2 h-2 bg-orange-600 rounded-full mr-2 animate-pulse"></span>
            Gemini Live
          </p>
          <p className="text-xs text-gray-800 font-medium italic truncate">{transcription || 'Speak now...'}</p>
        </div>
      )}
      
      {error && (
        <div className="bg-red-50 px-4 py-2 rounded-lg border border-red-100 shadow-lg text-red-600 text-[9px] font-black uppercase tracking-widest animate-in fade-in duration-300">
          {error === 'MIC_DENIED' ? 'Permission Denied: Check Settings' : 'Connectivity Error'}
          <button onClick={() => setError(null)} className="ml-3 opacity-40 hover:opacity-100"><i className="fas fa-times"></i></button>
        </div>
      )}

      <button 
        onClick={toggleSession}
        className={`w-14 h-14 rounded-lg flex items-center justify-center transition-all duration-300 ${
          isActive 
            ? 'bg-orange-600 text-white shadow-orange-200' 
            : error 
              ? 'bg-red-600 text-white' 
              : 'bg-white border-2 border-orange-100 text-orange-600 hover:border-orange-600'
        }`}
      >
        <i className={`fas ${isActive ? 'fa-microphone' : error ? 'fa-triangle-exclamation' : 'fa-microphone-lines'} text-xl`}></i>
      </button>
    </div>
  );
};

export default LiveVoiceButton;
