import { useState, useRef, type ChangeEvent } from 'react';
import {
  Heart,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  Upload,
  User as UserIcon,
  X,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { ARTWORKS } from '../data/artworks';
import {
  CURATED_AVATARS,
  getStoredUsers,
  loginUser,
  logoutUser,
  registerUser,
  sanitizeInput,
  toPublicUser,
  updateUserProfile,
  type PublicUser
} from '../utils/auth';
import { soundEngine } from '../utils/soundEngine';
import { toPersianDigits } from '../utils/gameLogic';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: PublicUser | null;
  onUserChange: (user: PublicUser | null) => void;
  onSelectArtwork: (artworkId: string) => void;
  onToggleLike: (artworkId: string) => void;
  initialTab?: 'signin' | 'signup' | 'profile' | 'favorites';
}

export function AuthModal({
  open,
  onClose,
  currentUser,
  onUserChange,
  onSelectArtwork,
  onToggleLike,
  initialTab = 'signin'
}: AuthModalProps) {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>(
    initialTab === 'signup' ? 'signup' : 'signin'
  );
  const [profileTab, setProfileTab] = useState<'favorites' | 'edit' | 'admin'>(
    initialTab === 'favorites' ? 'favorites' : 'favorites'
  );

  // Sign In form fields
  const [signInIdentifier, setSignInIdentifier] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Sign Up form fields
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpUsername, setSignUpUsername] = useState('');
  const [signUpDisplayName, setSignUpDisplayName] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpAvatar, setSignUpAvatar] = useState(CURATED_AVATARS[0].url);

  // Edit Profile form fields
  const [editDisplayName, setEditDisplayName] = useState(currentUser?.displayName || '');
  const [editBio, setEditBio] = useState(currentUser?.bio || '');
  const [editAvatar, setEditAvatar] = useState(currentUser?.avatar || CURATED_AVATARS[0].url);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);
    soundEngine.playTap();

    try {
      const res = await loginUser(signInIdentifier, signInPassword);
      if (res.success && res.user) {
        onUserChange(res.user);
        setEditDisplayName(res.user.displayName);
        setEditBio(res.user.bio);
        setEditAvatar(res.user.avatar);
        soundEngine.playCelebration();
      } else {
        soundEngine.playWrong();
        setErrorMessage(res.error || 'خطایی در ورود به حساب رخ داد.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);
    soundEngine.playTap();

    try {
      const res = await registerUser({
        email: signUpEmail,
        username: signUpUsername,
        displayName: signUpDisplayName,
        password: signUpPassword,
        avatar: signUpAvatar
      });

      if (res.success && res.user) {
        onUserChange(res.user);
        setEditDisplayName(res.user.displayName);
        setEditBio(res.user.bio);
        setEditAvatar(res.user.avatar);
        soundEngine.playCelebration();
      } else {
        soundEngine.playWrong();
        setErrorMessage(res.error || 'خطایی در ایجاد حساب کاربری رخ داد.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    soundEngine.playTap();

    const res = updateUserProfile(currentUser.id, {
      displayName: editDisplayName,
      bio: editBio,
      avatar: editAvatar
    });

    if (res.success && res.user) {
      onUserChange(res.user);
      setSuccessMessage('اطلاعات کاربری با موفقیت به‌روزرسانی شد.');
      setTimeout(() => setSuccessMessage(null), 3500);
    } else {
      soundEngine.playWrong();
      setErrorMessage(res.error || 'خطایی در به‌روزرسانی پروفایل رخ داد.');
    }
  };

  const handleSignOut = () => {
    soundEngine.playTap();
    logoutUser();
    onUserChange(null);
    setAuthMode('signin');
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('لطفاً یک فایل تصویری معتبر انتخاب کنید.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage('حجم تصویر نباید بیشتر از ۲ مگابایت باشد.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (currentUser) {
        setEditAvatar(dataUrl);
      } else {
        setSignUpAvatar(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const favoriteArtworks = currentUser
    ? ARTWORKS.filter((art) => currentUser.favorites.includes(art.id))
    : [];

  const storedUsers = currentUser?.role === 'admin' ? getStoredUsers() : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'var(--art-frame-bg, #FBF4E2)',
          borderColor: 'var(--art-frame-border, #9D9676)'
        }}
        className="relative w-full max-w-xl max-h-[92vh] border-2 rounded-[28px] p-5 sm:p-7 shadow-2xl backdrop-blur-md overflow-y-auto transition-colors duration-1000 flex flex-col text-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onClose();
          }}
          aria-label="بستن پنجره کاربری"
          style={{ color: 'var(--ui-accent)' }}
          className="absolute top-4 left-4 p-1.5 rounded-full hover:bg-[var(--ui-card-bg)] transition-colors z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {/* =========================================================
            STATE A: LOGGED IN USER PROFILE
           ========================================================= */}
        {currentUser ? (
          <div>
            {/* User Header Profile Banner */}
            <div
              style={{
                backgroundColor: 'var(--ui-card-bg, #DFD9B5)',
                borderColor: 'var(--ui-card-border, #C3B693)'
              }}
              className="border rounded-2xl p-4 sm:p-5 mb-5 flex flex-col sm:flex-row items-center gap-4 shadow-xs"
            >
              <div
                style={{ borderColor: 'var(--ui-card-border, #C3B693)' }}
                className="w-18 h-18 rounded-full overflow-hidden border-2 bg-black/5 shrink-0 shadow-xs relative"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.displayName}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 text-center sm:text-right min-w-0">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h2
                    id="auth-modal-title"
                    style={{ color: 'var(--ui-text-color)' }}
                    className="text-xl font-black truncate"
                  >
                    {currentUser.displayName}
                  </h2>
                  {currentUser.role === 'admin' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-900 border border-amber-400">
                      <ShieldCheck className="w-3 h-3 text-amber-700" />
                      مدیر آرت‌زی
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-600/15 text-emerald-900 border border-emerald-400">
                      <Sparkles className="w-3 h-3 text-emerald-700" />
                      کاربر هنر‌دوست
                    </span>
                  )}
                </div>

                <p style={{ color: 'var(--ui-subtext)' }} className="text-xs font-semibold mt-1" dir="ltr">
                  @{currentUser.username} · {currentUser.email}
                </p>

                {currentUser.bio && (
                  <p style={{ color: 'var(--ui-text-color)' }} className="text-xs mt-2 line-clamp-2">
                    {currentUser.bio}
                  </p>
                )}
              </div>
            </div>

            {/* Profile Navigation Tabs */}
            <div
              className="flex items-center justify-center gap-2 border-b pb-3 mb-5"
              style={{ borderColor: 'var(--ui-card-border, #C3B693)' }}
              role="tablist"
              aria-label="بخش‌های حساب کاربری"
            >
              <button
                type="button"
                role="tab"
                aria-selected={profileTab === 'favorites'}
                onClick={() => {
                  soundEngine.playTap();
                  setProfileTab('favorites');
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                  profileTab === 'favorites'
                    ? 'bg-[var(--ui-btn-bg)] text-[var(--ui-btn-text)] shadow-xs'
                    : 'text-[var(--ui-text-color)] hover:bg-[var(--ui-card-bg)]'
                }`}
              >
                <Heart className="w-4 h-4 fill-current" />
                <span>شاهکارهای موردعلاقه</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-black/10">
                  {toPersianDigits(currentUser.favorites.length)}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={profileTab === 'edit'}
                onClick={() => {
                  soundEngine.playTap();
                  setProfileTab('edit');
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                  profileTab === 'edit'
                    ? 'bg-[var(--ui-btn-bg)] text-[var(--ui-btn-text)] shadow-xs'
                    : 'text-[var(--ui-text-color)] hover:bg-[var(--ui-card-bg)]'
                }`}
              >
                <UserIcon className="w-4 h-4" />
                <span>ویرایش پروفایل و عکس</span>
              </button>

              {currentUser.role === 'admin' && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={profileTab === 'admin'}
                  onClick={() => {
                    soundEngine.playTap();
                    setProfileTab('admin');
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    profileTab === 'admin'
                      ? 'bg-amber-700 text-white shadow-xs'
                      : 'text-amber-800 hover:bg-amber-100'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>مدیریت سیستم</span>
                </button>
              )}
            </div>

            {/* Sub-tab 1: Favorites / Liked Artworks */}
            {profileTab === 'favorites' && (
              <div>
                {favoriteArtworks.length === 0 ? (
                  <div
                    style={{
                      backgroundColor: 'var(--ui-card-bg, #DFD9B5)',
                      borderColor: 'var(--ui-card-border, #C3B693)'
                    }}
                    className="border rounded-2xl p-8 text-center space-y-3"
                  >
                    <Heart className="w-10 h-10 mx-auto text-rose-500/70" strokeWidth={1.5} />
                    <h3 style={{ color: 'var(--ui-text-color)' }} className="text-base font-bold">
                      هنوز تابلویی را به علاقه‌مندی‌های خود اضافه نکرده‌اید
                    </h3>
                    <p style={{ color: 'var(--ui-subtext)' }} className="text-xs leading-relaxed max-w-sm mx-auto">
                      در هنگام گشت‌وگذار در آثار، با کلیک بر روی نشان قلب در کنار تابلوها، آن‌ها را در این لیست ذخیره کنید.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[380px] overflow-y-auto pr-1">
                    {favoriteArtworks.map((art) => (
                      <div
                        key={art.id}
                        style={{
                          backgroundColor: 'var(--ui-card-bg, #DFD9B5)',
                          borderColor: 'var(--ui-card-border, #C3B693)'
                        }}
                        className="border rounded-xl p-2.5 flex items-center gap-3 shadow-xs hover:border-[var(--ui-accent)] transition-all group"
                      >
                        <img
                          src={art.image}
                          alt={art.title}
                          className="w-16 h-16 rounded-lg object-cover shrink-0 border border-black/10"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 style={{ color: 'var(--ui-text-color)' }} className="font-extrabold text-sm truncate">
                            {art.title}
                          </h4>
                          <p style={{ color: 'var(--ui-subtext)' }} className="text-xs truncate mt-0.5">
                            {art.artist} · {art.year}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playTap();
                                onSelectArtwork(art.id);
                                onClose();
                              }}
                              style={{ backgroundColor: 'var(--ui-btn-bg)', color: 'var(--ui-btn-text)' }}
                              className="text-[11px] font-bold px-3 py-1 rounded-full transition-colors"
                            >
                              کاوش اثر ←
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleLike(art.id)}
                              aria-label={`حذف ${art.title} از علاقه‌مندی‌ها`}
                              className="text-[11px] text-rose-700 hover:text-rose-900 font-semibold transition-colors"
                            >
                              حذف
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Sub-tab 2: Edit Profile & Avatar */}
            {profileTab === 'edit' && (
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                {/* Choose Avatar */}
                <div>
                  <label
                    style={{ color: 'var(--ui-text-color)' }}
                    className="block text-xs font-bold mb-2"
                  >
                    انتخاب عکس پروفایل هنری یا بارگذاری تصویر شخصی:
                  </label>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                    {CURATED_AVATARS.map((avatar) => (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playTap();
                          setEditAvatar(avatar.url);
                        }}
                        className={`relative rounded-xl p-1 border-2 transition-all flex flex-col items-center ${
                          editAvatar === avatar.url
                            ? 'border-emerald-600 bg-emerald-500/10 scale-105'
                            : 'border-transparent hover:border-[var(--ui-card-border)]'
                        }`}
                      >
                        <img
                          src={avatar.url}
                          alt={avatar.name}
                          className="w-12 h-12 rounded-full object-cover border"
                        />
                        <span style={{ color: 'var(--ui-text-color)' }} className="text-[10px] font-bold truncate mt-1 w-full text-center">
                          {avatar.name}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        backgroundColor: 'var(--ui-card-bg)',
                        borderColor: 'var(--ui-card-border)',
                        color: 'var(--ui-text-color)'
                      }}
                      className="border rounded-xl px-3 py-1.5 text-xs font-bold flex items-center gap-2 hover:bg-black/5 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      بارگذاری تصویر دلخواه از دستگاه
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </div>
                </div>

                {/* Display Name */}
                <div>
                  <label
                    htmlFor="edit-display-name"
                    style={{ color: 'var(--ui-text-color)' }}
                    className="block text-xs font-bold mb-1"
                  >
                    نام نمایشی:
                  </label>
                  <input
                    id="edit-display-name"
                    type="text"
                    value={editDisplayName}
                    onChange={(e) => setEditDisplayName(e.target.value)}
                    maxLength={40}
                    required
                    style={{
                      backgroundColor: 'var(--ui-search-bg, #FFF)',
                      borderColor: 'var(--ui-card-border, #C3B693)',
                      color: 'var(--ui-text-color)'
                    }}
                    className="w-full px-3.5 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ui-accent)]"
                  />
                </div>

                {/* Bio */}
                <div>
                  <label
                    htmlFor="edit-bio"
                    style={{ color: 'var(--ui-text-color)' }}
                    className="block text-xs font-bold mb-1"
                  >
                    درباره من / بیوگرافی هنری:
                  </label>
                  <textarea
                    id="edit-bio"
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    rows={2}
                    maxLength={200}
                    style={{
                      backgroundColor: 'var(--ui-search-bg, #FFF)',
                      borderColor: 'var(--ui-card-border, #C3B693)',
                      color: 'var(--ui-text-color)'
                    }}
                    className="w-full px-3.5 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ui-accent)] resize-none"
                  />
                </div>

                {successMessage && (
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-100 p-2.5 rounded-xl border border-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{successMessage}</span>
                  </div>
                )}

                {errorMessage && (
                  <div className="flex items-center gap-2 text-xs font-bold text-rose-800 bg-rose-100 p-2.5 rounded-xl border border-rose-300">
                    <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="submit"
                    style={{ backgroundColor: 'var(--ui-btn-bg)', color: 'var(--ui-btn-text)' }}
                    className="flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors"
                  >
                    ذخیره تغییرات پروفایل
                  </button>
                </div>
              </form>
            )}

            {/* Sub-tab 3: Strict Admin Panel (Only for role === 'admin') */}
            {profileTab === 'admin' && currentUser.role === 'admin' && (
              <div className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs space-y-2 text-amber-950">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm">پنل نظارت و امنیت آرت‌زی</span>
                    <span className="bg-amber-200 px-2.5 py-0.5 rounded-full font-bold">
                      دسترسی ادمین مجاز
                    </span>
                  </div>
                  <p className="text-amber-800 leading-relaxed">
                    این بخش تنها برای نقش‌های مدیریتی احراز هویت شده در دسترس است و کاربران عادی به آن دسترسی ندارند.
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="bg-white p-2.5 rounded-xl border border-amber-100 text-center">
                      <div className="text-xs text-amber-700">تعداد کاربران ثبت‌نامی</div>
                      <div className="text-lg font-black mt-0.5">
                        {toPersianDigits(storedUsers.length)}
                      </div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-amber-100 text-center">
                      <div className="text-xs text-amber-700">وضعیت تفکیک نقش‌ها</div>
                      <div className="text-xs font-bold mt-1 text-emerald-700">
                        تفکیک کامل کاربر و ادمین
                      </div>
                    </div>
                  </div>
                </div>

                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  <div className="text-xs font-bold text-[#4D4438] mb-1">لیست حساب‌ها:</div>
                  {storedUsers.map((u) => (
                    <div
                      key={u.id}
                      className="bg-black/5 p-2 rounded-lg flex items-center justify-between text-xs"
                    >
                      <div className="truncate min-w-0">
                        <span className="font-bold">{u.displayName}</span>
                        <span className="text-[10px] text-gray-500 mx-1">({u.username})</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/10">
                        {u.role === 'admin' ? 'ادمین' : 'کاربر عادی'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sign Out Button */}
            <div className="border-t pt-4 mt-6 flex justify-between items-center" style={{ borderColor: 'var(--ui-card-border, #C3B693)' }}>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center gap-1.5 text-xs font-bold text-rose-700 hover:text-rose-900 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>خروج از حساب</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                style={{ backgroundColor: 'var(--ui-btn-bg)', color: 'var(--ui-btn-text)' }}
                className="px-5 py-1.5 rounded-full text-xs font-bold transition-colors"
              >
                بستن
              </button>
            </div>
          </div>
        ) : (
          /* =========================================================
             STATE B: AUTHENTICATION FLOW (SIGN IN / SIGN UP)
             ========================================================= */
          <div>
            <div className="text-center mb-5">
              <div
                style={{ borderColor: 'var(--ui-card-border, #C3B693)' }}
                className="w-16 h-16 rounded-full overflow-hidden border-2 bg-black/5 mx-auto mb-2 flex items-center justify-center shadow-xs"
              >
                <UserIcon className="w-8 h-8 text-[var(--ui-accent)]" strokeWidth={1.8} />
              </div>

              <h2
                id="auth-modal-title"
                style={{ color: 'var(--ui-text-color)' }}
                className="text-2xl font-black"
              >
                {authMode === 'signin' ? 'ورود به حساب کاربری' : 'ساخت حساب کاربری جدید'}
              </h2>
              <p style={{ color: 'var(--ui-subtext)' }} className="text-xs mt-1">
                {authMode === 'signin'
                  ? 'برای مشاهده تابلوهای نشان‌شده و ذخیره پیشرفت خود وارد شوید'
                  : 'به جمع دوست‌داران هنر در آرت‌زی بپیوندید'}
              </p>
            </div>

            {/* Auth Mode Toggle Buttons */}
            <div
              style={{
                backgroundColor: 'var(--ui-card-bg, #DFD9B5)',
                borderColor: 'var(--ui-card-border, #C3B693)'
              }}
              className="flex border rounded-2xl p-1 mb-5"
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setAuthMode('signin');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                  authMode === 'signin'
                    ? 'bg-[var(--ui-btn-bg)] text-[var(--ui-btn-text)] shadow-xs'
                    : 'text-[var(--ui-text-color)] hover:bg-black/5'
                }`}
              >
                ورود به حساب
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playTap();
                  setAuthMode('signup');
                  setErrorMessage(null);
                }}
                className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                  authMode === 'signup'
                    ? 'bg-[var(--ui-btn-bg)] text-[var(--ui-btn-text)] shadow-xs'
                    : 'text-[var(--ui-text-color)] hover:bg-black/5'
                }`}
              >
                ایجاد حساب جدید
              </button>
            </div>

            {/* SIGN IN FORM */}
            {authMode === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="signin-identifier"
                    style={{ color: 'var(--ui-text-color)' }}
                    className="block text-xs font-bold mb-1"
                  >
                    نام کاربری یا ایمیل:
                  </label>
                  <div className="relative">
                    <input
                      id="signin-identifier"
                      type="text"
                      value={signInIdentifier}
                      onChange={(e) => setSignInIdentifier(e.target.value)}
                      placeholder="مثال: ali یا user@artsy.ir"
                      required
                      style={{
                        backgroundColor: 'var(--ui-search-bg, #FFF)',
                        borderColor: 'var(--ui-card-border, #C3B693)',
                        color: 'var(--ui-text-color)'
                      }}
                      className="w-full pr-10 pl-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ui-accent)]"
                    />
                    <Mail className="w-4 h-4 text-gray-500 absolute right-3 top-2.5 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signin-password"
                    style={{ color: 'var(--ui-text-color)' }}
                    className="block text-xs font-bold mb-1"
                  >
                    رمز عبور:
                  </label>
                  <div className="relative">
                    <input
                      id="signin-password"
                      type="password"
                      value={signInPassword}
                      onChange={(e) => setSignInPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      style={{
                        backgroundColor: 'var(--ui-search-bg, #FFF)',
                        borderColor: 'var(--ui-card-border, #C3B693)',
                        color: 'var(--ui-text-color)'
                      }}
                      className="w-full pr-10 pl-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ui-accent)]"
                    />
                    <Lock className="w-4 h-4 text-gray-500 absolute right-3 top-2.5 pointer-events-none" />
                  </div>
                </div>

                {errorMessage && (
                  <div className="flex items-center gap-2 text-xs font-bold text-rose-800 bg-rose-100 p-2.5 rounded-xl border border-rose-300">
                    <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  style={{ backgroundColor: 'var(--ui-btn-bg)', color: 'var(--ui-btn-text)' }}
                  className="w-full py-2.5 rounded-xl font-bold text-sm shadow-xs transition-colors hover:opacity-95 disabled:opacity-60"
                >
                  {loading ? 'در حال ورود...' : 'ورود به حساب کاربری'}
                </button>
              </form>
            ) : (
              /* SIGN UP FORM */
              <form onSubmit={handleSignUp} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="signup-email"
                      style={{ color: 'var(--ui-text-color)' }}
                      className="block text-xs font-bold mb-1"
                    >
                      نشانی ایمیل:
                    </label>
                    <input
                      id="signup-email"
                      type="email"
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      placeholder="name@example.com"
                      required
                      style={{
                        backgroundColor: 'var(--ui-search-bg, #FFF)',
                        borderColor: 'var(--ui-card-border, #C3B693)',
                        color: 'var(--ui-text-color)'
                      }}
                      className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ui-accent)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-username"
                      style={{ color: 'var(--ui-text-color)' }}
                      className="block text-xs font-bold mb-1"
                    >
                      نام کاربری (یکتا):
                    </label>
                    <input
                      id="signup-username"
                      type="text"
                      value={signUpUsername}
                      onChange={(e) => setSignUpUsername(e.target.value)}
                      placeholder="artsy_fan"
                      required
                      minLength={3}
                      maxLength={30}
                      style={{
                        backgroundColor: 'var(--ui-search-bg, #FFF)',
                        borderColor: 'var(--ui-card-border, #C3B693)',
                        color: 'var(--ui-text-color)'
                      }}
                      className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ui-accent)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="signup-displayname"
                      style={{ color: 'var(--ui-text-color)' }}
                      className="block text-xs font-bold mb-1"
                    >
                      نام نمایشی (اختیاری):
                    </label>
                    <input
                      id="signup-displayname"
                      type="text"
                      value={signUpDisplayName}
                      onChange={(e) => setSignUpDisplayName(e.target.value)}
                      placeholder="نام و نام خانوادگی"
                      maxLength={40}
                      style={{
                        backgroundColor: 'var(--ui-search-bg, #FFF)',
                        borderColor: 'var(--ui-card-border, #C3B693)',
                        color: 'var(--ui-text-color)'
                      }}
                      className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ui-accent)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="signup-password"
                      style={{ color: 'var(--ui-text-color)' }}
                      className="block text-xs font-bold mb-1"
                    >
                      رمز عبور (حداقل ۶ نویسه):
                    </label>
                    <input
                      id="signup-password"
                      type="password"
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      style={{
                        backgroundColor: 'var(--ui-search-bg, #FFF)',
                        borderColor: 'var(--ui-card-border, #C3B693)',
                        color: 'var(--ui-text-color)'
                      }}
                      className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[var(--ui-accent)]"
                    />
                  </div>
                </div>

                {/* Choose Avatar in Sign Up */}
                <div>
                  <label
                    style={{ color: 'var(--ui-text-color)' }}
                    className="block text-xs font-bold mb-1.5"
                  >
                    انتخاب آواتار هنری:
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {CURATED_AVATARS.map((avatar) => (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playTap();
                          setSignUpAvatar(avatar.url);
                        }}
                        className={`rounded-xl p-1 border-2 transition-all flex flex-col items-center ${
                          signUpAvatar === avatar.url
                            ? 'border-emerald-600 bg-emerald-500/10 scale-105'
                            : 'border-transparent hover:border-[var(--ui-card-border)]'
                        }`}
                      >
                        <img
                          src={avatar.url}
                          alt={avatar.name}
                          className="w-10 h-10 rounded-full object-cover border"
                        />
                        <span style={{ color: 'var(--ui-text-color)' }} className="text-[10px] font-bold truncate mt-1 w-full text-center">
                          {avatar.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {errorMessage && (
                  <div className="flex items-center gap-2 text-xs font-bold text-rose-800 bg-rose-100 p-2.5 rounded-xl border border-rose-300">
                    <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  style={{ backgroundColor: 'var(--ui-btn-bg)', color: 'var(--ui-btn-text)' }}
                  className="w-full py-2.5 rounded-xl font-bold text-sm shadow-xs transition-colors hover:opacity-95 disabled:opacity-60"
                >
                  {loading ? 'در حال ثبت‌نام...' : 'ایجاد حساب کاربری'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
