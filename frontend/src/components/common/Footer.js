import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { palette } from '../../utils/ui';
import { useAuth } from '../../context/AuthContext';

export default function Footer() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div style={styles.content}>
          <div style={styles.brand}>
            <h3 style={styles.brandName}>pebble</h3>
            <p style={styles.brandDescription}>
              AI 기반 개인 맞춤형 헬스케어 플랫폼으로 건강한 라이프스타일을 지원합니다.
            </p>
          </div>
          
          <div style={styles.links}>
            <div style={styles.linkGroup}>
              <h4 style={styles.linkTitle}>서비스</h4>
              <Link to="/service" style={styles.link}>서비스 소개</Link>
              <Link to="/contact" style={styles.link}>문의하기</Link>
            </div>
            
            {user ? (
              // 로그인 상태일 때
              <>
                <div style={styles.linkGroup}>
                  <h4 style={styles.linkTitle}>내 계정</h4>
                  <Link to="/profile" style={styles.link}>프로필</Link>
                  <Link to="/settings" style={styles.link}>설정</Link>
                  <button onClick={handleLogout} style={styles.logoutButton}>로그아웃</button>
                </div>
                
                <div style={styles.linkGroup}>
                  <h4 style={styles.linkTitle}>지원</h4>
                  <Link to="/contact" style={styles.link}>고객지원</Link>
                  <Link to="/faq" style={styles.link}>FAQ</Link>
                </div>
              </>
            ) : (
              // 비로그인 상태일 때
              <>
                <div style={styles.linkGroup}>
                  <h4 style={styles.linkTitle}>계정</h4>
                  <Link to="/signin" style={styles.link}>로그인</Link>
                  <Link to="/signup" style={styles.link}>회원가입</Link>
                </div>
                
                <div style={styles.linkGroup}>
                  <h4 style={styles.linkTitle}>지원</h4>
                  <Link to="/contact" style={styles.link}>고객지원</Link>
                  <Link to="/faq" style={styles.link}>FAQ</Link>
                </div>
              </>
            )}
          </div>
        </div>
        
        <div style={styles.bottom}>
          <p style={styles.copyright}>
            © 2024 pebble. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    backgroundColor: palette.surfaceAlt,
    borderTop: `1px solid ${palette.border}`,
    padding: '60px 20px 20px',
  },
  container: {
    maxWidth: 1200,
    margin: '0 auto',
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '1fr 2fr',
    gap: '60px',
    marginBottom: '40px',
  },
  brand: {
    maxWidth: '300px',
  },
  brandName: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: palette.brand,
    marginBottom: '16px',
  },
  brandDescription: {
    color: palette.textMuted,
    lineHeight: 1.6,
  },
  links: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '40px',
  },
  linkGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  linkTitle: {
    fontSize: '1rem',
    fontWeight: 600,
    color: palette.text,
    marginBottom: '8px',
  },
  link: {
    color: palette.textMuted,
    textDecoration: 'none',
    fontSize: '0.9rem',
    transition: 'color 0.2s ease',
  },
  logoutButton: {
    background: 'none',
    border: 'none',
    color: palette.textMuted,
    textDecoration: 'none',
    fontSize: '0.9rem',
    cursor: 'pointer',
    padding: 0,
    textAlign: 'left',
    transition: 'color 0.2s ease',
  },
  bottom: {
    borderTop: `1px solid ${palette.border}`,
    paddingTop: '20px',
    textAlign: 'center',
  },
  copyright: {
    color: palette.textMuted,
    fontSize: '0.9rem',
  },
};
