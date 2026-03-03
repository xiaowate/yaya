import {create} from 'zustand';
import {LoginResponse} from '../types/api';

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  userProfile: LoginResponse['userProfile'] | null;
  setAuth: (payload: LoginResponse) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>(set => ({
  accessToken: null,
  refreshToken: null,
  userProfile: null,
  setAuth: payload =>
    set({
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      userProfile: payload.userProfile,
    }),
  logout: () =>
    set({
      accessToken: null,
      refreshToken: null,
      userProfile: null,
    }),
}));
