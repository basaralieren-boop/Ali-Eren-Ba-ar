"use client";

import { useActionState } from "react";
import type { OnboardingState } from "@/app/actions/onboarding";
import { submitOnboarding } from "@/app/actions/onboarding";
import Link from "next/link";

export function OnboardingForm() {
  const [state, action, pending] = useActionState<OnboardingState, FormData>(submitOnboarding, {});

  if (state.ok) {
    return (
      <div className="card">
        <h2 className="h2">Kayıt alındı</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Veli bilgilendirme ve iç süreçler n8n üzerinden tetiklenebilir. Eğitmen panelinden devam edebilirsiniz.
        </p>
        <div className="row" style={{ marginTop: 12 }}>
          <Link className="btn btn-primary" href="/coach/giris">
            Eğitmen paneli
          </Link>
          <Link className="btn" href="/">
            Ana sayfa
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="card" action={action}>
      <h2 className="h2">Öğrenci bilgileri</h2>

      <div className="field">
        <label htmlFor="fullName">Öğrenci adı soyadı</label>
        <input id="fullName" name="fullName" required autoComplete="name" />
      </div>

      <div className="field">
        <label htmlFor="gradeLevel">Sınıf / seviye (opsiyonel)</label>
        <input id="gradeLevel" name="gradeLevel" placeholder="Örn. 9. sınıf" />
      </div>

      <div className="field">
        <label htmlFor="goals">Hedefler (opsiyonel)</label>
        <textarea id="goals" name="goals" placeholder="Sınav, telafi, motivasyon..." />
      </div>

      <div className="field">
        <label htmlFor="parentName">Veli adı (opsiyonel)</label>
        <input id="parentName" name="parentName" />
      </div>

      <div className="field">
        <label htmlFor="parentWhatsappE164">Veli WhatsApp (E.164)</label>
        <input id="parentWhatsappE164" name="parentWhatsappE164" required placeholder="+905551112233" />
        <div className="muted" style={{ fontSize: "0.9rem" }}>
          Ülke kodu ile birlikte; boşluk olmadan.
        </div>
      </div>

      {state.error ? <div className="error">{state.error}</div> : null}

      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "Gönderiliyor..." : "Kaydı tamamla"}
      </button>
    </form>
  );
}
