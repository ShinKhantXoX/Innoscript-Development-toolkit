// InnoScript Portal Auth Service
// Uses localStorage for auth state and session management

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: string;
  avatar?: string;
  createdAt: string;
  lastLogin?: string;
}

export interface AuthSession {
  user: User;
  token: string;
  expiresAt: number;
}

const AUTH_STORAGE_KEY = 'innoscript_auth_session';
const USERS_STORAGE_KEY = 'innoscript_users_db';

// Seed default admin user on init
const DEFAULT_USERS: User[] = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@innoscript.dev',
    fullName: 'Portal Administrator',
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    username: 'developer',
    email: 'dev@innoscript.dev',
    fullName: 'Dev Engineer',
    role: 'developer',
    createdAt: new Date().toISOString(),
  },
];

// Simulated password hash (in production use bcrypt)
const DEFAULT_PASSWORDS: Record<string, string> = {
  '1': 'Admin@1234',
  '2': 'Dev@1234',
};

function initUsersDb(): void {
  const existing = localStorage.getItem(USERS_STORAGE_KEY);
  if (!existing) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify({
      users: DEFAULT_USERS,
      passwords: DEFAULT_PASSWORDS,
    }));
  }
}

function getUsersDb(): { users: User[]; passwords: Record<string, string> } {
  initUsersDb();
  const data = localStorage.getItem(USERS_STORAGE_KEY);
  return data ? JSON.parse(data) : { users: [], passwords: {} };
}

function generateToken(userId: string): string {
  const random = Math.random().toString(36).substring(2);
  const timestamp = Date.now().toString(36);
  return `innoscript_${userId}_${timestamp}_${random}`;
}

export const authService = {
  login(usernameOrEmail: string, password: string): { success: boolean; user?: User; token?: string; error?: string } {
    const db = getUsersDb();
    const user = db.users.find(
      (u) => u.username === usernameOrEmail || u.email === usernameOrEmail
    );

    if (!user) {
      return { success: false, error: 'Invalid credentials. User not found.' };
    }

    const storedPassword = db.passwords[user.id];
    if (storedPassword !== password) {
      return { success: false, error: 'Invalid credentials. Wrong password.' };
    }

    const token = generateToken(user.id);
    const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

    // Update last login
    const updatedUsers = db.users.map((u) =>
      u.id === user.id ? { ...u, lastLogin: new Date().toISOString() } : u
    );
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify({ ...db, users: updatedUsers }));

    const session: AuthSession = {
      user: { ...user, lastLogin: new Date().toISOString() },
      token,
      expiresAt,
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));

    return { success: true, user: session.user, token };
  },

  logout(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  },

  getCurrentSession(): AuthSession | null {
    const data = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!data) return null;

    const session: AuthSession = JSON.parse(data);
    if (Date.now() > session.expiresAt) {
      this.logout();
      return null;
    }
    return session;
  },

  isAuthenticated(): boolean {
    return this.getCurrentSession() !== null;
  },

  loginWithGoogle(): { success: boolean; user?: User; token?: string } {
    // Simulated Google OAuth — creates a persisted session for a Google user
    const googleUser: User = {
      id: 'google_' + Date.now().toString(36),
      username: 'google_user',
      email: 'user@gmail.com',
      fullName: 'Google User',
      role: 'developer',
      avatar: 'https://lh3.googleusercontent.com/a/default-photo',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };

    const token = generateToken(googleUser.id);
    const expiresAt = Date.now() + 24 * 60 * 60 * 1000;

    const session: AuthSession = { user: googleUser, token, expiresAt };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));

    return { success: true, user: googleUser, token };
  },
};