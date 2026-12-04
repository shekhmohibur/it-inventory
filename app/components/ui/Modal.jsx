'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16115E]/60 p-4 backdrop-blur-xs"
    >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`w-full ${maxWidth} overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl`}
        >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#16115E] px-5 py-3.5 text-white">
          <h3 className="text-sm font-bold tracking-wide">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-indigo-200 transition hover:bg-[#3730AA] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}