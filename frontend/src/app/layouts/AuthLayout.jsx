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
      <aside className="auth-shift-panel" aria-label="Hospital information">
        <p className="eyebrow">Hospital</p>
        <h2>Patient Care Hospital</h2>
        <div className="shift-list">
          <span>Address</span>
          <strong>123 Health Avenue, Medical District</strong>
          <span>Emergency</span>
          <strong>+1 (800) 555-CARE</strong>
          <span>General enquiries</span>
          <strong>+1 (800) 555-0142</strong>
        </div>
      </aside>
    </main>
  );
}

export default AuthLayout;
