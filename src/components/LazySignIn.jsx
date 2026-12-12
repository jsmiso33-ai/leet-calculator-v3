import { cloneElement, lazy, Suspense, useState } from 'react';

// 로그인 대화상자(Radix Dialog + 폼)는 첫 화면에 필요 없으므로 버튼을 처음 누를 때 불러온다.
const SignInDialog = lazy(() =>
  import('./SignInDialog.jsx').then((m) => ({ default: m.SignInDialog }))
);

export default function LazySignIn({ trigger, returnTo }) {
  const [requested, setRequested] = useState(false);
  if (!requested) {
    return cloneElement(trigger, { onClick: () => setRequested(true) });
  }
  return (
    <Suspense fallback={cloneElement(trigger, { disabled: true, 'aria-busy': true })}>
      <SignInDialog trigger={trigger} initialOpen returnTo={returnTo} />
    </Suspense>
  );
}
