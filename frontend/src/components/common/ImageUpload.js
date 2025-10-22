import React, { useState, useRef } from 'react';
import { FaCamera, FaSpinner, FaCheck, FaTimes, FaUpload } from 'react-icons/fa';
import s3UploadService from '../../services/s3UploadService';

const ImageUpload = ({ 
  currentImage, 
  onImageChange, 
  onError,
  className = '',
  size = 'large' // 'small', 'medium', 'large'
}) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const sizeClasses = {
    small: 'w-20 h-20',
    medium: 'w-32 h-32',
    large: 'w-40 h-40'
  };

  const iconSizes = {
    small: 'h-6 w-6',
    medium: 'h-8 w-8',
    large: 'h-10 w-10'
  };

  // 파일 선택 처리
  const handleFileSelect = async (file) => {
    if (!file) return;

    try {
      setUploading(true);
      setPreview(URL.createObjectURL(file));

      // S3 업로드
      const result = await s3UploadService.uploadProfileImage(file);
      
      if (result.success) {
        onImageChange(result.url, result.key);
        setUploading(false);
      }
    } catch (error) {
      console.error('이미지 업로드 실패:', error);
      setUploading(false);
      setPreview(null);
      
      // 에러 메시지가 없으면 기본 메시지 사용
      const errorMessage = error.message || '이미지 업로드에 실패했습니다.';
      onError(errorMessage);
    }
  };

  // 파일 입력 변경
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 드래그 앤 드롭 처리
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  // 이미지 제거
  const handleRemove = () => {
    setPreview(null);
    onImageChange(null, null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 파일 입력 클릭
  const handleClick = () => {
    if (!uploading) {
      fileInputRef.current?.click();
    }
  };

  const displayImage = preview || currentImage;

  return (
    <div className={`relative ${className}`}>
      {/* 이미지 업로드 영역 */}
      <div
        className={`
          ${sizeClasses[size]}
          border-2 border-dashed rounded-lg cursor-pointer
          flex items-center justify-center
          transition-all duration-200
          ${dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
          ${uploading ? 'cursor-not-allowed opacity-50' : ''}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        {displayImage ? (
          <div className="relative w-full h-full">
            <img
              src={displayImage}
              alt="프로필"
              className="w-full h-full object-cover rounded-lg"
            />
            {uploading && (
              <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center">
                <FaSpinner className="h-6 w-6 text-white animate-spin" />
              </div>
            )}
            {!uploading && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              >
                <FaTimes className="h-3 w-3" />
              </button>
            )}
          </div>
        ) : (
          <div className="text-center">
            {uploading ? (
              <FaSpinner className={`${iconSizes[size]} text-blue-500 animate-spin mx-auto mb-2`} />
            ) : (
              <FaCamera className={`${iconSizes[size]} text-gray-400 mx-auto mb-2`} />
            )}
            <p className="text-xs text-gray-500">
              {uploading ? '업로드 중...' : '이미지 업로드'}
            </p>
          </div>
        )}
      </div>

      {/* 숨겨진 파일 입력 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
        disabled={uploading}
      />

      {/* 업로드 버튼 (이미지가 있을 때) */}
      {displayImage && !uploading && (
        <button
          onClick={handleClick}
          className="mt-2 w-full bg-blue-600 text-white text-xs py-1 px-2 rounded hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1"
        >
          <FaUpload className="h-3 w-3" />
          <span>변경</span>
        </button>
      )}

      {/* 도움말 텍스트 */}
      <p className="text-xs text-gray-500 mt-1 text-center">
        JPEG, PNG, WebP (최대 5MB)
      </p>
    </div>
  );
};

export default ImageUpload;
