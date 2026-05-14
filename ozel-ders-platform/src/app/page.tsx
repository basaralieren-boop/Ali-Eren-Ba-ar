import Link from "next/link";

export default function HomePage() {
  return (
    <div className="shell">
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 18 }}>
        <span className="pill">07 · Özel ders / eğitmen / koç</span>
        <div className="row">
          <Link className="btn" href="/onboarding">
            Öğrenci kaydı
          </Link>
          <Link className="btn btn-primary" href="/coach/giris">
            Eğitmen paneli
          </Link>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <h1 className="h1">Bağımsız eğitmenler için uçtan uca işletim sistemi</h1>
        <p className="muted" style={{ marginTop: 0, maxWidth: "78ch" }}>
          Öğrenci onboarding, İyzico ile tahsilat, haftalık ders planı, ders sonrası rapor ve ödev takibi. Veli
          iletişimi WhatsApp üzerinden; kritik olaylar n8n ile otomatik akar.
        </p>
        <div className="grid2" style={{ marginTop: 14 }}>
          <div className="card" style={{ boxShadow: "none" }}>
            <div className="h2">Öğrenci onboarding</div>
            <p className="muted" style={{ margin: 0 }}>
              Veli WhatsApp (E.164), sınıf/hedef bilgisi ve eğitime başlangıç kaydı.
            </p>
          </div>
          <div className="card" style={{ boxShadow: "none" }}>
            <div className="h2">Ödeme (İyzico)</div>
            <p className="muted" style={{ margin: 0 }}>
              Webhook ile onay; demo ortamında mock ödeme sayfası.
            </p>
          </div>
          <div className="card" style={{ boxShadow: "none" }}>
            <div className="h2">Ders + ödev</div>
            <p className="muted" style={{ margin: 0 }}>
              Planlı ders, tamamlanınca rapor + yeni ödev kaydı.
            </p>
          </div>
          <div className="card" style={{ boxShadow: "none" }}>
            <div className="h2">n8n otomasyon</div>
            <p className="muted" style={{ margin: 0 }}>
              <code>n8n/workflows</code> altında içe aktarılabilir JSON akışları.
            </p>
          </div>
        </div>
      </div>

      <p className="muted" style={{ margin: 0 }}>
        Bu depo örnek uygulamadır. Canlı İyzico ve WhatsApp Business API anahtarlarını yalnızca güvenli ortamda
        yapılandırın.
      </p>
    </div>
  );
}
