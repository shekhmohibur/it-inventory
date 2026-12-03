'use client';

import { useState, useRef } from 'react';
import { Upload, X, Building2 } from 'lucide-react';

export default function ImageUpload({
  name = 'logo',
  defaultPreview = null,
  label = 'Company Logo',
}) {
  const [preview, setPreview] = useState(defaultPreview);
  const [removed, setRemoved] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WebP, SVG).');
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Image must be smaller than 2MB.');
      e.target.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setRemoved(false);
  };

  const handleRemove = () => {
    setPreview(null);
    setRemoved(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#16115E]">
        {label}
      </label>

      {/* Hidden flag so Server Action knows if existing image was cleared */}
      <input type="hidden" name="removeLogo" value={removed ? 'true' : 'false'} />

      <div className="flex items-center gap-4">
        {/* Preview Box */}
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {preview ? (
            <>
              <img
                src={preview}
                alt="Preview"
                className="h-full w-full object-contain p-1"
              />
              <button
                type="button"
                onClick={handleRemove}
                title="Remove image"
                className="absolute right-0.5 top-0.5 rounded-full bg-[#FF653F] p-0.5 text-white shadow-xs transition hover:bg-[#e5532f]"
              >
                <X className="h-3 w-3" />
              </button>
            </>
          ) : (
            <Building2 className="h-7 w-7 text-slate-300" />
          )}
        </div>

        {/* Upload Trigger */}
        <div className="flex-1">
          <input
            ref={fileInputRef}
            type="file"
            name={name}
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#16115E] transition hover:border-[#3730AA] hover:bg-[#3730AA]/5"
          >
            <Upload className="h-3.5 w-3.5 text-[#3730AA]" />
            {preview ? 'Change Image' : 'Upload Logo'}
          </button>
          <p className="mt-1 text-[11px] text-slate-400">
            PNG, JPG, WebP or SVG (Max 2MB)
          </p>
        </div>
      </div>
    </div>
  );
}