import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { palette } from '../../utils/ui';
import { FaUser, FaSignOutAlt, FaCog, FaBullseye, FaPlus } from 'react-icons/fa';
import authService from '../../services/authService';

export default function Header() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    // 로그인 상태 확인 (페이지 로드 시)
    const checkUserStatus = async () => {
      try {
        // 먼저 로컬에서 사용자 정보 확인
        const currentUser = authService.getCurrentUser();
        console.log('Header: 초기 사용자 상태 확인', currentUser);
        
        if (currentUser) {
          // 서버에서 실제 인증 상태 확인
          try {
            const response = await authService.getProfile();
            if (response.success && response.data) {
              console.log('Header: 서버 인증 확인 성공', response.data);
              setUser(response.data);
              authService.saveCurrentUser(response.data);
            } else {
              console.log('Header: 서버 인증 실패, 로그아웃 처리');
              authService.logout();
              setUser(null);
            }
          } catch (error) {
            console.log('Header: 서버 인증 확인 실패, 로그아웃 처리', error);
            authService.logout();
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Header: 사용자 상태 확인 실패', error);
        setUser(null);
      }
    };
    
    // 즉시 확인
    checkUserStatus();
    
    // 로그인 상태 변경 감지를 위한 이벤트 리스너
    const handleAuthChange = (event) => {
      console.log('Header: authStateChanged 이벤트 수신', event.detail);
      if (event.detail && event.detail.user) {
        console.log('Header: 사용자 정보 업데이트', event.detail.user);
        setUser(event.detail.user);
      } else {
        // 이벤트에 user 데이터가 없으면 다시 확인
        console.log('Header: 사용자 정보 다시 확인');
        const currentUser = authService.getCurrentUser();
        console.log('Header: 로드된 사용자 정보', currentUser);
        setUser(currentUser);
      }
    };
    
    window.addEventListener('authStateChanged', handleAuthChange);
    
    // 컴포넌트 언마운트 시 이벤트 리스너 제거
    return () => {
      window.removeEventListener('authStateChanged', handleAuthChange);
    };
  }, []);

  const handleLogout = useCallback(() => {
    authService.logout();
    setUser(null);
    setShowUserMenu(false);
    navigate('/');
  }, [navigate]);

  const handleUserMenuToggle = useCallback(() => {
    setShowUserMenu(prev => !prev);
  }, []);

  return (
    <header style={{
      ...styles.header,
      ...(user ? styles.headerLoggedIn : styles.headerLoggedOut)
    }}>
      <div style={styles.container}>
        <Link to={user ? "/home" : "/"} style={{
          ...styles.logo,
          ...(user ? styles.logoLoggedIn : styles.logoLoggedOut)
        }}>
          pebble
        </Link>
        <nav style={styles.nav}>
          <Link to={user ? "/home" : "/"} style={{
            ...styles.navLink,
            ...(user ? styles.navLinkLoggedIn : styles.navLinkLoggedOut)
          }}>Home</Link>
          <Link to="/service" style={{
            ...styles.navLink,
            ...(user ? styles.navLinkLoggedIn : styles.navLinkLoggedOut)
          }}>Services</Link>
          <Link to="/contact" style={{
            ...styles.navLink,
            ...(user ? styles.navLinkLoggedIn : styles.navLinkLoggedOut)
          }}>Contact</Link>
          
          {user ? (
            // 로그인된 상태
            <div style={styles.userSection}>
              {/* 빠른 액션 제거: + 아이콘 삭제, 사용자/목표는 드롭다운으로 이동 */}
              <div style={styles.userMenu}>
                <button 
                  style={styles.userButton}
                  onClick={handleUserMenuToggle}
                >
                  <FaUser style={styles.userIcon} />
                  {user.name}
                </button>
                {showUserMenu && (
                  <div style={styles.dropdownMenu}>
                    <Link to="/profile" style={styles.dropdownItem} onClick={() => setShowUserMenu(false)}>
                      <FaUser style={styles.dropdownIcon} /> 프로필
                    </Link>
                    <Link to="/goals" style={styles.dropdownItem} onClick={() => setShowUserMenu(false)}>
                      <FaBullseye style={styles.dropdownIcon} /> 목표 설정
                    </Link>
                    <Link to="/weight" style={styles.dropdownItem} onClick={() => setShowUserMenu(false)}>
                      <FaPlus style={styles.dropdownIcon} /> 건강 데이터 입력
                    </Link>
                    <Link to="/settings" style={styles.dropdownItem} onClick={() => setShowUserMenu(false)}>
                      <FaCog style={styles.dropdownIcon} /> 설정
                    </Link>
                    <button 
                      onClick={handleLogout}
                      style={styles.dropdownItem}
                    >
                      <FaSignOutAlt style={styles.dropdownIcon} /> 로그아웃
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            // 로그인되지 않은 상태
            <>
              <Link to="/signin" style={styles.navLink}>Signin</Link>
              <Link to="/signup" style={styles.signupLink}>Signup</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

const styles = {
  header: {
    backgroundColor: '#ffffff',
    borderBottom: `1px solid ${palette.border}`,
    padding: '0 20px',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    transition: 'all 0.3s ease',
  },
  headerLoggedIn: {
    backgroundColor: '#f8fafc',
    borderBottom: `2px solid ${palette.brand.primary}`,
    boxShadow: '0 4px 12px rgba(124, 132, 245, 0.15)',
  },
  headerLoggedOut: {
    backgroundColor: '#ffffff',
    borderBottom: `1px solid ${palette.border}`,
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
  },
  container: {
    maxWidth: 1200,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
  },
  logo: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#7c84f5',
    textDecoration: 'none',
    transition: 'all 0.3s ease',
  },
  logoLoggedIn: {
    color: '#6366f1',
    fontSize: '1.4rem',
    textShadow: '0 2px 4px rgba(99, 102, 241, 0.2)',
  },
  logoLoggedOut: {
    color: '#7c84f5',
    fontSize: '1.25rem',
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  navLink: {
    color: '#334155',
    textDecoration: 'none',
    fontWeight: 500,
    transition: 'all 0.3s ease',
    padding: '6px 10px',
    borderRadius: '6px',
  },
  navLinkLoggedIn: {
    color: '#475569',
    fontWeight: 600,
    ':hover': {
      color: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
    },
  },
  navLinkLoggedOut: {
    color: '#334155',
    fontWeight: 500,
    ':hover': {
      color: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.08)',
    },
  },
  signupLink: {
    color: '#6366f1',
    textDecoration: 'none',
    fontWeight: 600,
    padding: '6px 12px',
    borderRadius: '6px',
    border: '1px solid #c7ccff',
    transition: 'all 0.2s ease',
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  quickActions: { display: 'flex', alignItems: 'center', gap: 8 },
  iconButton: {
    width: 40,
    height: 40,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    color: palette.text,
    backgroundColor: 'transparent',
    textDecoration: 'none',
    border: `1px solid ${palette.border}`,
    transition: 'all .15s ease',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
  },
  userMenu: {
    position: 'relative',
  },
  userButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 10px',
    backgroundColor: 'transparent',
    border: 'none',
    color: '#334155',
    cursor: 'pointer',
    borderRadius: 6,
    fontWeight: 500,
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: 'rgba(99, 102, 241, 0.08)',
      color: '#6366f1',
    },
  },
  userIcon: {
    fontSize: '12px',
  },
  dropdownMenu: {
    position: 'absolute',
    top: '100%',
    right: 0,
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: 8,
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    padding: '8px 0',
    minWidth: 160,
    zIndex: 1001,
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 14px',
    color: '#334155',
    textDecoration: 'none',
    fontSize: '13px',
    fontWeight: 500,
    transition: 'background-color 0.2s ease',
    border: 'none',
    backgroundColor: 'transparent',
    width: '100%',
    textAlign: 'left',
    cursor: 'pointer',
  },
  dropdownIcon: {
    fontSize: '12px',
    color: '#64748b',
  },
};
