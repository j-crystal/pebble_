import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null); // httpOnly 쿠키 기반으로 토큰 관리
  const [loading, setLoading] = useState(false);
  const [inactivityTimer, setInactivityTimer] = useState(null);

  const dispatchAuthEvent = useCallback((nextUser) => {
    try {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        const event = new CustomEvent('authStateChanged', { detail: { user: nextUser || null } });
        window.dispatchEvent(event);
      }
    } catch (_) {
      // no-op: 이벤트 디스패치 실패는 앱 동작에 영향 주지 않도록 무시
    }
  }, []);

  // 비활성화 타이머 시작
  const startInactivityTimer = useCallback(() => {
    if (inactivityTimer) {
      clearTimeout(inactivityTimer);
    }
    
    const timer = setTimeout(() => {
      console.log('30분 비활성화로 인한 자동 로그아웃');
      signOut();
    }, 30 * 60 * 1000); // 30분 = 30 * 60 * 1000 밀리초
    
    setInactivityTimer(timer);
  }, [inactivityTimer]);

  // 비활성화 타이머 리셋
  const resetInactivityTimer = useCallback(() => {
    if (user) {
      startInactivityTimer();
    }
  }, [user, startInactivityTimer]);

  // 비활성화 타이머 정리
  const clearInactivityTimer = useCallback(() => {
    if (inactivityTimer) {
      clearTimeout(inactivityTimer);
      setInactivityTimer(null);
    }
  }, [inactivityTimer]);

  const saveAuth = useCallback((nextUser, nextToken) => {
    setUser(nextUser || null);
    setToken(nextToken || null);
    // httpOnly 쿠키 기반 인증 (localStorage 사용 안함)
    dispatchAuthEvent(nextUser);
  }, [dispatchAuthEvent]);

  const signIn = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const res = await api.signIn(email, password);
      if (!res?.success) throw new Error(res?.message || '로그인 실패');
      // 토큰은 이제 서버에서 httpOnly 쿠키로 설정됨
      saveAuth(res.data, null); // 토큰은 null로 전달 (쿠키에서 관리)
      return res;
    } finally {
      setLoading(false);
    }
  }, [saveAuth]);

  const signUp = useCallback(async (payload) => {
    setLoading(true);
    try {
      const res = await api.signUp(payload);
      if (!res?.success) throw new Error(res?.message || '회원가입 실패');
      return res;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    try { await api.signOut(); } catch(_) {}
    clearInactivityTimer();
    saveAuth(null, null);
  }, [saveAuth, clearInactivityTimer]);

  // 사용자 상태 변화 감지
  useEffect(() => {
    if (user) {
      // 로그인 시 타이머 시작
      startInactivityTimer();
    } else {
      // 로그아웃 시 타이머 정리
      clearInactivityTimer();
    }
  }, [user, startInactivityTimer, clearInactivityTimer]);

  // 사용자 활동 감지 이벤트 리스너
  useEffect(() => {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    const handleUserActivity = () => {
      resetInactivityTimer();
    };

    const handleCustomUserActivity = () => {
      resetInactivityTimer();
    };

    // 이벤트 리스너 등록
    events.forEach(event => {
      document.addEventListener(event, handleUserActivity, true);
    });
    
    // 커스텀 userActivity 이벤트 리스너
    window.addEventListener('userActivity', handleCustomUserActivity);

    // 컴포넌트 언마운트 시 이벤트 리스너 제거
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleUserActivity, true);
      });
      window.removeEventListener('userActivity', handleCustomUserActivity);
      clearInactivityTimer();
    };
  }, [resetInactivityTimer, clearInactivityTimer]);

  const value = useMemo(() => ({ 
    user, 
    token, 
    loading, 
    signIn, 
    signUp, 
    signOut, 
    saveAuth, 
    setUser, 
    setToken,
    resetInactivityTimer 
  }), [user, token, loading, signIn, signUp, signOut, saveAuth, resetInactivityTimer]);

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}


