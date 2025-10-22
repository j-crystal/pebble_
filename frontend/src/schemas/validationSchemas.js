import { z } from 'zod';

// 공통 검증 스키마
export const emailSchema = z
  .string()
  .min(1, '이메일을 입력해주세요')
  .email('올바른 이메일 형식이 아닙니다');

export const passwordSchema = z
  .string()
  .min(8, '비밀번호는 최소 8자 이상이어야 합니다')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
    '비밀번호는 대문자, 소문자, 숫자, 특수문자를 포함해야 합니다');

export const phoneSchema = z
  .string()
  .min(1, '전화번호를 입력해주세요')
  .regex(/^010-\d{4}-\d{4}$/, '올바른 전화번호 형식이 아닙니다 (010-0000-0000)');

export const nameSchema = z
  .string()
  .min(1, '이름을 입력해주세요')
  .min(2, '이름은 최소 2자 이상이어야 합니다')
  .max(20, '이름은 최대 20자까지 입력 가능합니다');

// 로그인 스키마
export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, '비밀번호를 입력해주세요')
});

// 회원가입 스키마
export const signUpSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, '비밀번호 확인을 입력해주세요'),
  birthDate: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  height: z.string()
    .optional()
    .refine((val) => !val || (parseFloat(val) >= 100 && parseFloat(val) <= 250), 
      '키는 100cm~250cm 사이여야 합니다'),
  weight: z.string()
    .optional()
    .refine((val) => !val || (parseFloat(val) >= 30 && parseFloat(val) <= 200), 
      '몸무게는 30kg~200kg 사이여야 합니다'),
  activityLevel: z.enum(['SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'VERY_ACTIVE']).optional(),
  twoFactorEnabled: z.boolean().default(false)
}).refine((data) => data.password === data.confirmPassword, {
  message: '비밀번호가 일치하지 않습니다',
  path: ['confirmPassword']
});

// 비밀번호 재설정 스키마
export const resetPasswordSchema = z.object({
  email: emailSchema,
  newPassword: passwordSchema,
  confirmPassword: z.string().min(1, '비밀번호 확인을 입력해주세요')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: '비밀번호가 일치하지 않습니다',
  path: ['confirmPassword']
});

// 프로필 업데이트 스키마
export const profileUpdateSchema = z.object({
  name: nameSchema.optional(),
  phone: phoneSchema.optional(),
  birthDate: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  height: z.number()
    .min(100, '키는 최소 100cm 이상이어야 합니다')
    .max(250, '키는 최대 250cm까지 입력 가능합니다')
    .optional(),
  weight: z.number()
    .min(30, '몸무게는 최소 30kg 이상이어야 합니다')
    .max(200, '몸무게는 최대 200kg까지 입력 가능합니다')
    .optional(),
  activityLevel: z.enum(['SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'VERY_ACTIVE']).optional(),
  bio: z.string().max(500, '자기소개는 최대 500자까지 입력 가능합니다').optional()
});

// 건강 데이터 입력 스키마
export const healthDataSchema = z.object({
  weight: z.number()
    .min(30, '몸무게는 최소 30kg 이상이어야 합니다')
    .max(200, '몸무게는 최대 200kg까지 입력 가능합니다'),
  bloodPressureSystolic: z.number()
    .min(80, '수축기 혈압은 최소 80mmHg 이상이어야 합니다')
    .max(200, '수축기 혈압은 최대 200mmHg까지 입력 가능합니다')
    .optional(),
  bloodPressureDiastolic: z.number()
    .min(50, '이완기 혈압은 최소 50mmHg 이상이어야 합니다')
    .max(120, '이완기 혈압은 최대 120mmHg까지 입력 가능합니다')
    .optional(),
  heartRate: z.number()
    .min(40, '심박수는 최소 40bpm 이상이어야 합니다')
    .max(200, '심박수는 최대 200bpm까지 입력 가능합니다')
    .optional(),
  sleepHours: z.number()
    .min(0, '수면 시간은 0시간 이상이어야 합니다')
    .max(24, '수면 시간은 24시간 이하여야 합니다')
    .optional(),
  mood: z.enum(['VERY_HAPPY', 'HAPPY', 'NEUTRAL', 'SAD', 'VERY_SAD']).optional(),
  stressLevel: z.enum(['VERY_LOW', 'LOW', 'MODERATE', 'HIGH', 'VERY_HIGH']).optional(),
  energyLevel: z.enum(['VERY_LOW', 'LOW', 'MODERATE', 'HIGH', 'VERY_HIGH']).optional(),
  notes: z.string().max(1000, '메모는 최대 1000자까지 입력 가능합니다').optional()
});

// 목표 설정 스키마
export const goalSchema = z.object({
  type: z.enum(['WEIGHT_LOSS', 'WEIGHT_GAIN', 'MAINTENANCE', 'FITNESS', 'HEALTH']),
  targetValue: z.number().min(0, '목표값은 0 이상이어야 합니다'),
  targetDate: z.string().min(1, '목표 날짜를 선택해주세요'),
  description: z.string().max(500, '설명은 최대 500자까지 입력 가능합니다').optional()
});

// 이메일 인증 스키마
export const emailVerificationSchema = z.object({
  email: emailSchema,
  code: z.string()
    .min(1, '인증 코드를 입력해주세요')
    .length(6, '인증 코드는 6자리여야 합니다')
    .regex(/^\d{6}$/, '인증 코드는 숫자 6자리여야 합니다')
});

// 전화번호 인증 스키마
export const phoneVerificationSchema = z.object({
  phone: phoneSchema,
  code: z.string()
    .min(1, '인증 코드를 입력해주세요')
    .length(6, '인증 코드는 6자리여야 합니다')
    .regex(/^\d{6}$/, '인증 코드는 숫자 6자리여야 합니다')
});

// 기본값 생성 함수들
export const getDefaultSignInValues = () => ({
  email: '',
  password: ''
});

export const getDefaultSignUpValues = () => ({
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  birthDate: '',
  gender: 'OTHER',
  height: '170',
  weight: '70',
  activityLevel: 'MODERATE',
  twoFactorEnabled: false
});

export const getDefaultProfileUpdateValues = () => ({
  name: '',
  phone: '',
  birthDate: '',
  gender: 'OTHER',
  height: 170,
  weight: 70,
  activityLevel: 'MODERATE',
  bio: ''
});

export const getDefaultHealthDataValues = () => ({
  weight: 70,
  bloodPressureSystolic: undefined,
  bloodPressureDiastolic: undefined,
  heartRate: undefined,
  sleepHours: undefined,
  mood: undefined,
  stressLevel: undefined,
  energyLevel: undefined,
  notes: ''
});

export const getDefaultGoalValues = () => ({
  type: 'MAINTENANCE',
  targetValue: 0,
  targetDate: '',
  description: ''
});
