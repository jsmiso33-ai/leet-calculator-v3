import { useCallback, useEffect, useRef, useState } from 'react';

// 펼침 판을 애니메이션과 함께 열고 닫는다(원래 사이트의 useAnimatedDisclosure를 잇는다).
// 닫을 때는 closing 상태로 퇴장 애니메이션(칩이 먼저 가라앉고 판이 접힘)을 돌린 뒤
// closeMs 후에 내린다. 바깥 클릭 같은 문서 이벤트에서도 최신 상태를 보도록 ref로 판단한다.
export function useAnimatedToggle(closeMs = 260) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const stateRef = useRef({ open: false, closing: false });
  const timerRef = useRef(0);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const set = (nextOpen, nextClosing) => {
    stateRef.current = { open: nextOpen, closing: nextClosing };
    setOpen(nextOpen);
    setClosing(nextClosing);
  };

  const show = useCallback(() => {
    clearTimeout(timerRef.current);
    set(true, false);
  }, []);

  const hide = useCallback((after) => {
    const { open: isOpen, closing: isClosing } = stateRef.current;
    if (!isOpen || isClosing) return;
    set(true, true);
    timerRef.current = setTimeout(() => {
      set(false, false);
      if (typeof after === 'function') after();
    }, closeMs);
  }, [closeMs]);

  const toggle = useCallback(() => {
    const { open: isOpen, closing: isClosing } = stateRef.current;
    if (isOpen && !isClosing) hide(); else show();
  }, [hide, show]);

  return { open, closing, expanded: open && !closing, show, hide, toggle };
}

// <details>용: 네이티브 토글은 바로 닫혀 퇴장을 보여 줄 수 없으므로 summary 클릭을 가로챈다.
export function useAnimatedDisclosure(closeMs = 260) {
  const t = useAnimatedToggle(closeMs);
  const onSummaryClick = (e) => {
    e.preventDefault();
    t.toggle();
  };
  return { ...t, onSummaryClick };
}
