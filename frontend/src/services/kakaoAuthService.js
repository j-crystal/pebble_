// Kakao 소셜 로그인 서비스
class KakaoAuthService {
  constructor() {
    this.jsKey = '2c101518d1389e9cd7e082c114fe2b57';
    this.restApiKey = '217d97b0e8ee27d70b535e8bf26c4952';
    this.clientSecret = 'XsTFWlahH55YL7zCGDiywbg4P5R1Ds6G';
    // 동적으로 현재 호스트를 감지하여 redirect URI 설정
    this.redirectUri = this.getRedirectUri();
    this.isSdkInitialized = false;
  }

  // 현재 호스트 기반으로 redirect URI 생성
  getRedirectUri() {
    const protocol = window.location.protocol;
    const hostname = window.location.hostname;
    const port = window.location.port;
    
    console.log('현재 위치 정보:', { protocol, hostname, port });
    
    // 개발 환경에서 다양한 호스트 지원
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      const redirectUri = `${protocol}//${hostname}:${port}/kakao-callback`;
      console.log('개발 환경 redirect URI:', redirectUri);
      return redirectUri;
    }
    
    // 프로덕션 환경
    const redirectUri = `${protocol}//${hostname}${port ? ':' + port : ''}/kakao-callback`;
    console.log('프로덕션 환경 redirect URI:', redirectUri);
    return redirectUri;
  }

  // Kakao SDK 초기화
  async init() {
    if (this.isSdkInitialized) {
      console.log('Kakao SDK 이미 초기화됨');
      return;
    }

    console.log('Kakao SDK 초기화 시작');

    // SDK가 로드되었는지 확인하고 초기화
    if (window.Kakao && window.Kakao.isInitialized()) {
      this.isSdkInitialized = true;
      console.log('Kakao SDK 이미 초기화됨 (isInitialized)');
      return;
    }

    if (window.Kakao) {
      try {
        window.Kakao.init(this.jsKey);
        this.isSdkInitialized = true;
        console.log('Kakao SDK 초기화 완료');
        // getStatus 메서드가 없을 수 있으므로 안전하게 체크
        if (window.Kakao.Auth && typeof window.Kakao.Auth.getStatus === 'function') {
          console.log('Kakao SDK 상태:', window.Kakao.Auth.getStatus());
        }
      } catch (error) {
        console.error('Kakao SDK 초기화 실패:', error);
        throw error;
      }
    } else {
      console.log('Kakao SDK가 로드되지 않음, 동적 로드 시작');
      // SDK 동적 로드
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js";
        script.onload = () => {
          try {
            window.Kakao.init(this.jsKey);
            this.isSdkInitialized = true;
            console.log('Kakao SDK 동적 로드 및 초기화 완료');
            if (window.Kakao.Auth && typeof window.Kakao.Auth.getStatus === 'function') {
              console.log('Kakao SDK 상태:', window.Kakao.Auth.getStatus());
            }
            resolve();
          } catch (error) {
            console.error('Kakao SDK 동적 로드 후 초기화 실패:', error);
            reject(error);
          }
        };
        script.onerror = (error) => {
          console.error('Kakao SDK 스크립트 로드 실패:', error);
          reject(new Error('Kakao SDK 스크립트 로드 실패'));
        };
        document.head.appendChild(script);
      });
    }
  }

  // Kakao 로그인 시작
  async login() {
    await this.init();
    
    if (!window.Kakao || !window.Kakao.Auth) {
      throw new Error('Kakao SDK가 올바르게 로드되지 않았습니다.');
    }

    // authorize는 페이지 리다이렉트를 수행 (스코프 추가)
    window.Kakao.Auth.authorize({
      redirectUri: this.redirectUri,
      scope: 'profile_nickname,account_email,profile_image'
    });
  }

  // Kakao 로그인 리다이렉트 (SignIn.js에서 사용) - 직접 OAuth URL 생성
  async redirectToKakao() {
    try {
      console.log('Kakao 로그인 리다이렉트 시작 (직접 OAuth URL 생성)');
      
      // 직접 카카오 OAuth URL 생성 (백엔드 API 문제로 인해 직접 생성)
      const kakaoOAuthUrl = `https://kauth.kakao.com/oauth/authorize?client_id=${this.restApiKey}&redirect_uri=${encodeURIComponent(this.redirectUri)}&response_type=code&scope=profile_nickname,account_email,profile_image`;
      
      console.log('카카오 OAuth URL:', kakaoOAuthUrl);
      
      // 카카오 OAuth 페이지로 리다이렉트
      window.location.href = kakaoOAuthUrl;
    } catch (error) {
      console.error('Kakao 로그인 리다이렉트 실패:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      throw error;
    }
  }

  // Kakao 인증 코드로 토큰 가져오기
  async getAccessToken(code, retryCount = 0) {
    const maxRetries = 2;
    
    try {
      await this.init();
      
      if (!window.Kakao || !window.Kakao.Auth) {
        throw new Error('Kakao SDK가 올바르게 로드되지 않았습니다.');
      }
      
      console.log(`Kakao 토큰 발급 시도 ${retryCount + 1}/${maxRetries + 1}`);
      
      // REST API를 통해 토큰 발급
      const response = await fetch('https://kauth.kakao.com/oauth/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: this.restApiKey,
          client_secret: this.clientSecret,
          redirect_uri: this.redirectUri,
          code: code
        })
      });
      
      const tokenData = await response.json();

      if (!response.ok) {
        console.error('Kakao 토큰 발급 실패 (HTTP 에러):', tokenData);
        
        // 특정 에러에 대한 재시도 로직
        if ((tokenData.error === 'invalid_grant' || tokenData.error === 'server_error') && retryCount < maxRetries) {
          console.log(`토큰 발급 재시도 ${retryCount + 1}/${maxRetries}`);
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1))); // 지수 백오프
          return this.getAccessToken(code, retryCount + 1);
        }
        
        // 사용자 친화적인 에러 메시지
        let errorMessage = '토큰 발급 실패';
        if (tokenData.error === 'invalid_grant') {
          errorMessage = '인증 코드가 만료되었습니다. 다시 로그인해주세요.';
        } else if (tokenData.error === 'server_error') {
          errorMessage = 'Kakao 서버 오류입니다. 잠시 후 다시 시도해주세요.';
        } else if (tokenData.error_description) {
          errorMessage = tokenData.error_description;
        }
        
        throw new Error(errorMessage);
      }

      console.log('Kakao 토큰 발급 성공:', tokenData);
      
      if (tokenData.access_token) {
        // SDK에 토큰 설정
        if (window.Kakao.Auth && typeof window.Kakao.Auth.setAccessToken === 'function') {
          window.Kakao.Auth.setAccessToken(tokenData.access_token);
        }
        return tokenData;
      } else {
        throw new Error('토큰 발급 실패: ' + (tokenData.error_description || tokenData.error));
      }
    } catch (error) {
      console.error('Kakao 토큰 가져오기 에러:', error);
      
      // 네트워크 에러인 경우 재시도
      if (retryCount < maxRetries && (error.name === 'TypeError' || error.message.includes('fetch'))) {
        console.log(`네트워크 에러로 인한 재시도 ${retryCount + 1}/${maxRetries}`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return this.getAccessToken(code, retryCount + 1);
      }
      
      throw error;
    }
  }

  // Kakao 사용자 정보 가져오기 (직접 호출, IP 문제 해결 시도)
  async getUserInfo(accessToken, retryCount = 0) {
    const maxRetries = 2;
    
    try {
      console.log(`Kakao 사용자 정보 조회 시도 ${retryCount + 1}/${maxRetries + 1}`);
      
      // 직접 카카오 API 호출 (IP 문제 해결을 위해 User-Agent 추가)
      const response = await fetch('https://kapi.kakao.com/v2/user/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      
      const userInfo = await response.json();
      console.log('Kakao 사용자 정보:', userInfo);
      
      if (!response.ok) {
        console.error('Kakao 사용자 정보 조회 실패:', userInfo);
        
        // IP 불일치 에러인 경우 특별 처리
        if (userInfo.code === -401 && userInfo.msg && userInfo.msg.includes('ip mismatched')) {
          const callerIp = userInfo.msg.match(/callerIp=([^,]+)/)?.[1] || '알 수 없음';
          console.error('IP 불일치 에러 발생. 카카오 개발자 콘솔에서 IP 설정을 확인해주세요.');
          console.error('현재 IP:', callerIp);
          throw new Error(`IP 불일치: 카카오 개발자 콘솔에서 현재 IP(${callerIp})를 허용 IP 목록에 추가해주세요.`);
        }
        
        // 특정 에러에 대한 재시도 로직
        if ((userInfo.code === -401 || userInfo.code === -500) && retryCount < maxRetries) {
          console.log(`사용자 정보 조회 재시도 ${retryCount + 1}/${maxRetries}`);
          await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
          return this.getUserInfo(accessToken, retryCount + 1);
        }
        
        throw new Error('사용자 정보 가져오기 실패: ' + (userInfo.msg || '알 수 없는 오류'));
      }
      
      if (userInfo.id) {
        console.log('Kakao 사용자 정보 조회 성공');
        return userInfo;
      } else {
        throw new Error('사용자 정보 가져오기 실패: ' + (userInfo.msg || '사용자 ID가 없습니다'));
      }
    } catch (error) {
      console.error('Kakao 사용자 정보 에러:', error);
      
      // 네트워크 에러인 경우 재시도
      if (retryCount < maxRetries && (error.name === 'TypeError' || error.message.includes('fetch'))) {
        console.log(`네트워크 에러로 인한 재시도 ${retryCount + 1}/${maxRetries}`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
        return this.getUserInfo(accessToken, retryCount + 1);
      }
      
      throw error;
    }
  }

  // Kakao 로그인 시작 (페이지 리다이렉트 수행)
  async loginWithKakao() {
    try {
      console.log('Kakao 로그인 시작...');
      // authorize는 페이지 리다이렉트를 수행하므로 이 함수는 완료되지 않음
      await this.login();
      
    } catch (error) {
      console.error('Kakao 로그인 에러:', error);
      throw error;
    }
  }
}

export default new KakaoAuthService();