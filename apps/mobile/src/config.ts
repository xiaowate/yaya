import {Platform} from 'react-native';

const defaultBaseUrl =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:3000/v1'
    : 'http://localhost:3000/v1';

export const API_BASE_URL = defaultBaseUrl;
