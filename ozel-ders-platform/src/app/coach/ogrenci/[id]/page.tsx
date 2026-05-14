import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  addHomeworkSubmissionAction,
  completeLessonAction,
  createLessonAction,
  createLessonPlanAction,
  initPaymentAction,
  markHomeworkReviewedAction,
} from "@/app/actions/coach-workflows";

export default async function StudentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      lessonPlans: { orderBy: { weekStart: "desc" } },
      lessons: { orderBy: { scheduledAt: "desc" }, take: 30 },
      homework: { orderBy: { createdAt: "desc" }, include: { submissions: true } },
      payments: { orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
  if (!student) notFound();

  const plannedLessons = student.lessons.filter((l) => l.status === "planned");
  const odemeOk = sp.odeme === "tamam";

  return (
    <div className="shell">
      <div className="row" style={{ marginBottom: 14 }}>
        <Link className="btn" href="/coach">
          ← Panel
        </Link>
      </div>

      {odemeOk ? (
        <div className="card" style={{ marginBottom: 12, borderColor: "rgba(5,150,105,0.25)" }}>
          <strong>Ödeme tamamlandı.</strong>{" "}
          <span className="muted">n8n ödeme webhook’u tetiklendi (URL tanımlıysa).</span>
        </div>
      ) : null}

      <div className="card" style={{ marginBottom: 12 }}>
        <h1 className="h1" style={{ marginBottom: 6 }}>
          {student.fullName}
        </h1>
        <p className="muted" style={{ marginTop: 0 }}>
          Veli: <code>{student.parentWhatsappE164}</code>
          {student.parentName ? ` · ${student.parentName}` : null}
        </p>
        {student.goals ? (
          <p style={{ marginBottom: 0 }}>
            <span className="muted">Hedef:</span> {student.goals}
          </p>
        ) : null}
      </div>

      <div className="grid2">
        <div className="card">
          <h2 className="h2">Tahsilat (demo)</h2>
          <p className="muted" style={{ marginTop: 0 }}>
            İyzico entegrasyonu için webhook: <code>/api/webhooks/iyzico</code>
          </p>
          <form action={initPaymentAction} className="row" style={{ alignItems: "flex-end" }}>
            <input type="hidden" name="studentId" value={student.id} />
            <div className="field" style={{ flex: 1, marginBottom: 0 }}>
              <label htmlFor="amountTry">Tutar (TRY)</label>
              <input id="amountTry" name="amountTry" type="number" min={100} step={50} defaultValue={5000} />
            </div>
            <button className="btn btn-primary" type="submit">
              Ödeme başlat
            </button>
          </form>
        </div>

        <div className="card">
          <h2 className="h2">Son ödemeler</h2>
          {student.payments.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>
              Kayıt yok.
            </p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Durum</th>
                  <th>Tutar</th>
                  <th>Tarih</th>
                </tr>
              </thead>
              <tbody>
                {student.payments.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className={`badge ${p.status === "paid" ? "ok" : "warn"}`}>{p.status}</span>
                    </td>
                    <td>{p.amountTry} ₺</td>
                    <td className="muted">{p.createdAt.toISOString().slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h2 className="h2">Haftalık ders planı</h2>
        <form action={createLessonPlanAction} className="grid2">
          <input type="hidden" name="studentId" value={student.id} />
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="title">Başlık</label>
            <input id="title" name="title" required placeholder="Örn. Hafta 19 · Türev" />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="weekStart">Hafta başlangıcı</label>
            <input id="weekStart" name="weekStart" type="datetime-local" required />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1", marginBottom: 0 }}>
            <label htmlFor="summary">Özet</label>
            <textarea id="summary" name="summary" required placeholder="Kazanımlar, materyal, ölçüm..." />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <button className="btn btn-primary" type="submit">
              Planı kaydet
            </button>
          </div>
        </form>

        {student.lessonPlans.length ? (
          <div style={{ marginTop: 14 }}>
            <div className="muted" style={{ fontWeight: 800, marginBottom: 8 }}>
              Kayıtlı planlar
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Başlık</th>
                  <th>Hafta</th>
                </tr>
              </thead>
              <tbody>
                {student.lessonPlans.map((lp) => (
                  <tr key={lp.id}>
                    <td style={{ fontWeight: 700 }}>{lp.title}</td>
                    <td className="muted">{lp.weekStart.toISOString().slice(0, 16).replace("T", " ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h2 className="h2">Yeni ders</h2>
        <form action={createLessonAction} className="grid2">
          <input type="hidden" name="studentId" value={student.id} />
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="scheduledAt">Zaman</label>
            <input id="scheduledAt" name="scheduledAt" type="datetime-local" required />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="lessonPlanId">Plan (opsiyonel)</label>
            <select id="lessonPlanId" name="lessonPlanId" defaultValue="">
              <option value="">—</option>
              {student.lessonPlans.map((lp) => (
                <option key={lp.id} value={lp.id}>
                  {lp.title}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ gridColumn: "1 / -1", marginBottom: 0 }}>
            <label htmlFor="topic">Konu</label>
            <input id="topic" name="topic" required />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <button className="btn btn-primary" type="submit">
              Dersi oluştur
            </button>
          </div>
        </form>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h2 className="h2">Dersleri tamamla (rapor + ödev)</h2>
        {plannedLessons.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            Planlı ders yok.
          </p>
        ) : (
          plannedLessons.map((l) => (
            <div key={l.id} className="card" style={{ boxShadow: "none", marginTop: 12 }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 900 }}>{l.topic}</div>
                  <div className="muted" style={{ fontSize: "0.92rem" }}>
                    {l.scheduledAt.toISOString().slice(0, 16).replace("T", " ")} ·{" "}
                    <span className="badge warn">{l.status}</span>
                  </div>
                </div>
              </div>
              <form action={completeLessonAction} style={{ marginTop: 10 }}>
                <input type="hidden" name="lessonId" value={l.id} />
                <div className="field">
                  <label htmlFor={`report-${l.id}`}>Ders sonrası rapor</label>
                  <textarea id={`report-${l.id}`} name="reportSummary" required />
                </div>
                <div className="grid2">
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor={`hwtitle-${l.id}`}>Ödev başlığı</label>
                    <input id={`hwtitle-${l.id}`} name="homeworkTitle" required />
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor={`hwdue-${l.id}`}>Teslim (opsiyonel)</label>
                    <input id={`hwdue-${l.id}`} name="homeworkDueAt" type="datetime-local" />
                  </div>
                  <div className="field" style={{ gridColumn: "1 / -1", marginBottom: 0 }}>
                    <label htmlFor={`hwdesc-${l.id}`}>Ödev açıklaması</label>
                    <textarea id={`hwdesc-${l.id}`} name="homeworkDescription" required />
                  </div>
                </div>
                <button className="btn btn-primary" type="submit">
                  Tamamla ve webhook gönder
                </button>
              </form>
            </div>
          ))
        )}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <h2 className="h2">Ödev takibi</h2>
        {student.homework.length === 0 ? (
          <p className="muted" style={{ margin: 0 }}>
            Ödev yok.
          </p>
        ) : (
          student.homework.map((hw) => (
            <div key={hw.id} className="card" style={{ boxShadow: "none", marginTop: 12 }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 900 }}>{hw.title}</div>
                  <div className="muted" style={{ fontSize: "0.92rem" }}>
                    <span className="badge warn">{hw.status}</span>
                    {hw.dueAt ? ` · teslim: ${hw.dueAt.toISOString().slice(0, 16).replace("T", " ")}` : null}
                  </div>
                </div>
                {hw.status !== "reviewed" ? (
                  <form action={markHomeworkReviewedAction}>
                    <input type="hidden" name="assignmentId" value={hw.id} />
                    <button className="btn" type="submit">
                      İncelendi
                    </button>
                  </form>
                ) : null}
              </div>
              <p style={{ marginBottom: 0 }}>{hw.description}</p>
              {hw.submissions.length ? (
                <div style={{ marginTop: 10 }}>
                  <div className="muted" style={{ fontWeight: 800 }}>
                    Teslimler
                  </div>
                  <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                    {hw.submissions.map((s) => (
                      <li key={s.id} style={{ marginBottom: 6 }}>
                        <span className="muted">{s.submittedAt.toISOString().slice(0, 16)}:</span> {s.note}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <form action={addHomeworkSubmissionAction} style={{ marginTop: 10 }}>
                <input type="hidden" name="assignmentId" value={hw.id} />
                <div className="field" style={{ marginBottom: 0 }}>
                  <label htmlFor={`sub-${hw.id}`}>Öğrenci notu (demo)</label>
                  <input id={`sub-${hw.id}`} name="note" placeholder="Teslim açıklaması" required />
                </div>
                <button className="btn" type="submit" style={{ marginTop: 10 }}>
                  Teslim ekle
                </button>
              </form>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
