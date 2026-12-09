'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';

type ProfileImagePickerProps = {
  file: File | null;
  onFileChange: (file: File | null) => void;
};

export default function ProfileImagePicker({
  file,
  onFileChange,
}: ProfileImagePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.currentTarget.files?.[0];
    if (!selectedFile) return;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    previewUrlRef.current = objectUrl;
    setPreviewUrl(objectUrl);
    onFileChange(selectedFile);
  };

  const clearFile = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewUrl(null);
    onFileChange(null);
  };

  return (
    <div className='flex flex-col'>
      <span className='mb-1'>Välj profilbild</span>
      <div className='flex flex-col'>
        <input
          ref={fileInputRef}
          type='file'
          accept='.jpg,.jpeg,.png,.webp'
          className='hidden'
          onChange={handleChange}
        />

        <button
          type='button'
          className='login-button px-4 py-2 cursor-pointer'
          onClick={() => fileInputRef.current?.click()}>
          Ladda upp
        </button>

        {file && (
          <div className='flex flex-row justify-between mt-2 mb-2'>
            {previewUrl && (
              <Image
                src={previewUrl}
                alt='Förhandsvisning av vald profilbild'
                width={80}
                height={80}
                unoptimized
                className='h-20 w-20 rounded-full object-cover border-4 border-[#174F2A]'
              />
            )}
            <button
              type='button'
              className='login-button px-4 py-2 cursor-pointer'
              onClick={clearFile}>
              🗑️ Släng
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
