import { useState, useCallback } from 'react';

export const useFormValidation = (initialValues, validationRules) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = useCallback((name, value) => {
    const rule = validationRules[name];
    if (!rule) return '';

    // Required validation
    if (rule.required && (!value || value.toString().trim() === '')) {
      return rule.required;
    }

    // Email validation
    if (rule.email && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return rule.email;
      }
    }

    // Phone validation
    if (rule.phone && value) {
      const phoneRegex = /^[0-9-+\s()]+$/;
      if (!phoneRegex.test(value)) {
        return rule.phone;
      }
    }

    // Min length validation
    if (typeof rule.minLength === 'number' && value && value.length < rule.minLength) {
      return rule.minLengthMessage || `최소 ${rule.minLength}자 이상이어야 합니다`;
    }

    // Max length validation
    if (typeof rule.maxLength === 'number' && value && value.length > rule.maxLength) {
      return rule.maxLengthMessage || `최대 ${rule.maxLength}자를 초과할 수 없습니다`;
    }

    // Pattern validation
    if (rule.pattern && value) {
      const regex = new RegExp(rule.pattern);
      if (!regex.test(value)) {
        return rule.patternMessage || '형식이 올바르지 않습니다';
      }
    }

    // Custom validation
    if (rule.custom && value) {
      const customError = rule.custom(value, values);
      if (customError && customError !== '') {
        return customError;
      }
    }

    return '';
  }, [validationRules, values]);

  const validateForm = useCallback(() => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validationRules).forEach(field => {
      const error = validateField(field, values[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [values, validateField, validationRules]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setValues(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    const error = validateField(name, values[name]);
    setErrors(prev => ({ ...prev, [name]: error }));
  }, [validateField, values]);

  const handleSubmit = useCallback((onSubmit) => {
    return (e) => {
      e.preventDefault();
      setTouched(
        Object.keys(validationRules).reduce((acc, key) => ({ ...acc, [key]: true }), {})
      );
      
      if (validateForm()) {
        onSubmit(values);
      }
    };
  }, [validateForm, values, validationRules]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    validateField,
    validateForm,
    reset,
    isValid: Object.keys(errors).length === 0 || Object.values(errors).every(error => error === '')
  };
};
