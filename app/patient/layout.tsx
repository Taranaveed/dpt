// Top-level patient layout is a passthrough.
// Public routes (browse, consult, physio-finder) render their own Header/Footer.
// Protected routes (dashboard, appointments) use app/patient/(dashboard)/layout.tsx
export default function PatientLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
