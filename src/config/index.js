import {API_BASE_URL} from '@env';

const Config = {
  API_BASE_URL: API_BASE_URL || 'http://192.168.1.100:5000',
  API_TIMEOUT: 30000,
  MAX_AUDIO_SIZE_MB: 100,
  MAX_IMAGE_SIZE_MB: 5,
};

export default Config;
