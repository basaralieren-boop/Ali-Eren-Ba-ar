import Link from "next/link";
import { CoachLoginForm } from "./CoachLoginForm";

export default function CoachLoginPage() {
  return (
    <div className="shell" style={{ maxWidth: 520 }}>
      <div className="row" style={{ marginBottom: 14 }}>
        <Link className="btn" href="/">
          ← Ana sayfa
        </Link>
      </div>
      <h1 className="h1">Eğitmen girişi</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        Demo şifre varsayılan olarak <code>demo123</code> (.env içinde <code>COACH_DASHBOARD_PASSWORD</code>).
      </p>
      <CoachLoginForm />
    </div>
  );
}
