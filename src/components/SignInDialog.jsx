import { useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/dialogs.css';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog.jsx';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function KakaoIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="#191600" d="M12 3.4c-5.2 0-9.5 3.3-9.5 7.4 0 2.6 1.8 4.9 4.5 6.3-.2.7-.7 2.6-.8 3-.1.5.2.5.4.4.2-.1 2.5-1.7 3.5-2.4.6.1 1.2.1 1.9.1 5.2 0 9.5-3.3 9.5-7.4S17.2 3.4 12 3.4z" />
    </svg>
  );
}

// 로그인·이메일 회원가입·비밀번호 재설정. 처음 누를 때 LazySignIn이 불러온다.
export function SignInDialog({ trigger, initialOpen = false, returnTo }) {
  const { signIn, signInWithPassword, signUpWithPassword, resetPassword } = useAuth();
  const [open, setOpen] = useState(initialOpen);
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState('');
  const [formError, setFormError] = useState('');
  const [signupNotice, setSignupNotice] = useState('');
  const emailRef = useRef(null);
  const signup = mode === 'signup';

  const handleOAuth = async (provider) => {
    setLoading(provider);
    await signIn(provider, returnTo);
    setLoading('');
  };

  const handleEmailSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSignupNotice('');

    if (signup) {
      if (password.length < 8) { setFormError('비밀번호는 8자 이상으로 입력해 주세요.'); return; }
      if (password !== confirmPassword) { setFormError('비밀번호가 서로 일치하지 않습니다.'); return; }
      setLoading('signup');
      const result = await signUpWithPassword(email.trim(), password);
      setLoading('');
      if (!result.ok) { setFormError('회원가입을 완료하지 못했습니다. 입력 내용을 확인해 주세요.'); return; }
      if (result.requiresConfirmation) {
        setPassword('');
        setConfirmPassword('');
        setMode('login');
        setSignupNotice('가입 확인 메일을 보냈습니다. 이메일 인증 후 로그인해 주세요.');
      } else {
        setOpen(false);
      }
      return;
    }

    setLoading('password');
    const success = await signInWithPassword(email.trim(), password);
    setLoading('');
    if (success) setOpen(false);
    else setFormError('이메일 또는 비밀번호를 다시 확인해 주세요.');
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setPassword('');
    setConfirmPassword('');
    setFormError('');
    setSignupNotice('');
  };

  const handleReset = async () => {
    if (!email.trim()) {
      setFormError('비밀번호를 재설정할 이메일을 먼저 입력해 주세요.');
      emailRef.current?.focus();
      return;
    }
    setFormError('');
    setLoading('reset');
    await resetPassword(email.trim());
    setLoading('');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="signin-dialog">
        <DialogHeader>
          <DialogTitle>{signup ? '이메일로 회원가입' : '로그인'}</DialogTitle>
          <DialogDescription>{returnTo ? '로그인 후 참여할 수 있어요. 계정 이름과 이메일은 다른 참여자에게 표시되지 않아요.' : '풀이 기록을 계정에 보관하고 다른 기기에서 이어봅니다.'}</DialogDescription>
        </DialogHeader>

        <div className="signin-social">
            <button type="button" className="btn btn-secondary btn-lg btn-block" disabled={!!loading} onClick={() => handleOAuth('google')}>
              <GoogleIcon />{loading === 'google' ? 'Google로 이동 중…' : 'Google로 계속하기'}
            </button>
            <button type="button" className="btn btn-lg btn-block signin-kakao" disabled={!!loading} onClick={() => handleOAuth('kakao')}>
              <KakaoIcon />{loading === 'kakao' ? '카카오로 이동 중…' : '카카오로 계속하기'}
            </button>
        </div>

        <div className="signin-divider"><span>또는 이메일</span></div>

        <form className="signin-form" onSubmit={handleEmailSubmit}>
          <div className="field">
            <label className="field-label" htmlFor="signin-email">이메일</label>
            <input ref={emailRef} id="signin-email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="signin-password">비밀번호</label>
            <div className="signin-password">
              <input
                id="signin-password"
                className="input"
                type={showPassword ? 'text' : 'password'}
                autoComplete={signup ? 'new-password' : 'current-password'}
                minLength={signup ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={signup ? '8자 이상' : ''}
                required
              />
              <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'} onClick={() => setShowPassword((v) => !v)}>
                {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
              </button>
            </div>
          </div>
          {signup && (
            <div className="field">
              <label className="field-label" htmlFor="signin-password-confirm">비밀번호 확인</label>
              <input id="signin-password-confirm" className="input" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength="8" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
            </div>
          )}
          {signupNotice && <p className="signin-notice" role="status">{signupNotice}</p>}
          {formError && <p className="field-error" role="alert">{formError}</p>}
          <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={!!loading} aria-busy={loading === 'password' || loading === 'signup'}>
            {loading === 'password' ? '로그인 중…' : loading === 'signup' ? '가입 중…' : signup ? '회원가입' : '이메일로 로그인'}
          </button>
        </form>

        <div className="signin-foot">
          {!signup && (
            <button className="link-btn" type="button" disabled={!!loading} onClick={handleReset}>
              {loading === 'reset' ? '재설정 링크 보내는 중…' : '비밀번호 재설정'}
            </button>
          )}
          <button className="link-btn" type="button" disabled={!!loading} onClick={() => changeMode(signup ? 'login' : 'signup')}>
            {signup ? '로그인으로 돌아가기' : '이메일로 회원가입'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
