
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  age?: number;
  occupation?: string;
  interests?: string[];
  role: 'admin' | 'member';
  join_date: string;
}

export interface FinancialData {
  id: string;
  type: 'ganesh_chanda' | 'marriage_gold';
  current_amount?: number;
  target_amount?: number;
  total_fund?: number;
  contributors?: number;
  total_members?: number;
  recent_support?: number;
  last_recipient?: string;
}

export interface MediaFile {
  id: string;
  filename: string;
  file_type: 'image' | 'video';
  file_size?: number;
  description?: string;
  uploaded_by?: string;
  uploaded_at: string;
}

export type FundType = 'ganesh_chanda' | 'marriage_gold';

export interface Contribution {
  id: string;
  user_id: string;
  user_name: string;
  fund_type: FundType;
  amount: number;
  created_at: string;
}

export interface ContributionSummary {
  contributions: Contribution[];
  perPerson: { user_id: string; user_name: string; fund_type: FundType; amount: number }[];
  totals: Record<FundType, number>;
}

export type NewUser = Omit<User, 'id'> & { password: string };

// Talks to the local SQLite API server (see server/). The session token lives in sessionStorage.
const TOKEN_KEY = 'vyh_token';

const request = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const headers = new Headers(init.headers);
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string') headers.set('Content-Type', 'application/json');
  const unreachable = 'Cannot reach the server. Start it with "npm run dev" (the API must be running).';
  let response: Response;
  try {
    response = await fetch(path, { ...init, headers });
  } catch {
    throw new Error(unreachable);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    if (!body.error && response.status >= 500) throw new Error(unreachable);
    throw new Error(body.error || `Request failed (${response.status})`);
  }
  return response.status === 204 ? (undefined as T) : response.json();
};

const send = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });

export const mediaUrl = (file: Pick<MediaFile, 'filename'>): string => `/uploads/${encodeURIComponent(file.filename)}`;

// Auth
export const login = async (email: string, password: string): Promise<User | null> => {
  try {
    const { user, token } = await request<{ user: User; token: string }>('/api/login', send('POST', { email, password }));
    sessionStorage.setItem(TOKEN_KEY, token);
    return user;
  } catch (error) {
    if (error instanceof Error && error.message === 'Invalid email or password') return null;
    throw error;
  }
};

export const createUser = async (userData: NewUser): Promise<User> => {
  const { user, token } = await request<{ user: User; token: string }>('/api/register', send('POST', userData));
  sessionStorage.setItem(TOKEN_KEY, token);
  return user;
};

export const logout = (): void => sessionStorage.removeItem(TOKEN_KEY);

// User operations
export const getUsers = (): Promise<User[]> => request<User[]>('/api/users');

export const getUserByEmail = async (email: string): Promise<User | null> =>
  (await getUsers()).find(user => user.email === email) ?? null;

export const deleteUser = (userId: string): Promise<void> =>
  request<void>(`/api/users/${encodeURIComponent(userId)}`, { method: 'DELETE' });

// Financial data operations
export const getFinancialData = (): Promise<FinancialData[]> => request<FinancialData[]>('/api/funds');

export const updateFinancialData = (type: FundType, updates: Partial<FinancialData>): Promise<void> =>
  request<void>(`/api/funds/${type}`, send('PATCH', updates));

// Contributions (admin only)
export const getContributions = (): Promise<ContributionSummary> => request<ContributionSummary>('/api/contributions');

export const addContribution = (userId: string, fundType: FundType, amount: number): Promise<Contribution> =>
  request<Contribution>('/api/contributions', send('POST', { user_id: userId, fund_type: fundType, amount }));

// Media file operations
export const getMediaFiles = (): Promise<MediaFile[]> => request<MediaFile[]>('/api/media');

export const uploadMediaFile = (file: File, description?: string): Promise<MediaFile> => {
  const form = new FormData();
  form.append('file', file);
  if (description) form.append('description', description);
  return request<MediaFile>('/api/media', { method: 'POST', body: form });
};
