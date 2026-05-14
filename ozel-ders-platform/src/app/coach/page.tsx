import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { logoutCoachAction } from "@/app/actions/coach-auth";

export default async function CoachHomePage() {
  const students = await prisma.student.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { lessons: true, homework: true, payments: true } },
    },
  });

  return (
    <div className="shell">
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 14 }}>
        <div>
          <h1 className="h1" style={{ marginBottom: 6 }}>
            Eğitmen paneli
          </h1>
          <p className="muted" style={{ margin: 0 }}>
            Öğrenciler, dersler ve ödemeler.
          </p>
        </div>
        <form action={logoutCoachAction}>
          <button className="btn" type="submit">
            Çıkış
          </button>
        </form>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
          <h2 className="h2" style={{ margin: 0 }}>
            Öğrenciler
          </h2>
          <Link className="btn btn-primary" href="/onboarding">
            Yeni öğrenci
          </Link>
        </div>

        {students.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            Henüz kayıt yok. <Link href="/onboarding">Onboarding</Link> ile başlayın.
          </p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Öğrenci</th>
                <th>Veli WhatsApp</th>
                <th>Ders</th>
                <th>Ödev</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div style={{ fontWeight: 800 }}>{s.fullName}</div>
                    <div className="muted" style={{ fontSize: "0.9rem" }}>
                      {s.gradeLevel ?? "—"}
                    </div>
                  </td>
                  <td>
                    <code>{s.parentWhatsappE164}</code>
                  </td>
                  <td>{s._count.lessons}</td>
                  <td>{s._count.homework}</td>
                  <td>
                    <Link className="btn" href={`/coach/ogrenci/${s.id}`}>
                      Aç
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
