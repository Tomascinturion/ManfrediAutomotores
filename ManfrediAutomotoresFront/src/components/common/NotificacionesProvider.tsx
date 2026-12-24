import { Toaster } from "@/components/ui/sonner";

export default function Notificaciones() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      duration={4000}
      expand={false}
    />
  );
}
