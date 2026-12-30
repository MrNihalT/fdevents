"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export function Modal({ dismiss, children, ...props }: ComponentPropsWithoutRef<"dialog"> & { dismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const overflow = document.body.style.overflow;
    const trigger = document.activeElement;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  return <dialog {...props} ref={ref} onCancel={event => { event.preventDefault(); dismiss(); }}>{children}</dialog>;
}
