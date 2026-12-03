const METRICS = [
  { key: "business", title: "Business", label: "active company goal" },
  { key: "product", title: "Product & service", label: "planned increments" },
  { key: "delivery", title: "Execution", label: "delivery items" },
];

export default function Overview({ data, promoted, capacity, openDrawer, go }) {
  const { northStar, metrics, receipt, lifecycle } = data.overview;
  const { original, achieved, countingRule, milestones } = northStar;
  const progress = Math.round(100 * achieved / original);
  const extension = data.strategy.promotion?.incrementId;
  const roadmap = data.strategy.roadmap;
  const activeGoals = new Set(roadmap.filter(({ horizon }) => horizon === "Now").map(({ goal }) => goal));
  const capabilities = new Set(roadmap.map(({ capability }) => capability));
  const values = {
    business: activeGoals.size,
    product: roadmap.length + Number(promoted),
    delivery: metrics.delivery.value + Number(promoted),
  };

  function showNorthStar() {
    openDrawer({
      title: "Milestone breakdown",
      content: (
        <>
          <p>{countingRule}</p>
          <dl className="detail-list">
            {milestones.map(({ label, completed, total }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{completed} of {total}</dd>
              </div>
            ))}
          </dl>
          <button
            className="button secondary"
            onClick={() => go("strategy", "roadmap", "roadmap-customer-progress")}
            type="button"
          >
            Open customer progress on the roadmap
          </button>
        </>
      ),
    });
  }

  return (
    <>
      <div className="overview-summary">
        <section aria-labelledby="overview-title" className="identity">
          <div>
            <div className="identity-title">
              <h1 id="overview-title">Ivylevel OS</h1>
              <button
                className="button byline"
                data-drawer-trigger
                onClick={() => openDrawer({
                  title: "About Ivylevel OS",
                  content: (
                    <>
                      <p>By Siraj. Ivylevel OS connects company strategy, product and service delivery, and executive judgment in one place.</p>
                      <p>The illustrative scenario uses synthetic data. The recorded snapshot preserves a separate, read-only view.</p>
                    </>
                  ),
                })}
                type="button"
              >
                By Siraj
              </button>
            </div>
            <p>Strategy to outcomes, with AI and human judgment.</p>
          </div>
          <div className="identity-actions">
            <button
              className="button secondary"
              onClick={() => go("strategy", "roadmap", "roadmap-customer-progress")}
              type="button"
            >
              Explore company roadmap
            </button>
            <button
              className="button secondary"
              onClick={() => go("execution", "build", "delivery-pipeline")}
              type="button"
            >
              Follow the build
            </button>
          </div>
        </section>

        <section aria-labelledby="north-star-title" className="north-star">
          <div className="north-star-copy">
            <h2 id="north-star-title">Customer North Star</h2>
            <div className="north-star-value">
              <strong>{progress}%</strong>
              <p>{achieved} of {original} original agreed milestones</p>
            </div>
          </div>
          <div className="north-star-progress">
            <div aria-hidden="true" className="milestone-bar">
              <div style={{ width: progress + "%" }} />
            </div>
            <div aria-hidden="true" className="milestone-scale"><span>0%</span><span>100%</span></div>
          </div>
          <button className="button north-star-button" data-drawer-trigger onClick={showNorthStar} type="button">
            See milestone breakdown
          </button>
        </section>

        <section aria-label="Supporting metrics" className="macro-row">
          {METRICS.map(({ key, title, label }) => {
            const metric = metrics[key];
            const hasExtension = key === "delivery" && promoted;
            return (
              <article className="surface macro-card" data-macro-card key={key}>
                <h2>{title}</h2>
                <div className="macro-value">
                  <strong>{values[key]}</strong>
                  <p>{label}{key === "business" && <span> · {capabilities.size} capabilities</span>}</p>
                </div>
                <p className="macro-summary">{hasExtension ? "Includes the promoted scenario increment." : metric.summary}</p>
                <button
                  className="button metric-link"
                  data-drawer-trigger
                  onClick={() => openDrawer({
                    title: title + " details",
                    content: (
                      <>
                        <p>{metric.detail}</p>
                        {hasExtension && <p>{extension} uses one of {capacity} delivery slots in this scenario.</p>}
                        <button
                          className="button secondary"
                          onClick={() => go(...metric.destination)}
                          type="button"
                        >
                          {metric.action}
                        </button>
                      </>
                    ),
                  })}
                  type="button"
                >
                  View {title.toLowerCase()} details
                </button>
              </article>
            );
          })}
        </section>

        <section aria-labelledby="attention-title" className="surface attention-strip" data-attention-strip>
          <div className="attention-title">
            <h2 id="attention-title">Needs attention</h2>
            <button
              className="button metric-link"
              data-drawer-trigger
              onClick={() => openDrawer({
                title: "Receipt unresolved",
                content: (
                  <>
                    <p><strong>{receipt.id}</strong> · {receipt.summary}</p>
                    <p>{receipt.detail}</p>
                    <button
                      className="button secondary"
                      onClick={() => go("execution", "run", "inspect-ai-work")}
                      type="button"
                    >
                      Open Run evidence
                    </button>
                  </>
                ),
              })}
              type="button"
            >
              {receipt.unresolved} receipt unresolved
            </button>
          </div>
          <div aria-label="Operating contracts" className="attention-contracts">
            {data.execution.contracts.map(({ id, name, status }) => (
              <div className="attention-contract" key={id}>
                <span>{name}</span>
                <span className={"status " + status.toLowerCase()}>{status}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section aria-labelledby="lifecycle-title" className="surface lifecycle" data-lifecycle-trail>
        <div className="section-intro">
          <h2 id="lifecycle-title">Selected lifecycle trail</h2>
          <p>{promoted ? "Scenario increment promoted" : lifecycle.subject}</p>
        </div>
        <ol className="lifecycle-steps">
          {lifecycle.steps.map(({ title, detail, destination }) => (
            <li key={title}>
              <button className="button secondary" onClick={() => go(...destination)} type="button">
                <strong>{title}</strong>
                <span>{detail}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
