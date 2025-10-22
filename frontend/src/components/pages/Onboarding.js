import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { palette, buttonPrimary, buttonSecondary, cardStyles } from '../../utils/ui';
import { writeProfile } from '../../utils/healthDataClient';
import { FaCheck } from 'react-icons/fa';

export default function Onboarding() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    age: '',
    height: '',
    weight: '',
    gender: 'unspecified',
    activityLevel: 'normal'
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    writeProfile({
      age: form.age ? parseInt(form.age, 10) : undefined,
      height: form.height ? parseFloat(form.height) : undefined,
      weight: form.weight ? parseFloat(form.weight) : undefined,
      gender: form.gender,
      activityLevel: form.activityLevel
    });
    setSaving(false);
    navigate('/home');
  };

  const styles = {
    container: { maxWidth: 860, margin: '0 auto', padding: '24px 20px 40px 20px' },
    card: { ...cardStyles, padding: 24 },
    title: { fontSize: 22, fontWeight: 700, margin: '0 0 8px 0', color: palette.text },
    sub: { color: palette.textMuted, marginBottom: 18 },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
    label: { fontSize: 13, fontWeight: 700, marginBottom: 6, color: palette.text },
    input: { width: '100%', padding: '12px 14px', border: `2px solid ${palette.border}`, borderRadius: 10 },
    row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
    actions: { marginTop: 20, display: 'flex', gap: 12, justifyContent: 'flex-end' },
    primary: { ...buttonPrimary, display: 'flex', gap: 8, alignItems: 'center' },
    secondary: { ...buttonSecondary }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>기본 건강 정보</h1>
        <p style={styles.sub}>초기 기준값을 입력하면 목표/점수 계산의 정확도가 높아집니다. (언제든 마이페이지에서 수정 가능)</p>
        <div style={styles.grid}>
          <div>
            <label style={styles.label}>나이</label>
            <input style={styles.input} type="number" min="1" value={form.age} onChange={handleChange('age')} />
          </div>
          <div>
            <label style={styles.label}>성별</label>
            <select style={styles.input} value={form.gender} onChange={handleChange('gender')}>
              <option value="unspecified">미지정</option>
              <option value="female">여성</option>
              <option value="male">남성</option>
            </select>
          </div>
          <div>
            <label style={styles.label}>키 (cm)</label>
            <input style={styles.input} type="number" step="0.1" value={form.height} onChange={handleChange('height')} />
          </div>
          <div>
            <label style={styles.label}>몸무게 (kg)</label>
            <input style={styles.input} type="number" step="0.1" value={form.weight} onChange={handleChange('weight')} />
          </div>
          <div>
            <label style={styles.label}>활동량</label>
            <select style={styles.input} value={form.activityLevel} onChange={handleChange('activityLevel')}>
              <option value="low">낮음</option>
              <option value="normal">보통</option>
              <option value="high">높음</option>
            </select>
          </div>
        </div>
        <div style={styles.actions}>
          <button style={styles.secondary} onClick={() => navigate('/home')}>건너뛰기</button>
          <button style={styles.primary} onClick={handleSave} disabled={saving}><FaCheck /> {saving ? '저장 중...' : '저장하고 시작하기'}</button>
        </div>
      </div>
    </div>
  );
}


