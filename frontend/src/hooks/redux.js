import { useDispatch, useSelector } from 'react-redux';

// Typed hooks for better TypeScript-like experience
export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;

// Custom hooks for specific slices
export const useAuth = () => {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(state => state.auth);
  
  return {
    ...auth,
    dispatch
  };
};

export const useHealth = () => {
  const dispatch = useAppDispatch();
  const health = useAppSelector(state => state.health);
  
  return {
    ...health,
    dispatch
  };
};

export const useUI = () => {
  const dispatch = useAppDispatch();
  const ui = useAppSelector(state => state.ui);
  
  return {
    ...ui,
    dispatch
  };
};



