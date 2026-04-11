import React from 'react';
import { X } from 'lucide-react';

interface JSONPreviewModalProps {
  data: unknown;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * JSONPreviewModal component for displaying a formatted JSON preview of the rating data.
 */
const JSONPreviewModal = ({ data, isOpen, onClose }: JSONPreviewModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-2xl w-full max-w-4xl max-h-[80vh] flex flex-col shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-border">
          <h2 className="text-xl font-semibold text-foreground">Payload Preview</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        <div className="flex-1 overflow-auto p-6 font-mono text-xs text-indigo-600 dark:text-indigo-300 bg-muted/30">
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
        <div className="p-6 border-t border-border flex justify-end">
          <button
            onClick={onClose}
            className="bg-muted hover:bg-accent text-foreground px-6 py-2 rounded-lg text-sm font-medium transition-colors border border-border"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default JSONPreviewModal;
