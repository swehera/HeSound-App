import {useSelector, useDispatch} from 'react-redux';
import {loginUser, logoutUser, registerUser, clearError} from '@redux/slices/authSlice';
import {ROLES} from '@utils/constants';

const useAuth = () => {
  const dispatch = useDispatch();
  const {user, isAuthenticated, loading, error} = useSelector(s => s.auth);

  return {
    user,
    isAuthenticated,
    loading,
    error,
    isAdmin: user?.role === ROLES.ADMIN,
    isCreator: user?.role === ROLES.CREATOR,
    isUser: user?.role === ROLES.USER,
    login: (creds) => dispatch(loginUser(creds)),
    register: (data) => dispatch(registerUser(data)),
    logout: () => dispatch(logoutUser()),
    clearError: () => dispatch(clearError()),
  };
};

export default useAuth;
