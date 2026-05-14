import Link from "next/link";
import { OnboardingForm } from "./OnboardingForm";

export default function OnboardingPage() {
  return (
    <div className="shell">
      <div className="row" style={{ marginBottom: 14 }}>
        <Link className="btn" href="/">
          ← Ana sayfa
        </Link>
      </div>
      <h1 className="h1" style={{ marginBottom: 10 }}>
        Öğrenci onboarding
      </h1>
      <p className="muted" style={{ marginTop: 0, maxWidth: "78ch" }}>
        Form gönderildiğinde kayıt veritabanına yazılır ve <code>N8N_WEBHOOK_ONBOARDING</code> adresine JSON
        gönderilir.
      </p>
      <div style={{ marginTop: 14 }}>
        <OnboardingForm />
      </div>
    </div>
  );
}
