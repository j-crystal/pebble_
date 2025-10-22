// S3 업로드 서비스
class S3UploadService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';
  }

  // 파일을 서버에 직접 업로드
  async uploadFile(file, folder = 'profile-images') {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const response = await fetch(`${this.baseURL}/upload/file`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || '파일 업로드 실패';
        
        // HTTP 상태 코드에 따른 구체적인 에러 메시지
        if (response.status === 400) {
          throw new Error(errorMessage);
        } else if (response.status === 413) {
          throw new Error('파일 크기가 너무 큽니다. 최대 5MB까지 업로드 가능합니다.');
        } else if (response.status === 415) {
          throw new Error('지원하지 않는 파일 형식입니다. JPEG, PNG, WebP 형식만 업로드 가능합니다.');
        } else if (response.status === 401) {
          throw new Error('로그인이 필요합니다.');
        } else {
          throw new Error(`서버 오류가 발생했습니다. (${response.status})`);
        }
      }

      const data = await response.json();
      return {
        success: true,
        url: data.data,
        key: data.data.split('/').pop() // 파일명 추출
      };
    } catch (error) {
      console.error('파일 업로드 에러:', error);
      throw error;
    }
  }

  // 이미지 리사이징
  resizeImage(file, maxWidth = 800, maxHeight = 800, quality = 0.8) {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // 원본 비율 유지하면서 리사이징
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // 이미지 그리기
        ctx.drawImage(img, 0, 0, width, height);

        // Blob으로 변환
        canvas.toBlob(resolve, 'image/jpeg', quality);
      };

      img.src = URL.createObjectURL(file);
    });
  }

  // 파일 유효성 검사
  validateFile(file) {
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (!file) {
      throw new Error('파일을 선택해주세요.');
    }

    if (file.size > maxSize) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(1);
      throw new Error(`파일 크기가 너무 큽니다. (${fileSizeMB}MB) 최대 5MB까지 업로드 가능합니다.`);
    }

    if (!allowedTypes.includes(file.type)) {
      throw new Error('지원하지 않는 파일 형식입니다. JPEG, PNG, WebP 형식의 이미지만 업로드 가능합니다.');
    }

    return true;
  }

  // 고유한 파일명 생성
  generateFileName(originalName) {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = originalName.split('.').pop();
    return `profile_${timestamp}_${randomString}.${extension}`;
  }

  // 전체 업로드 프로세스
  async uploadProfileImage(file) {
    try {
      // 1. 파일 유효성 검사
      this.validateFile(file);

      // 2. 이미지 리사이징
      const resizedFile = await this.resizeImage(file);

      // 3. 서버에 업로드
      const uploadResult = await this.uploadFile(resizedFile, 'profile-images');

      return {
        success: true,
        url: uploadResult.url,
        key: uploadResult.key,
        fileName: uploadResult.key
      };
    } catch (error) {
      console.error('프로필 이미지 업로드 에러:', error);
      throw error;
    }
  }

  // 이미지 삭제
  async deleteImage(fileName) {
    try {
      const response = await fetch(`${this.baseURL}/upload/delete`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ fileName })
      });

      if (!response.ok) {
        throw new Error('이미지 삭제 실패');
      }

      return { success: true };
    } catch (error) {
      console.error('이미지 삭제 에러:', error);
      throw error;
    }
  }
}

export default new S3UploadService();
