import React from 'react';
import { FaExclamationTriangle, FaRedo } from 'react-icons/fa';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });

    // 에러 로깅 서비스로 전송
    console.error('Error caught by boundary:', error, errorInfo);
    
    // 실제 프로덕션에서는 Sentry, LogRocket 등의 서비스 사용
    if (process.env.NODE_ENV === 'production') {
      // 에러 로깅 서비스 호출
      // logErrorToService(error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null 
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={styles.container}>
          <div style={styles.errorCard}>
            <div style={styles.iconContainer}>
              <FaExclamationTriangle style={styles.icon} />
            </div>
            <h2 style={styles.title}>문제가 발생했습니다</h2>
            <p style={styles.message}>
              예상치 못한 오류가 발생했습니다. 잠시 후 다시 시도해주세요.
            </p>
            
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details style={styles.details}>
                <summary style={styles.summary}>에러 상세 정보</summary>
                <pre style={styles.errorText}>
                  {this.state.error && this.state.error.toString()}
                  <br />
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
            
            <div style={styles.buttonContainer}>
              <button 
                onClick={this.handleRetry}
                style={styles.retryButton}
              >
                <FaRedo style={styles.buttonIcon} />
                다시 시도
              </button>
              <button 
                onClick={() => window.location.reload()}
                style={styles.reloadButton}
              >
                페이지 새로고침
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    padding: '20px',
    backgroundColor: '#f8fafc',
  },
  errorCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '40px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    textAlign: 'center',
    maxWidth: '500px',
    width: '100%',
  },
  iconContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  icon: {
    fontSize: '48px',
    color: '#ef4444',
  },
  title: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '12px',
  },
  message: {
    fontSize: '16px',
    color: '#6b7280',
    lineHeight: '1.5',
    marginBottom: '30px',
  },
  details: {
    marginBottom: '30px',
    textAlign: 'left',
  },
  summary: {
    cursor: 'pointer',
    fontSize: '14px',
    color: '#374151',
    fontWeight: '600',
    marginBottom: '10px',
  },
  errorText: {
    fontSize: '12px',
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    padding: '12px',
    borderRadius: '6px',
    overflow: 'auto',
    maxHeight: '200px',
    border: '1px solid #fecaca',
  },
  buttonContainer: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
  },
  retryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease-in-out',
  },
  reloadButton: {
    backgroundColor: '#6b7280',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease-in-out',
  },
  buttonIcon: {
    fontSize: '14px',
  },
};

export default ErrorBoundary;