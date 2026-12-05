export type UserRole = 'user' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: UserRole;
  avatar: string;
  bio: string;
  createdAt: string;
  favorites: string[];
  passwordHash: string;
}

export interface PublicUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: UserRole;
  avatar: string;
  bio: string;
  createdAt: string;
  favorites: string[];
}

export const USERS_STORAGE_KEY = 'artsy_users_v2';
export const SESSION_STORAGE_KEY = 'artsy_session_v2';
export const GUEST_LIKES_KEY = 'artsy_guest_likes_v2';

export const CURATED_AVATARS = [
  {
    id: 'pre_ninia',
    name: 'پریِ نینیا',
    url: '/assets/aistudio/image_82daf650.png',
    tag: 'سازنده آرت‌زی'
  },
  {
    id: 'mona_lisa',
    name: 'بانو مونالیزا',
    url: '/assets/artworks/mona_lisa.jpg',
    tag: 'لئوناردو داوینچی'
  },
  {
    id: 'pearl_earring',
    name: 'دختر با گوشواره مروارید',
    url: '/assets/artworks/pearl_earring.jpg',
    tag: 'یوهانس ورمیر'
  },
  {
    id: 'van_gogh',
    name: 'وینسنت ون گوگ',
    url: '/assets/artists/van_gogh.jpg',
    tag: 'پست امپرسیونیسم'
  },
  {
    id: 'kahlo',
    name: 'فریدا کالو',
    url: '/assets/artists/kahlo.jpg',
    tag: 'سوررئالیسم'
  },
  {
    id: 'son_of_man',
    name: 'پسر انسان',
    url: '/assets/artworks/son_of_man.jpg',
    tag: 'رنه مگریت'
  }
];

/**
 * Sanitizes text input to remove HTML tags, script injection, and trim to max length.
 */
export function sanitizeInput(input: string, maxLength = 250): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<[^>]*>?/gm, '') // Remove HTML tags
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // Remove control characters
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates standard email address format.
 */
export function isValidEmail(email: string): boolean {
  if (!email || email.length > 100) return false;
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(email.trim());
}

/**
 * Validates username (Persian, English alphanumeric, underscore, 3-30 chars).
 */
export function isValidUsername(username: string): boolean {
  const sanitized = sanitizeInput(username);
  if (sanitized.length < 3 || sanitized.length > 30) return false;
  // Disallow purely special characters
  return !/^[._-]+$/.test(sanitized);
}

/**
 * Cryptographic SHA-256 password hash using Web Crypto API.
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + ':artsy_secure_salt_2026');
  const subtle =
    typeof window !== 'undefined' && window.crypto?.subtle
      ? window.crypto.subtle
      : globalThis.crypto.subtle;
  const hashBuffer = await subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeLocalStorageGet(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeLocalStorageSet(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // LocalStorage quota or blocked
  }
}

export function getStoredUsers(): UserProfile[] {
  const raw = safeLocalStorageGet(USERS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setStoredUsers(users: UserProfile[]): void {
  safeLocalStorageSet(USERS_STORAGE_KEY, JSON.stringify(users));
}

export function getCurrentSessionId(): string | null {
  return safeLocalStorageGet(SESSION_STORAGE_KEY);
}

export function setCurrentSessionId(userId: string | null): void {
  if (!userId) {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  } else {
    safeLocalStorageSet(SESSION_STORAGE_KEY, userId);
  }
}

export function getGuestLikes(): string[] {
  const raw = safeLocalStorageGet(GUEST_LIKES_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setGuestLikes(likes: string[]): void {
  safeLocalStorageSet(GUEST_LIKES_KEY, JSON.stringify(likes));
}

export function toPublicUser(user: UserProfile): PublicUser {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.displayName,
    role: user.role === 'admin' ? 'admin' : 'user',
    avatar: user.avatar,
    bio: user.bio,
    createdAt: user.createdAt,
    favorites: [...user.favorites]
  };
}

export function getCurrentUser(): PublicUser | null {
  const sessionId = getCurrentSessionId();
  if (!sessionId) return null;
  const users = getStoredUsers();
  const found = users.find((u) => u.id === sessionId);
  if (!found) return null;
  return toPublicUser(found);
}

export interface RegisterParams {
  email: string;
  username: string;
  displayName?: string;
  password: string;
  avatar?: string;
}

/**
 * Registers a new user account.
 * Strict Role Separation: Role is ALWAYS forced to 'user'.
 */
