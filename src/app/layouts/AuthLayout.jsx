function AuthLayout({ children }) {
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
        <h2>32 ward checks logged</h2>
        <div className="shift-list">
          <span>Vitals reviewed</span>
          <strong>18</strong>
          <span>Care notes pending</span>
          <strong>4</strong>
          <span>Doctor follow-ups</span>
          <strong>3</strong>
        </div>
      </aside>
    </main>
  );
}

export default AuthLayout;
