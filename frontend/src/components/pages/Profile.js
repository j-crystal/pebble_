import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { palette, buttonPrimary, buttonSecondary, shadow } from '../../utils/ui';
import { FaUser, FaEnvelope, FaPhone, FaEdit, FaSave, FaTimes, FaCamera, FaWeight, FaRuler, FaVenusMars, FaBirthdayCake, FaRunning, FaCheckCircle, FaInfoCircle } from 'react-icons/fa';
import authService from '../../services/authService';
import healthDataService from '../../services/healthDataService';
import ImageUpload from '../common/ImageUpload';

export default function Profile() {
  const navigate = useNavigate();
  
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
    birthDate: '',
    height: '',
    weight: '',
    activityLevel: '',
    bio: '',
    profileImage: '',
    profileImageKey: ''
  });

  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const currentUser = authService.getCurrentUser();
        let userData = null;
        
        if (currentUser) {
          userData = currentUser;
        } else {
          // 사용자 정보가 없으면 서버에서 다시 로드
          const response = await authService.getProfile();
          if (response.success && response.data) {
            authService.saveCurrentUser(response.data);
            userData = response.data;
          }
        }

        if (userData) {
          // 기본 프로필 데이터 설정
          let profileDataToSet = {
            name: userData.name || '',
            email: userData.email || '',
            phone: userData.phone || '',
            gender: userData.gender || '',
            birthDate: userData.birthDate || '',
            height: userData.height || '',
            weight: userData.weight || '', // 기본값 (프로필에서 설정한 고정값)
            activityLevel: userData.activityLevel || '',
            bio: userData.bio || '',
            profileImage: userData.profileImage || '',
            profileImageKey: userData.profileImageKey || ''
          };

          // 최신 건강 데이터에서 체중값 가져오기 (안전한 방식)
          try {
            console.log('프로필에서 최신 건강 데이터 로드 시작...');
            const healthResponse = await healthDataService.getCurrentHealthData();
            console.log('프로필에서 받은 건강 데이터:', healthResponse);
            
            if (healthResponse && healthResponse.success && healthResponse.data) {
              // latest 객체가 있는지 확인
              if (healthResponse.data.latest && healthResponse.data.latest.weight) {
                const latestWeight = healthResponse.data.latest.weight;
                if (latestWeight && latestWeight > 0) {
                  console.log('최신 건강 데이터에서 체중값 사용:', latestWeight);
                  profileDataToSet.weight = latestWeight;
                } else {
                  console.log('최신 건강 데이터에 체중값이 없음 - 프로필 기본값 사용');
                }
              } else {
                console.log('건강 데이터에 latest 정보가 없음 - 프로필 기본값 사용');
              }
            } else {
              console.log('건강 데이터 응답이 성공하지 않음 - 프로필 기본값 사용');
            }
          } catch (healthError) {
            console.error('최신 건강 데이터 로드 실패:', healthError);
            console.log('건강 데이터 로드 실패 시 프로필 기본값 사용');
            // 건강 데이터 로드 실패 시 프로필 기본값 사용
          }

          setProfileData(profileDataToSet);
        }
      } catch (error) {
        console.error('프로필 로드 실패:', error);
        setError('프로필을 불러오는데 실패했습니다.');
      }
    };

    loadUserProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => {
      const newData = { ...prev, [name]: value };
      
      // BMI 자동 계산 (키와 몸무게가 모두 있을 때)
      if ((name === 'height' || name === 'weight') && newData.height && newData.weight) {
        const heightInMeters = parseFloat(newData.height) / 100;
        const weight = parseFloat(newData.weight);
        const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
        newData.bmi = bmi;
      }
      
      return newData;
    });
    setError('');
    setSuccess('');
  };

  // 이미지 업로드 핸들러
  const handleImageChange = (imageUrl, imageKey) => {
    setProfileData(prev => ({
      ...prev,
      profileImage: imageUrl,
      profileImageKey: imageKey
    }));
    setError('');
    setSuccess('이미지가 업로드되었습니다.');
  };

  // 이미지 업로드 에러 핸들러
  const handleImageError = (errorMessage) => {
    setError(errorMessage);
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        gender: user.gender || '',
        birthDate: user.birthDate || '',
        height: user.height || '',
        weight: user.weight || '',
        activityLevel: user.activityLevel || '',
        bio: user.bio || ''
      });
    }
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await authService.updateProfile(profileData);
      
      if (response.success) {
        // 업데이트된 사용자 정보를 authService에 저장
        authService.saveCurrentUser(response.data);
        authService.dispatchAuthChangeEvent();
        setSuccess('프로필이 성공적으로 업데이트되었습니다.');
        setIsEditing(false);
        
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.message || '프로필 업데이트에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (birthDate) => {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const calculateBMI = () => {
    const height = parseFloat(profileData.height);
    const weight = parseFloat(profileData.weight);
    if (height && weight && height > 0) {
      const bmi = weight / Math.pow(height / 100, 2);
      return bmi.toFixed(1);
    }
    return null;
  };

  const getBMIStatus = (bmi) => {
    if (!bmi) return null;
    const value = parseFloat(bmi);
    if (value < 18.5) return { text: '저체중', color: '#3b82f6' };
    if (value < 23) return { text: '정상', color: '#10b981' };
    if (value < 25) return { text: '과체중', color: '#f59e0b' };
    return { text: '비만', color: '#ef4444' };
  };

  const age = calculateAge(profileData.birthDate);
  const bmi = calculateBMI();
  const bmiStatus = getBMIStatus(bmi);

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        {/* 헤더 */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>프로필</h1>
            <p style={styles.subtitle}>내 정보를 관리하고 업데이트하세요</p>
          </div>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              style={{ ...buttonPrimary, ...styles.editButton }}
            >
              <FaEdit style={styles.buttonIcon} />
              수정하기
            </button>
          )}
        </div>

        {/* 메시지 */}
        {error && (
          <div style={styles.errorMessage}>
            <FaTimes style={styles.messageIcon} />
            {error}
          </div>
        )}
        {success && (
          <div style={styles.successMessage}>
            <FaCheckCircle style={styles.messageIcon} />
            {success}
          </div>
        )}

        {/* 프로필 카드 */}
        <div style={styles.profileCard}>
          {/* 프로필 헤더 */}
          <div style={styles.profileHeader}>
            <div style={styles.avatarContainer}>
              {isEditing ? (
                <ImageUpload
                  currentImage={profileData.profileImage}
                  onImageChange={handleImageChange}
                  onError={handleImageError}
                  size="large"
                />
              ) : (
                <div style={styles.avatar}>
                  {profileData.profileImage ? (
                    <img
                      src={profileData.profileImage}
                      alt="프로필"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        borderRadius: '50%'
                      }}
                    />
                  ) : (
                    <FaUser style={styles.avatarIcon} />
                  )}
                </div>
              )}
            </div>
            <div style={styles.userInfo}>
              <h2 style={styles.userName}>{profileData.name || '이름 없음'}</h2>
              <p style={styles.userEmail}>{profileData.email}</p>
              <div style={styles.statsRow}>
                {age && (
                  <div style={styles.statBadge}>
                    <FaBirthdayCake style={styles.statIcon} />
                    {age}세
                  </div>
                )}
                {bmi && (
                  <div style={{...styles.statBadge, backgroundColor: bmiStatus?.color || palette.brandSoft}}>
                    <FaWeight style={styles.statIcon} />
                    BMI {bmi} ({bmiStatus?.text})
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 프로필 폼 */}
          <form onSubmit={handleSubmit} style={styles.form}>
            {/* 기본 정보 */}
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h3 style={styles.sectionTitle}>기본 정보</h3>
                <FaInfoCircle style={styles.infoIcon} />
              </div>
              
              <div style={styles.formGrid}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <FaUser style={styles.labelIcon} />
                    이름
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profileData.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      ...(isEditing ? styles.inputEditing : styles.inputDisabled)
                    }}
                    placeholder="이름을 입력하세요"
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <FaEnvelope style={styles.labelIcon} />
                    이메일
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={profileData.email}
                    disabled
                    style={{ ...styles.input, ...styles.inputDisabled }}
                    placeholder="이메일"
                  />
                  <span style={styles.helpText}>이메일은 변경할 수 없습니다</span>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <FaPhone style={styles.labelIcon} />
                    전화번호
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      ...(isEditing ? styles.inputEditing : styles.inputDisabled)
                    }}
                    placeholder="010-0000-0000"
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <FaVenusMars style={styles.labelIcon} />
                    성별
                  </label>
                  <select
                    name="gender"
                    value={profileData.gender}
                    onChange={handleChange}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      ...(isEditing ? styles.inputEditing : styles.inputDisabled)
                    }}
                  >
                    <option value="">선택하세요</option>
                    <option value="MALE">남성</option>
                    <option value="FEMALE">여성</option>
                    <option value="OTHER">기타</option>
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <FaBirthdayCake style={styles.labelIcon} />
                    생년월일
                  </label>
                  <input
                    type="date"
                    name="birthDate"
                    value={profileData.birthDate}
                    onChange={handleChange}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      ...(isEditing ? styles.inputEditing : styles.inputDisabled)
                    }}
                  />
                  {age && <span style={styles.helpText}>만 {age}세</span>}
                </div>
              </div>
            </div>

            {/* 건강 정보 */}
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h3 style={styles.sectionTitle}>건강 정보</h3>
                <FaInfoCircle style={styles.infoIcon} />
              </div>
              
              <div style={styles.formGrid}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <FaRuler style={styles.labelIcon} />
                    키
                  </label>
                  <div style={styles.inputWithUnit}>
                    <input
                      type="number"
                      name="height"
                      value={profileData.height}
                      onChange={handleChange}
                      disabled={!isEditing}
                      style={{
                        ...styles.input,
                        ...(isEditing ? styles.inputEditing : styles.inputDisabled)
                      }}
                      placeholder="170"
                      min="0"
                      max="300"
                    />
                    <span style={styles.unit}>cm</span>
                  </div>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <FaWeight style={styles.labelIcon} />
                    체중
                  </label>
                  <div style={styles.inputWithUnit}>
                    <input
                      type="number"
                      name="weight"
                      value={profileData.weight}
                      onChange={handleChange}
                      disabled={!isEditing}
                      style={{
                        ...styles.input,
                        ...(isEditing ? styles.inputEditing : styles.inputDisabled)
                      }}
                      placeholder="70"
                      min="0"
                      max="500"
                      step="0.1"
                    />
                    <span style={styles.unit}>kg</span>
                  </div>
                  {bmi && bmiStatus && (
                    <span style={{...styles.helpText, color: bmiStatus.color}}>
                      BMI {bmi} - {bmiStatus.text}
                    </span>
                  )}
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>
                    <FaRunning style={styles.labelIcon} />
                    활동 수준
                  </label>
                  <select
                    name="activityLevel"
                    value={profileData.activityLevel}
                    onChange={handleChange}
                    disabled={!isEditing}
                    style={{
                      ...styles.input,
                      ...(isEditing ? styles.inputEditing : styles.inputDisabled)
                    }}
                  >
                    <option value="">선택하세요</option>
                    <option value="SEDENTARY">거의 움직이지 않음</option>
                    <option value="LIGHTLY_ACTIVE">가벼운 활동</option>
                    <option value="MODERATELY_ACTIVE">보통 활동</option>
                    <option value="VERY_ACTIVE">활발한 활동</option>
                    <option value="EXTREMELY_ACTIVE">매우 활발한 활동</option>
                  </select>
                  <span style={styles.helpText}>일상적인 운동 강도를 선택하세요</span>
                </div>
              </div>
            </div>

            {/* 소개 */}
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h3 style={styles.sectionTitle}>자기소개</h3>
                <FaInfoCircle style={styles.infoIcon} />
              </div>
              <textarea
                name="bio"
                value={profileData.bio}
                onChange={handleChange}
                disabled={!isEditing}
                style={{
                  ...styles.textarea,
                  ...(isEditing ? styles.textareaEditing : styles.inputDisabled)
                }}
                placeholder="자신을 소개해주세요..."
                rows="4"
                maxLength="500"
              />
              <span style={styles.helpText}>{profileData.bio?.length || 0} / 500</span>
            </div>

            {/* 버튼 */}
            {isEditing && (
              <div style={styles.buttonGroup}>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={loading}
                  style={{ ...buttonSecondary, ...styles.button }}
                >
                  <FaTimes style={styles.buttonIcon} />
                  취소
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  style={{ ...buttonPrimary, ...styles.button }}
                >
                  <FaSave style={styles.buttonIcon} />
                  {loading ? '저장 중...' : '저장하기'}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: palette.surfaceAlt,
    padding: '24px 20px 60px',
  },
  content: {
    maxWidth: '1000px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    fontSize: '2rem',
    fontWeight: 800,
    color: palette.text,
    marginBottom: '4px',
  },
  subtitle: {
    fontSize: '1rem',
    color: palette.textMuted,
  },
  editButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    fontSize: '15px',
    fontWeight: 600,
  },
  errorMessage: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 18px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '12px',
    color: '#dc2626',
    fontSize: '14px',
    marginBottom: '20px',
    boxShadow: shadow.sm,
  },
  successMessage: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px 18px',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '12px',
    color: '#059669',
    fontSize: '14px',
    marginBottom: '20px',
    boxShadow: shadow.sm,
  },
  messageIcon: {
    fontSize: '18px',
    flexShrink: 0,
  },
  profileCard: {
    backgroundColor: palette.surface,
    borderRadius: '20px',
    padding: '32px',
    boxShadow: shadow.lg,
  },
  profileHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    paddingBottom: '32px',
    marginBottom: '32px',
    borderBottom: `2px solid ${palette.border}`,
  },
  avatarContainer: {
    position: 'relative',
    flexShrink: 0,
  },
  avatar: {
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    background: `linear-gradient(135deg, ${palette.brand} 0%, ${palette.brandDark} 100%)`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: `4px solid ${palette.surface}`,
    boxShadow: shadow.md,
  },
  avatarIcon: {
    fontSize: '48px',
    color: 'white',
  },
  avatarButton: {
    position: 'absolute',
    bottom: '4px',
    right: '4px',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: palette.brand,
    color: 'white',
    border: `3px solid ${palette.surface}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    boxShadow: shadow.md,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: '1.75rem',
    fontWeight: 700,
    color: palette.text,
    marginBottom: '6px',
  },
  userEmail: {
    fontSize: '1rem',
    color: palette.textMuted,
    marginBottom: '12px',
  },
  statsRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  statBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 14px',
    backgroundColor: palette.brandSoft,
    color: palette.brand,
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: 600,
  },
  statIcon: {
    fontSize: '14px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '4px',
  },
  sectionTitle: {
    fontSize: '1.125rem',
    fontWeight: 700,
    color: palette.text,
    margin: 0,
  },
  infoIcon: {
    fontSize: '16px',
    color: palette.textMuted,
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: 600,
    color: palette.text,
  },
  labelIcon: {
    fontSize: '14px',
    color: palette.brand,
  },
  input: {
    padding: '12px 16px',
    border: `2px solid ${palette.border}`,
    borderRadius: '10px',
    fontSize: '15px',
    transition: 'all 0.2s ease',
    outline: 'none',
    backgroundColor: palette.surface,
  },
  inputEditing: {
    border: `2px solid ${palette.brand}`,
    backgroundColor: palette.surface,
  },
  textareaEditing: {
    border: `2px solid ${palette.brand}`,
    backgroundColor: palette.surface,
  },
  inputDisabled: {
    backgroundColor: palette.surfaceAlt,
    color: palette.textMuted,
    cursor: 'not-allowed',
  },
  inputWithUnit: {
    position: 'relative',
  },
  unit: {
    position: 'absolute',
    right: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '14px',
    fontWeight: 600,
    color: palette.textMuted,
    pointerEvents: 'none',
  },
  helpText: {
    fontSize: '12px',
    color: palette.textMuted,
    marginTop: '-4px',
  },
  textarea: {
    padding: '12px 16px',
    border: `2px solid ${palette.border}`,
    borderRadius: '10px',
    fontSize: '15px',
    transition: 'all 0.2s ease',
    outline: 'none',
    backgroundColor: palette.surface,
    fontFamily: 'inherit',
    resize: 'vertical',
    minHeight: '100px',
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    paddingTop: '8px',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 28px',
    fontSize: '15px',
    fontWeight: 600,
  },
  buttonIcon: {
    fontSize: '16px',
  },
};
