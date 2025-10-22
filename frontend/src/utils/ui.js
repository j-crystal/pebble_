// Shared UI design tokens and small helpers for consistent, friendly UI

export const palette = {
  brand: '#6366f1',        // modern indigo
  brandDark: '#4f46e5',
  brandSoft: '#e0e7ff',
  accent: '#f59e0b',       // warm amber
  mint: '#10b981',         // emerald green
  sky: '#06b6d4',          // cyan
  text: '#0f172a',         // slate-900
  textMuted: '#64748b',    // slate-500
  surface: '#ffffff',
  surfaceAlt: '#f8fafc',   // slate-50
  border: '#e2e8f0',       // slate-200
  subtle: '#f1f5f9',       // slate-100
  // Primary scale to support usages like palette.primary[50|100|300|500|600|700]
  primary: {
    50: '#eef2ff',   // indigo-50
    100: '#e0e7ff',  // indigo-100 (aligns with brandSoft)
    300: '#a5b4fc',  // indigo-300
    500: '#6366f1',  // indigo-500 (aligns with brand)
    600: '#4f46e5',  // indigo-600 (aligns with brandDark)
    700: '#4338ca'   // indigo-700
  },
  // Warning scale
  warning: {
    600: '#d97706'   // amber-600
  }
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
};

export const shadow = {
  sm: '0 1px 2px rgba(0,0,0,0.06)',
  md: '0 6px 16px rgba(0,0,0,0.08)',
  lg: '0 16px 40px rgba(0,0,0,0.12)',
};

export function buttonPrimary() {
  return {
    background: `linear-gradient(180deg, ${palette.brand} 0%, ${palette.brandDark} 100%)`,
    color: '#fff',
    padding: '12px 22px',
    borderRadius: radii.md,
    textDecoration: 'none',
    fontWeight: 700,
    boxShadow: shadow.sm,
    transition: 'transform .04s ease, box-shadow .2s ease, background .2s',
  };
}

export function buttonSecondary() {
  return {
    background: palette.surface,
    color: palette.brand,
    border: `1px solid ${palette.border}`,
    padding: '10px 20px',
    borderRadius: radii.md,
    textDecoration: 'none',
    fontWeight: 600,
    boxShadow: shadow.sm,
    transition: 'transform .04s ease, box-shadow .2s ease, background .2s',
  };
}

export const interactive = {
  hoverLift: { transform: 'translateY(-1px)', boxShadow: shadow.md },
  activeTap: { transform: 'translateY(0px) scale(0.99)' },
  focusRing: { outline: `3px solid ${palette.brandSoft}`, outlineOffset: 2 },
};

// 공통 카드 스타일
export const cardStyles = {
  featureCard: {
    background: '#ffffff',
    padding: 20,
    borderRadius: 12,
    textAlign: 'center',
    boxShadow: '0 8px 18px rgba(0,0,0,0.06)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  featureCards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: 20,
    marginBottom: 32,
    alignItems: 'stretch',
  },
  featureHeading: { 
    color: palette.text, 
    margin: 0, 
    fontSize: '1.1rem', 
    fontWeight: 700 
  },
  featureParagraph: { 
    color: palette.textMuted, 
    marginTop: 6, 
    lineHeight: 1.6 
  },
  featureIconLarge: {
    fontSize: '1.6rem',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: 10,
    background: palette.brandSoft,
    color: palette.brand,
  },
};

// 공통 섹션 스타일
export const sectionStyles = {
  section: {
    padding: '80px 20px',
  },
  sectionContent: {
    maxWidth: 980,
    margin: '0 auto',
  },
  sectionTitle: {
    fontSize: '2rem',
    fontWeight: 800,
    marginBottom: 14,
    color: palette.text,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: '1rem',
    color: palette.textMuted,
    marginBottom: 28,
    textAlign: 'center',
  },
  sectionKicker: {
    width: 72,
    height: 6,
    borderRadius: 9999,
    margin: '0 auto 12px',
    background: `linear-gradient(90deg, ${palette.brand} 0%, ${palette.brandDark} 100%)`,
    boxShadow: '0 4px 10px rgba(0,0,0,0.08)'
  },
};

// 공통 헤더 스타일
export const headerStyles = {
  header: {
    padding: '80px 20px',
    background: `linear-gradient(135deg, ${palette.brandSoft} 0%, ${palette.surfaceAlt} 100%)`,
    textAlign: 'center',
  },
  headerKicker: {
    display: 'inline-block',
    padding: '8px 16px',
    backgroundColor: palette.brand,
    color: 'white',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: 600,
    marginBottom: '20px',
  },
  headerTitle: {
    fontSize: '2.5rem',
    fontWeight: 800,
    marginBottom: '20px',
    color: palette.text,
    lineHeight: 1.2,
  },
  headerSubtitle: {
    fontSize: '1.1rem',
    color: palette.textMuted,
    lineHeight: 1.6,
    marginBottom: '32px',
    maxWidth: '600px',
    margin: '0 auto 32px',
  },
  headerButtons: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  headerButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
  },
};
