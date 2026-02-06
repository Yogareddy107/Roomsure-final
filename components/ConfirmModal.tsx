
import React from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  type?: 'danger' | 'warning' | 'info';
}

const ConfirmModal: React.FC<Props> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Confirm Action",
  type = 'warning' 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl border border-orange-100 animate-in zoom-in duration-300">
        <div className="p-8 sm:p-10 text-center space-y-8">
          <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto shadow-lg rotate-3 ${
            type === 'danger' ? 'bg-red-500' : type === 'info' ? 'bg-orange-600' : 'bg-orange-500'
          }`}>
            <i className={`fas ${
              type === 'danger' ? 'fa-triangle-exclamation' : type === 'info' ? 'fa-info-circle' : 'fa-shield-halved'
            } text-white text-3xl animate-pulse`}></i>
          </div>

          <div className="space-y-3">
            <h3 className="syncopate text-sm font-black text-orange-950 tracking-widest uppercase">{title}</h3>
            <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider leading-relaxed px-4">
              {message}
            </p>
          </div>

          <div className="space-y-3">
            <button 
              onClick={() => { onConfirm(); onClose(); }}
              className={`w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl transition-all hover:scale-[1.02] active:scale-95 ${
                type === 'danger' ? 'bg-red-600 text-white' : 'bg-orange-600 text-white'
              }`}
            >
              {confirmText}
            </button>
            <button 
              onClick={onClose}
              className="w-full py-2 text-[10px] font-black text-gray-300 uppercase tracking-widest hover:text-orange-950 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
        
        {/* Footer Decoration */}
        <div className="h-1 w-full bg-gray-50 overflow-hidden">
          <div className="h-full bg-orange-600 w-1/3 animate-scan"></div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
