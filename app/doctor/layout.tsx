// Top-level doctor layout is a passthrough.
// All protected routes use app/doctor/(dashboard)/layout.tsx
export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
