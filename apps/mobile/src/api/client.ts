import {API_BASE_URL} from '../config';

type HttpMethod = 'GET' | 'POST' | 'PATCH';

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  accessToken?: string | null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.accessToken
        ? {Authorization: `Bearer ${options.accessToken}`}
        : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || '请求失败');
  }

  return (await response.json()) as T;
}
