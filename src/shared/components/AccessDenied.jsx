function AccessDenied({ allowedRole }) {
  return (
    <section className="empty-state">
      <p className="eyebrow">Restricted</p>
      <h1>{allowedRole} access required</h1>
      <p>
        Your current account can keep working in the areas available from the
        navigation.
      </p>
    </section>
  );
}

export default AccessDenied;
