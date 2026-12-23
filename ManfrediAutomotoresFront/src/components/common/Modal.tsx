import type { ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  closeDisabled?: boolean;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  closeDisabled = false,
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-5">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* ENCABEZADO */}
        <div className="flex shrink-0 items-start justify-between border-b border-gray-100 px-6 py-5 sm:px-7">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{title}</h2>

            {description && (
              <p className="mt-1 text-sm text-gray-500">{description}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={closeDisabled}
            title="Cerrar"
            className="ml-4 rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* CONTENIDO */}
        <div className="min-h-0 overflow-y-auto p-6 sm:p-7">{children}</div>
      </div>
    </div>
  );
}
