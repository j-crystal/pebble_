import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  FaHome, FaBullseye, FaUser, FaCog, FaWeight, FaBed, 
  FaRunning, FaUtensils, FaTint, FaHeart, FaChartLine,
  FaChevronDown, FaChevronUp
} from 'react-icons/fa';
import { palette } from '../../utils/ui';

export default function QuickNavigation() {
  const location = useLocation();
  const [isExpanded, setIsExpanded] = useState(false);

  const mainPages = [
    { path: '/home', label: '홈', icon: FaHome },
    { path: '/goals', label: '목표', icon: FaBullseye },
    { path: '/profile', label: '프로필', icon: FaUser },
    { path: '/settings', label: '설정', icon: FaCog }
  ];

  const healthDataPages = [
    { path: '/weight', label: '체중', icon: FaWeight },
    { path: '/sleep', label: '수면', icon: FaBed },
    { path: '/exercise', label: '운동', icon: FaRunning },
    { path: '/nutrition', label: '영양', icon: FaUtensils },
    { path: '/water', label: '수분', icon: FaTint },
    { path: '/mood', label: '기분', icon: FaHeart },
  ];

  const styles = {
    container: {
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: 1000,
      backgroundColor: 'white',
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
      border: '1px solid #e5e7eb',
      overflow: 'hidden',
      transition: 'all 0.3s ease'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 16px',
      backgroundColor: palette.brand.primary,
      color: 'white',
      cursor: 'pointer'
    },
    title: {
      fontSize: '14px',
      fontWeight: '600',
      margin: 0
    },
    toggleButton: {
      background: 'none',
      border: 'none',
      color: 'white',
      cursor: 'pointer',
      padding: '4px',
      display: 'flex',
      alignItems: 'center'
    },
    content: {
      maxHeight: isExpanded ? '400px' : '0',
      overflow: 'hidden',
      transition: 'max-height 0.3s ease'
    },
    section: {
      padding: '8px 0'
    },
    sectionTitle: {
      fontSize: '12px',
      fontWeight: '600',
      color: '#6b7280',
      padding: '8px 16px 4px',
      margin: 0,
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    linkList: {
      listStyle: 'none',
      margin: 0,
      padding: 0
    },
    linkItem: {
      display: 'block'
    },
    link: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 16px',
      textDecoration: 'none',
      color: '#374151',
      fontSize: '14px',
      transition: 'all 0.2s ease',
      borderLeft: '3px solid transparent'
    },
    activeLink: {
      backgroundColor: '#f3f4f6',
      color: palette.brand.primary,
      borderLeftColor: palette.brand.primary
    },
    icon: {
      fontSize: '16px',
      width: '16px',
      textAlign: 'center'
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div style={styles.container}>
      <div 
        style={styles.header}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 style={styles.title}>빠른 이동</h3>
        <button style={styles.toggleButton}>
          {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
        </button>
      </div>
      
      <div style={styles.content}>
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>주요 페이지</h4>
          <ul style={styles.linkList}>
            {mainPages.map((page) => (
              <li key={page.path} style={styles.linkItem}>
                <Link
                  to={page.path}
                  style={{
                    ...styles.link,
                    ...(isActive(page.path) ? styles.activeLink : {})
                  }}
                >
                  <page.icon style={styles.icon} />
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>건강 데이터</h4>
          <ul style={styles.linkList}>
            {healthDataPages.map((page) => (
              <li key={page.path} style={styles.linkItem}>
                <Link
                  to={page.path}
                  style={{
                    ...styles.link,
                    ...(isActive(page.path) ? styles.activeLink : {})
                  }}
                >
                  <page.icon style={styles.icon} />
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
