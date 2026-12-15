import { useEffect, useRef } from 'react';

/** Envoltorio de <dialog> nativo. El contenido solo existe mientras está abierto. */
export default function Modal({ open, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose}>
      {open && children}
    </dialog>
  );
}
