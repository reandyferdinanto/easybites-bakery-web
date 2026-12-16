'use client';

import { useEffect, useRef, useState } from 'react';

type PhotoFieldProps = {
  name: string;
  label: string;
  currentImage: string;
  hint?: string;
};

/**
 * File input with a local preview. The actual upload happens on submit, so
 * abandoning the editor never leaves orphaned files behind.
 */
export function PhotoField({ name, label, currentImage, hint }: PhotoFieldProps) {
  const [preview, setPreview] = useState(currentImage);
  const objectUrl = useRef<string | null>(null);
  const inputId = `photo-${name}`;

  useEffect(() => {
    return () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    };
  }, []);

  return (
    <div className="field field-wide">
      <label htmlFor={inputId}>{label}</label>
      <div className="photo-field">
        <img className="shot" src={preview} alt="Foto saat ini" />
        <div className="photo-pick">
          <input
            type="file"
            id={inputId}
            name={name}
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (objectUrl.current) {
                URL.revokeObjectURL(objectUrl.current);
                objectUrl.current = null;
              }
              if (!file) {
                setPreview(currentImage);
                return;
              }
              objectUrl.current = URL.createObjectURL(file);
              setPreview(objectUrl.current);
            }}
          />
          <small>{hint ?? 'JPG, PNG, atau WebP, maksimal 5 MB.'}</small>
        </div>
      </div>
    </div>
  );
}
