import AsyncStorage from '@react-native-async-storage/async-storage';
import {STORAGE_KEYS} from './constants';

export const saveTokens = async (accessToken, refreshToken) => {
  await AsyncStorage.multiSet([
    [STORAGE_KEYS.ACCESS_TOKEN, accessToken],
    [STORAGE_KEYS.REFRESH_TOKEN, refreshToken],
  ]);
};

export const getAccessToken = () => AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
export const getRefreshToken = () => AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

export const clearTokens = async () => {
  await AsyncStorage.multiRemove([
    STORAGE_KEYS.ACCESS_TOKEN,
    STORAGE_KEYS.REFRESH_TOKEN,
  ]);
};

export const saveUser = (user) =>
  AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

export const getUser = async () => {
  const u = await AsyncStorage.getItem(STORAGE_KEYS.USER);
  return u ? JSON.parse(u) : null;
};

export const clearAll = () => AsyncStorage.clear();

export default {saveTokens, getAccessToken, getRefreshToken, clearTokens, saveUser, getUser, clearAll};
