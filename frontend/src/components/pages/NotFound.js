import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaHome, FaArrowLeft, FaExclamationTriangle } from 'react-icons/fa';
import { palette } from '../../utils/ui';

export default function NotFound() {
  const navigate = useNavigate();

  const styles = {
    container: {
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      backgroundColor: '#f8fafc'
    },
    content: {
      textAlign: 'center',
      maxWidth: '600px',
      padding: '40px',
      backgroundColor: 'white',
      borderRadius: '16px',
      boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
    },
    icon: {
      fontSize: '80px',
      color: palette.brand.primary,
      marginBottom: '20px'
    },
    title: {
      fontSize: '48px',
      fontWeight: 'bold',
      color: '#1f2937',
      marginBottom: '16px'
    },
    subtitle: {
      fontSize: '24px',
      color: '#6b7280',
      marginBottom: '8px'
    },
    description: {
      fontSize: '16px',
      color: '#9ca3af',
      marginBottom: '32px',
      lineHeight: '1.6'
    },
    buttonGroup: {
      display: 'flex',
      gap: '16px',
      justifyContent: 'center',
      flexWrap: 'wrap'
    },
    button: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      padding: '12px 24px',
      borderRadius: '8px',
      textDecoration: 'none',
      fontSize: '16px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      border: 'none'
    },
    primaryButton: {
      backgroundColor: palette.brand.primary,
      color: 'white'
    },
    secondaryButton: {
      backgroundColor: 'transparent',
      color: palette.brand.primary,
      border: `2px solid ${palette.brand.primary}`
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <FaExclamationTriangle style={styles.icon} />
        <h1 style={styles.title}>404</h1>
        <h2 style={styles.subtitle}>페이지를 찾을 수 없습니다</h2>
        <p style={styles.description}>
          요청하신 페이지가 존재하지 않거나 이동되었을 수 있습니다.<br />
          URL을 다시 확인하시거나 홈페이지로 돌아가세요.
        </p>
        
        <div style={styles.buttonGroup}>
          <button
            style={{ ...styles.button, ...styles.primaryButton }}
            onClick={() => navigate('/')}
          >
            <FaHome />
            홈으로 가기
          </button>
          
          <button
            style={{ ...styles.button, ...styles.secondaryButton }}
            onClick={() => navigate(-1)}
          >
            <FaArrowLeft />
            이전 페이지
          </button>
        </div>
      </div>
    </div>
  );
}
