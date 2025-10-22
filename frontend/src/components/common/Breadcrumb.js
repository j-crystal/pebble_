import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaChevronRight, FaHome } from 'react-icons/fa';
import { palette } from '../../utils/ui';

export default function Breadcrumb() {
  const location = useLocation();

  const styles = {
    container: {
      backgroundColor: '#f8fafc',
      borderBottom: '1px solid #e5e7eb',
      padding: '12px 0'
    },
    content: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 20px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px'
    },
    link: {
      color: palette.brand.primary,
      textDecoration: 'none',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      transition: 'color 0.2s ease'
    },
    separator: {
      color: '#9ca3af',
      fontSize: '12px'
    },
    current: {
      color: '#6b7280',
      fontWeight: '500'
    }
  };

  const getBreadcrumbItems = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const items = [];

    // 홈 추가
    items.push({
      label: '홈',
      path: '/',
      icon: FaHome
    });

    // 경로별 라벨 매핑
    const pathLabels = {
      'home': '대시보드',
      'goals': '목표 설정',
      'profile': '프로필',
      'settings': '설정',
      'weight': '체중 입력',
      'sleep': '수면 입력',
      'exercise': '운동 입력',
      'nutrition': '영양 입력',
      'water': '수분 입력',
      'mood': '기분 입력',
      'vitals': '생체신호 입력',
      'signin': '로그인',
      'signup': '회원가입',
      'forgot-password': '비밀번호 찾기',
      'kakao-callback': '카카오 로그인',
      'kakao-signup': '카카오 회원가입',
      'service': '서비스',
      'contact': '문의',
      'onboarding': '온보딩'
    };

    // 각 경로 세그먼트에 대해 아이템 생성
    let currentPath = '';
    pathSegments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      const label = pathLabels[segment] || segment;
      
      items.push({
        label,
        path: currentPath,
        isLast: index === pathSegments.length - 1
      });
    });

    return items;
  };

  const items = getBreadcrumbItems();

  // 홈 페이지에서는 브레드크럼 숨김
  if (location.pathname === '/') {
    return null;
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        {items.map((item, index) => (
          <React.Fragment key={item.path}>
            {index > 0 && <FaChevronRight style={styles.separator} />}
            {item.isLast ? (
              <span style={styles.current}>
                {item.icon && <item.icon />}
                {item.label}
              </span>
            ) : (
              <Link to={item.path} style={styles.link}>
                {item.icon && <item.icon />}
                {item.label}
              </Link>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
