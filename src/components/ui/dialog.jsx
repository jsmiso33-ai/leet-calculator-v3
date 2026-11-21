import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

// Radix Dialog(포커스 가두기·Esc·바깥 클릭 닫기 내장) + 사이트 .dialog 스타일.
// 휴대폰 폭에서는 components.css가 아래에서 올라오는 시트로 바꾼다.
const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;

function cx(...parts) { return parts.filter(Boolean).join(' '); }

function DialogContent({ className, children, ...props }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="dialog-overlay" />
      <DialogPrimitive.Content className={cx('dialog', className)} {...props}>
        {children}
        <DialogPrimitive.Close className="dialog-close" aria-label="닫기">
          <X aria-hidden="true" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

function DialogHeader({ className, ...props }) {
  return <div className={cx('dialog-head', className)} {...props} />;
}

function DialogFooter({ className, ...props }) {
  return <div className={cx('dialog-foot', className)} {...props} />;
}

function DialogTitle({ className, ...props }) {
  return <DialogPrimitive.Title className={cx('dialog-title', className)} {...props} />;
}

function DialogDescription({ className, ...props }) {
  return <DialogPrimitive.Description className={cx('dialog-desc', className)} {...props} />;
}

export {
  Dialog, DialogTrigger, DialogClose,
  DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription,
};
