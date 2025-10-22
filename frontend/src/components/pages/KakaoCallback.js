import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import kakaoAuthService from '../../services/kakaoAuthService';
import authService from '../../services/authService';

const KakaoCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isProcessing = useRef(false); // 중복 실행 방지

  useEffect(() => {
    const handleKakaoCallback = async () => {
      // 중복 실행 방지
      if (isProcessing.current) {
        console.log('Kakao 콜백 처리 중...');
        return;
      }
      
      isProcessing.current = true;
      
      try {
        // URL에서 직접 code 파라미터 추출
        console.log('현재 URL:', window.location.href);
        console.log('URL search:', window.location.search);
        
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const error = urlParams.get('error');
        
        console.log('Kakao 콜백 코드:', code);
        console.log('URL 파라미터들:', Object.fromEntries(urlParams.entries()));
        
        if (error) {
          throw new Error(`Kakao 로그인 에러: ${error}`);
        }
        
        if (!code) {
          console.log('인증 코드가 없습니다. 로그인 페이지로 리다이렉트합니다.');
          // 인증 코드가 없으면 로그인 페이지로 리다이렉트
          navigate('/signin');
          return;
        }
        
        // URL에서 code 파라미터 즉시 제거
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete('code');
        window.history.replaceState({}, document.title, newUrl.toString());

        // 1. Kakao SDK 초기화
        await kakaoAuthService.init();
        
        // 2. Kakao 토큰 가져오기
        const tokenResponse = await kakaoAuthService.getAccessToken(code);
        console.log('Kakao 토큰 응답:', tokenResponse);
        
        // 3. 프론트엔드에서 사용자 정보 가져오기 (IP 제한 우회)
        const userInfo = await kakaoAuthService.getUserInfo(tokenResponse.access_token);
        console.log('Kakao API에서 받은 원본 사용자 정보:', userInfo);
        console.log('kakao_account:', userInfo.kakao_account);
        console.log('profile:', userInfo.kakao_account?.profile);
               
        // 4. 백엔드에 전송할 데이터 구성 (사용자 정보 포함)
        const kakaoUserData = {
          accessToken: tokenResponse.access_token,
          kakaoId: userInfo.id,
          email: userInfo.kakao_account?.email,
          name: userInfo.kakao_account?.profile?.nickname,
          profileImage: userInfo.kakao_account?.profile?.profile_image_url
        };

        console.log('백엔드로 전송할 데이터:', kakaoUserData);

        // 5. 백엔드에서 기존 사용자인지 확인
        try {
          const loginResult = await authService.kakaoLogin(kakaoUserData);
          console.log('Kakao 로그인 응답:', loginResult);
          console.log('응답 성공 여부:', loginResult.success);

          if (loginResult.success) {
            // 기존 사용자 - 로그인 성공, 홈페이지로 이동
            console.log('Kakao 로그인 성공, 사용자 정보 저장 중...');
            
            // authService를 통해 사용자 정보 저장 (일반 로그인과 동일한 방식)
            authService.saveCurrentUser(loginResult.data);
            authService.dispatchAuthChangeEvent();
            
            console.log('사용자 정보 저장 완료:', loginResult.data);
            console.log('홈페이지로 리다이렉트 중...');
            
            // 홈페이지로 이동
            setTimeout(() => {
              console.log('홈페이지로 이동');
              window.location.replace('/home');
            }, 500);
          } else {
            // 신규 사용자 - 추가 정보 입력 페이지로 이동
            navigate('/kakao-signup', { 
              state: { 
                kakaoData: kakaoUserData 
              } 
            });
          }
        } catch (loginError) {
          console.error('Kakao 로그인 확인 에러:', loginError);
          console.error('에러 상세 정보:', {
            message: loginError.message,
            stack: loginError.stack,
            response: loginError.response
          });
          // 에러 발생 시 추가 정보 입력 페이지로 이동
          navigate('/kakao-signup', { 
            state: { 
              kakaoData: kakaoUserData 
            } 
          });
        }
      } catch (error) {
        console.error('Kakao 콜백 처리 에러:', error);
        
        // 사용자 친화적인 에러 메시지
        let errorMessage = 'Kakao 로그인 처리 중 오류가 발생했습니다.';
        
        if (error.message.includes('invalid_grant')) {
          errorMessage = '인증 코드가 만료되었습니다. 다시 로그인해주세요.';
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = '네트워크 연결을 확인해주세요.';
        } else if (error.message.includes('timeout')) {
          errorMessage = '요청 시간이 초과되었습니다. 다시 시도해주세요.';
        } else if (error.message.includes('Kakao 로그인 에러')) {
          errorMessage = error.message;
        }
        
        setError(errorMessage);
        
        // 에러 발생 시 로그인 페이지로 리다이렉트 (3초 후)
        setTimeout(() => {
          navigate('/signin');
        }, 3000);
      } finally {
        setLoading(false);
        isProcessing.current = false;
      }
    };

    handleKakaoCallback();
  }, []); // 의존성 배열을 빈 배열로 변경

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #334155',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ color: '#64748b', fontSize: '16px' }}>
          Kakao 로그인 처리 중...
        </p>
        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}
        </style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '20px',
        padding: '20px'
      }}>
        <div style={{
          color: '#ef4444',
          fontSize: '24px',
          marginBottom: '10px'
        }}>
          ❌
        </div>
        <h2 style={{ color: '#334155', margin: '0 0 10px 0' }}>
          로그인 실패
        </h2>
        <p style={{ color: '#64748b', textAlign: 'center', margin: '0 0 20px 0' }}>
          {error}
        </p>
        <p style={{ color: '#94a3b8', fontSize: '14px', textAlign: 'center' }}>
          3초 후 로그인 페이지로 이동합니다...
        </p>
      </div>
    );
  }

  return null;
};

export default KakaoCallback;
