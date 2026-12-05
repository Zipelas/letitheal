'use client';

import { useRef, type ChangeEvent } from 'react';

type ProfileImagePickerProps = {
  file: File | null;
  onFileChange: (file: File | null) => void;
};

export default function ProfileImagePicker({
  file,
  onFileChange,
}: ProfileImagePickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFileChange(event.currentTarget.files?.[0] ?? null);
  };

  const clearFile = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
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
            <span>{file.name}</span>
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
