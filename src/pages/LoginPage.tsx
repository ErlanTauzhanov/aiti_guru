import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api';
import { useAuthStore } from '../store/authStore';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const validate = () => {
    let valid = true;
    if (!username.trim()) {
      setUsernameError('Введите логин');
      valid = false;
    } else {
      setUsernameError(null);
    }
    if (!password.trim()) {
      setPasswordError('Введите пароль');
      valid = false;
    } else {
      setPasswordError(null);
    }
    return valid;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;

    setLoading(true);
    try {
      const user = await login({ username: username.trim(), password });
      setAuth(user, remember);
      navigate('/products');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-logo">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <rect width="36" height="36" rx="8" fill="#3B5BDB"/>
            <path d="M8 26L14 10L18 20L22 14L26 26" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h1 className="login-title">Добро пожаловать!</h1>
        <p className="login-subtitle">Пожалуйста, авторизуйтесь</p>

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          <div className="field-group">
            <label className="field-label">Логин</label>
            <div className={`field-wrap ${usernameError ? 'field-wrap--error' : ''}`}>
              <span className="field-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="5.5" r="2.5" stroke="#adb5bd" strokeWidth="1.5"/>
                  <path d="M2.5 13.5c0-3.038 2.462-5.5 5.5-5.5s5.5 2.462 5.5 5.5" stroke="#adb5bd" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </span>
              <input
                type="text"
                className="field-input"
                placeholder="Введите логин"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
              {username && (
                <button type="button" className="field-clear" onClick={() => setUsername('')} tabIndex={-1}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 2l10 10M12 2L2 12" stroke="#adb5bd" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
              )}
            </div>
            {usernameError && <span className="field-error">{usernameError}</span>}
          </div>

          <div className="field-group">
            <label className="field-label">Пароль</label>
            <div className={`field-wrap ${passwordError ? 'field-wrap--error' : ''}`}>
              <span className="field-icon">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="#adb5bd" strokeWidth="1.5"/>
                  <path d="M5.5 7V5a2.5 2.5 0 015 0v2" stroke="#adb5bd" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                className="field-input"
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="field-clear"
                onClick={() => setShowPassword((v) => !v)}
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M2 2l12 12M6.5 6.6A2 2 0 019.4 9.5M4.2 4.3C2.8 5.3 2 6.8 2 8c0 2.5 2.7 5 6 5a8 8 0 003.8-1.2M6 3.1A8 8 0 0114 8c-.4 1-1 2-1.8 2.8" stroke="#adb5bd" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <ellipse cx="8" cy="8" rx="6" ry="4" stroke="#adb5bd" strokeWidth="1.4"/>
                    <circle cx="8" cy="8" r="2" stroke="#adb5bd" strokeWidth="1.4"/>
                  </svg>
                )}
              </button>
            </div>
            {passwordError && <span className="field-error">{passwordError}</span>}
          </div>

          {error && <div className="login-api-error">{error}</div>}

          <label className="remember-label">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="remember-checkbox"
            />
            <span className="remember-custom" />
            <span>Запомнить данные</span>
          </label>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? <span className="login-spinner" /> : 'Войти'}
          </button>

          <div className="login-or">или</div>

          <p className="login-register">
            Нет аккаунта?{' '}
            <a href="#" className="login-link" onClick={(e) => e.preventDefault()}>
              Создать
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
