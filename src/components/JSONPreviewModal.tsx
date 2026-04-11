import React from 'react';
import { X } from 'lucide-react';

interface JSONPreviewModalProps {
  data: unknown;
  isOpen: boolean;
  onClose: () => void;
}

const JSONPreviewModal = ({ data, isOpen, onClose }: JSONPreviewModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#121212] border border-white/10 rounded-2xl w-full max-w-4xl max-h-[80vh] flex flex-col shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-white/5">
          <h2 className="text-xl font-semibold text-white">Payload Preview</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        <div className="flex-1 overflow-auto p-6 font-mono text-xs text-indigo-300 bg-black/40">
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
        <div className="p-6 border-t border-white/5 flex justify-end">
          <button
            onClick={onClose}
            className="bg-white/5 hover:bg-white/10 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors border border-white/10"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default JSONPreviewModal;
