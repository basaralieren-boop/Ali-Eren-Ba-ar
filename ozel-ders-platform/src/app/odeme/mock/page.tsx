import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { confirmMockPaymentAction } from "@/app/actions/payments";

export default async function MockPaymentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const paymentId = typeof sp.paymentId === "string" ? sp.paymentId : Array.isArray(sp.paymentId) ? sp.paymentId[0] : "";
  if (!paymentId) notFound();

  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { student: true },
  });
  if (!payment) notFound();

  return (
    <div className="shell" style={{ maxWidth: 640 }}>
      <div className="row" style={{ marginBottom: 14 }}>
        <Link className="btn" href={`/coach/ogrenci/${payment.studentId}`}>
          ← Öğrenci
        </Link>
      </div>

      <div className="card">
        <h1 className="h1">Mock ödeme</h1>
        <p className="muted" style={{ marginTop: 0 }}>
          Bu sayfa yerel geliştirme ve demo içindir. Gerçek İyzico akışı yerine ödemeyi “tamamlandı” olarak
          işaretler ve <code>N8N_WEBHOOK_PAYMENT</code> çağrısını dener.
        </p>

        <div className="card" style={{ boxShadow: "none", marginTop: 12 }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <div className="muted" style={{ fontWeight: 800 }}>
                Öğrenci
              </div>
              <div style={{ fontWeight: 900 }}>{payment.student.fullName}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="muted" style={{ fontWeight: 800 }}>
                Tutar
              </div>
              <div style={{ fontWeight: 900 }}>{payment.amountTry} ₺</div>
            </div>
          </div>
          <div style={{ marginTop: 10 }}>
            <span className={`badge ${payment.status === "paid" ? "ok" : "warn"}`}>{payment.status}</span>
          </div>
        </div>

        {payment.status === "paid" ? (
          <p style={{ marginTop: 12 }}>Bu ödeme zaten tamamlanmış.</p>
        ) : (
          <form action={confirmMockPaymentAction} style={{ marginTop: 12 }}>
            <input type="hidden" name="paymentId" value={payment.id} />
            <button className="btn btn-primary" type="submit">
              Ödemeyi tamamla
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