export async function registerUser(
  params: RegisterParams
): Promise<{ success: boolean; error?: string; user?: PublicUser }> {
  const email = sanitizeInput(params.email).toLowerCase();
  const username = sanitizeInput(params.username);
  const displayName = sanitizeInput(params.displayName || '') || username;
  const password = params.password || '';

  if (!isValidEmail(email)) {
    return { success: false, error: 'نشانی ایمیل وارد شده نامعتبر است.' };
  }
  if (!isValidUsername(username)) {
    return {
      success: false,
      error: 'نام کاربری باید بین ۳ تا ۳۰ نویسه و بدون نشانه‌های خاص غیرمجاز باشد.'
    };
  }
  if (password.length < 6) {
    return { success: false, error: 'رمز عبور باید حداقل ۶ نویسه داشته باشد.' };
  }

  const users = getStoredUsers();
  const emailExists = users.some((u) => u.email.toLowerCase() === email);
  if (emailExists) {
    return { success: false, error: 'این نشانی ایمیل قبلاً در سامانه ثبت شده است.' };
  }

  const usernameExists = users.some((u) => u.username.toLowerCase() === username.toLowerCase());
  if (usernameExists) {
    return { success: false, error: 'این نام کاربری قبلاً توسط کاربر دیگری انتخاب شده است.' };
  }

  const passwordHash = await hashPassword(password);
  const guestLikes = getGuestLikes();

  const newUser: UserProfile = {
    id: 'user_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
    email,
    username,
    displayName,
    role: 'user', // STRICT: always regular user
    avatar: params.avatar || CURATED_AVATARS[0].url,
    bio: 'علاقه‌مند به هنر و تاریخ نقاشی در آرت‌زی',
    createdAt: new Date().toISOString(),
    favorites: Array.from(new Set(guestLikes)),
    passwordHash
  };

  users.push(newUser);
  setStoredUsers(users);
  setCurrentSessionId(newUser.id);
  setGuestLikes([]);

  return { success: true, user: toPublicUser(newUser) };
}

/**
 * Signs in an existing user with email or username.
 */
export async function loginUser(
  identifier: string,
  password: string
): Promise<{ success: boolean; error?: string; user?: PublicUser }> {
  const sanitizedIdentifier = sanitizeInput(identifier).toLowerCase();
  if (!sanitizedIdentifier || !password) {
    return { success: false, error: 'لطفاً نام کاربری/ایمیل و رمز عبور را وارد کنید.' };
  }

  const users = getStoredUsers();
  const user = users.find(
    (u) =>
      u.email.toLowerCase() === sanitizedIdentifier ||
      u.username.toLowerCase() === sanitizedIdentifier
  );

  if (!user) {
    return { success: false, error: 'کاربری با این مشخصات یافت نشد.' };
  }

  const passwordHash = await hashPassword(password);
  if (user.passwordHash !== passwordHash) {
    return { success: false, error: 'رمز عبور وارد شده نادرست است.' };
  }

  // Merge any guest likes
  const guestLikes = getGuestLikes();
  if (guestLikes.length > 0) {
    user.favorites = Array.from(new Set([...user.favorites, ...guestLikes]));
    setStoredUsers(users);
    setGuestLikes([]);
  }

  setCurrentSessionId(user.id);
  return { success: true, user: toPublicUser(user) };
}

/**
 * Logs out the active user.
 */
export function logoutUser(): void {
  setCurrentSessionId(null);
}

/**
 * Updates editable profile fields.
 * Strict Role Separation: Role cannot be modified through this function.
 */
export function updateUserProfile(
  userId: string,
  updates: { displayName?: string; bio?: string; avatar?: string }
): { success: boolean; error?: string; user?: PublicUser } {
  const users = getStoredUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { success: false, error: 'کاربر مورد نظر یافت نشد.' };
  }

  const current = users[idx];

  if (updates.displayName !== undefined) {
    const cleanName = sanitizeInput(updates.displayName, 40);
    if (!cleanName) {
      return { success: false, error: 'نام نمایشی نمی‌تواند خالی باشد.' };
    }
    current.displayName = cleanName;
  }

  if (updates.bio !== undefined) {
    current.bio = sanitizeInput(updates.bio, 200);
  }

  if (updates.avatar !== undefined && updates.avatar.trim()) {
    current.avatar = updates.avatar.trim();
  }

  users[idx] = current;
  setStoredUsers(users);

  return { success: true, user: toPublicUser(current) };
}

/**
 * Toggles like on an artwork for current user or guest.
 */
export function toggleFavoriteArtwork(
  artworkId: string,
  currentUser: PublicUser | null
): { favorites: string[]; isLiked: boolean } {
  if (!artworkId) return { favorites: [], isLiked: false };

  if (currentUser) {
    const users = getStoredUsers();
    const idx = users.findIndex((u) => u.id === currentUser.id);
    if (idx !== -1) {
      const user = users[idx];
      const has = user.favorites.includes(artworkId);
      if (has) {
        user.favorites = user.favorites.filter((id) => id !== artworkId);
      } else {
        user.favorites.push(artworkId);
      }
      users[idx] = user;
      setStoredUsers(users);
      return { favorites: user.favorites, isLiked: !has };
    }
  }

  // Guest like handling
  const guest = getGuestLikes();
  const has = guest.includes(artworkId);
  const next = has ? guest.filter((id) => id !== artworkId) : [...guest, artworkId];
  setGuestLikes(next);
  return { favorites: next, isLiked: !has };
}

/**
 * Checks if an artwork is liked by current user or guest.
 */
export function isArtworkLiked(
  artworkId: string,
  currentUser: PublicUser | null,
  guestLikes: string[] = []
): boolean {
  if (!artworkId) return false;
  if (currentUser) {
    return currentUser.favorites.includes(artworkId);
  }
  return guestLikes.includes(artworkId);
}

/**
 * Strict role check: returns true ONLY if user is logged in with admin role.
 */
export function isAdmin(user: PublicUser | null): boolean {
  return Boolean(user && user.role === 'admin');
}
