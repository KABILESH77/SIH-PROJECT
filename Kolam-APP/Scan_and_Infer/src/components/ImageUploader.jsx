import React from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

export default function ImageUploader({ onImageSelect, preview, disabled }) {
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onImageSelect(file);
    }
  };

  return (
    <div className="card">
      <div className={`upload-area ${disabled ? 'disabled' : ''}`}>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="upload-input"
          id="image-upload"
          disabled={disabled}
        />
        <label htmlFor="image-upload">
          {preview ? (
            <ImageIcon className="upload-icon" />
          ) : (
            <Upload className="upload-icon" />
          )}
          <p className="upload-title">
            {preview ? 'Change Image' : 'Upload Regional Pattern Image'}
          </p>
          <p className="upload-description">
            JPEG, PNG, WebP • Max 5MB
          </p>
        </label>
      </div>

      {preview && (
        <div className="image-preview">
          <img 
            src={preview} 
            alt="Preview" 
            className="preview-image" 
          />
        </div>
      )}
    </div>
  );
}