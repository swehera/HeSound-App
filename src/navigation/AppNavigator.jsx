import React, {useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {useSelector, useDispatch} from 'react-redux';
import {View, ActivityIndicator} from 'react-native';
import AuthNavigator from './AuthNavigator';
import TabNavigator from './TabNavigator';
import {COLORS} from '@styles/theme';
import {getAccessToken} from '@utils/storage';
import {setCredentials, setInitialized} from '@redux/slices/authSlice';
import authService from '@services/authService';

const AppNavigator = () => {
  const dispatch = useDispatch();
  const {isAuthenticated, initialized} = useSelector(s => s.auth);

  useEffect(() => {
    bootstrapApp();
  }, []);

  const bootstrapApp = async () => {
    try {
      const token = await getAccessToken();
      if (token) {
        const res = await authService.getMe();
        const user = res.data.data;
        dispatch(setCredentials({user, accessToken: token}));
      }
    } catch {
      // token invalid or expired — stay on auth
    } finally {
      dispatch(setInitialized());
    }
  };

  if (!initialized) {
    return (
      <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background}}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <TabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

export default AppNavigator;
