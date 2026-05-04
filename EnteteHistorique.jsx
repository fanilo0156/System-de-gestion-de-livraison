function EnteteHistorique({ t }) {
  return (
    <section className="historique-hero">
      <span className="historique-eyebrow">{t.history}</span>

      <h2>{t.pageTitle}</h2>
      <p>{t.pageSubtitle}</p>
    </section>
  );
}

export default EnteteHistorique;