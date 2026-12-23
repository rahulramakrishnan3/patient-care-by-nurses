import { useMemo } from "react";
import { useCareData } from "../../features/careLogs/useCareData.js";
import { isSameDay } from "../../shared/utils/date.js";

function AuthLayout({ children }) {
  const { careLogs } = useCareData();

  const stats = useMemo(() => {
    const todayLogs = careLogs.filter((log) => isSameDay(log.recordedAt));
    const followUpsNeeded = careLogs.filter((log) => log.followUpNeeded);

    return {
      totalChecks: todayLogs.length,
      vitalsReviewed: todayLogs.filter((log) => log.vitals).length,
      notesPending: followUpsNeeded.length,
      doctorFollowUps: followUpsNeeded.length,
    };
  }, [careLogs]);

  return (
    <main className="auth-page">
      <section className="auth-panel" aria-label="Authentication">
        <div className="brand-mark">
          <span className="brand-mark__symbol">PC</span>
          <div>
            <p className="eyebrow">Patient Care</p>
            <h1>Care record console</h1>
          </div>
        </div>
        {children}
      </section>
      <aside className="auth-shift-panel" aria-label="Sample shift overview">
        <p className="eyebrow">Today</p>
        <h2>{stats.totalChecks} ward checks logged</h2>
        <div className="shift-list">
          <span>Vitals reviewed</span>
          <strong>{stats.vitalsReviewed}</strong>
          <span>Care notes pending</span>
          <strong>{stats.notesPending}</strong>
          <span>Doctor follow-ups</span>
          <strong>{stats.doctorFollowUps}</strong>
        </div>
      </aside>
    </main>
  );
}

export default AuthLayout;
