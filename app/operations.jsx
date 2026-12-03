const statusStyles = {
  PASS: "status pass",
  HOLD: "status hold",
  BLOCK: "status block",
}

function Status({ value }) {
  return <span className={statusStyles[value] ?? "tag"}>{value}</span>
}

function DetailFields({ fields }) {
  return (
    <dl className="op-fields">
      {fields.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function StageButton({ stage, index, openDrawer }) {
  return (
    <button
      className="op-stage"
      data-drawer-trigger
      onClick={() => openDrawer({
        title: stage.title,
        content: (
          <>
            <p className="op-detail-meta"><span>{stage.id}</span><Status value={stage.status} /></p>
            <p>{stage.detail}</p>
          </>
        ),
      })}
    >
      <span className="op-step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      <span className="op-stage-label">{stage.title}</span>
      <Status value={stage.status} />
    </button>
  )
}

function AIWork({ work }) {
  return (
    <div className="op-ai-work">
      <p className="op-detail-meta"><span>{work.id} · {work.caseId}</span><Status value={work.status} /></p>
      <dl className="op-eval-scores">
        <div>
          <dt>Grounded</dt>
          <dd>{work.grounded}/{work.total} grounded</dd>
        </div>
        <div>
          <dt>Useful</dt>
          <dd>{work.useful}/{work.total} useful</dd>
        </div>
      </dl>
      {work.unsupportedClaim && (
        <div className="op-evidence-note op-unsupported">
          <h3>Unsupported claim</h3>
          <blockquote>{work.unsupportedClaim}</blockquote>
        </div>
      )}
      <div className="op-evidence-note op-correction">
        <h3>Human coach correction · {work.coachId}</h3>
        <p>{work.correction}</p>
      </div>
      <details className="op-source-coverage">
        <summary>Source coverage and eval detail</summary>
        <p>{work.evalDetail}</p>
        <DetailFields fields={work.sourceCoverage.map(({ label, status, finding }) => [
          label,
          <><strong>{status}.</strong> {finding}</>,
        ])} />
      </details>
    </div>
  )
}

function Run({ execution, openDrawer }) {
  const { caseId, title, summary, stages, contracts, aiWork } = execution

  return (
    <>
      <header className="op-header">
        <div>
          <p className="eyebrow">Case delivery · {caseId}</p>
          <h2>{title}</h2>
          <p>{summary}</p>
        </div>
        <button
          id="inspect-ai-work"
          className="button primary"
          data-drawer-trigger
          onClick={() => openDrawer({ title: "Inspect AI work", content: <AIWork work={aiWork} /> })}
        >
          Inspect AI work
        </button>
      </header>

      <div className="op-run-grid">
        <section className="surface op-panel" aria-labelledby="case-path">
          <div className="op-panel-heading">
            <h3 id="case-path" tabIndex={-1}>Case path</h3>
            <span className="tag">{stages.length} steps</span>
          </div>
          <ol className="op-stage-list">
            {stages.slice(0, 5).map((stage, index) => (
              <li key={stage.id}><StageButton stage={stage} index={index} openDrawer={openDrawer} /></li>
            ))}
          </ol>
          <h4 className="op-fork-title">Dual authority fork</h4>
          <div className="op-fork">
            {["Within Accepted Scope", "Reserved Human Judgment"].map((authority, index) => {
              const stage = stages[index + 5]

              return (
                <div className="op-fork-branch" key={authority}>
                  <h5>{authority}</h5>
                  <StageButton stage={stage} index={index + 5} openDrawer={openDrawer} />
                </div>
              )
            })}
          </div>
          <ol className="op-stage-list" start={8}>
            {stages.slice(7).map((stage, index) => (
              <li key={stage.id}><StageButton stage={stage} index={index + 7} openDrawer={openDrawer} /></li>
            ))}
          </ol>
        </section>

        <section className="surface op-panel" aria-labelledby="run-contracts">
          <h3 id="run-contracts">Evaluation contracts</h3>
          <ul className="op-list">
            {contracts.map((contract) => (
              <li key={contract.id}>
                <button
                  className="op-contract"
                  data-drawer-trigger
                  onClick={() => openDrawer({
                    title: `${contract.name} contract`,
                    content: (
                      <>
                        <p className="op-detail-meta"><span>{contract.id}</span><Status value={contract.status} /></p>
                        <DetailFields fields={[
                          ["Counting rule", contract.rule],
                          ["Key evidence", contract.evidence],
                          ["Disposition", contract.disposition],
                        ]} />
                      </>
                    ),
                  })}
                >
                  <span><strong>{contract.name}</strong><span className="op-subtext">{contract.summary}</span></span>
                  <Status value={contract.status} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}

function Build({ execution, promotion, openDrawer, go }) {
  return (
    <>
      <header className="op-header">
        <div>
          <p className="eyebrow">Spec-driven delivery</p>
          <h2 id="delivery-pipeline" tabIndex={-1}>Delivery pipeline</h2>
          <p>Follow delivery from the requirement through independent verification and release.</p>
        </div>
      </header>

      <div className="op-run-grid">
        <section className="surface op-panel" aria-labelledby="delivery-gates">
          <h3 id="delivery-gates">Build gates</h3>
          <ol className="op-stage-list">
            {execution.pipeline.map((stage, index) => (
              <li key={stage.id}><StageButton stage={stage} index={index} openDrawer={openDrawer} /></li>
            ))}
          </ol>
        </section>
        <section className="surface op-panel" aria-labelledby="contribution-credits">
          <h3 id="contribution-credits">Contribution Credits</h3>
          <dl className="op-credits">
            {execution.credits.map(({ actor, contribution, gate }) => (
              <div key={actor}>
                <dt>{actor}</dt>
                <dd>{contribution}<span className="op-subtext">{gate}</span></dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {promotion && (
        <section className="surface op-panel op-extension">
          <div>
            <p className="eyebrow">Scenario extension</p>
            <h3>{promotion.title}</h3>
            <p>{promotion.incrementId} · Linked to {promotion.decisionId}</p>
          </div>
          <button className="button secondary" onClick={() => go("strategy", "priorities", "scenario-work")}>
            View linked increment
          </button>
        </section>
      )}
    </>
  )
}

function Journey({ journey, openDrawer, go }) {
  return (
    <>
      <header className="op-header">
        <div>
          <p className="eyebrow">Case handoffs</p>
          <h2>Journey map</h2>
          <p>See who owns each handoff and what evidence travels with the case.</p>
        </div>
        <button className="button secondary" onClick={() => go("execution", "run", "inspect-ai-work")}>
          Review AI evidence
        </button>
      </header>
      <ol className="op-card-grid">
        {journey.map((step) => (
          <li key={step.id} className="surface op-panel op-record">
            <p className="eyebrow">{step.owner}</p>
            <h3>{step.title}</h3>
            <p>{step.evidence}</p>
            <button
              className="button secondary"
              data-drawer-trigger
              aria-label={`Inspect handoff: ${step.title}`}
              onClick={() => openDrawer({
                title: step.title,
                content: <DetailFields fields={[
                  ["Owner", step.owner],
                  ["Evidence", step.evidence],
                  ["Next handoff", step.handoff],
                ]} />,
              })}
            >
              Inspect handoff
            </button>
          </li>
        ))}
      </ol>
    </>
  )
}

export function Execution({ data, tab = "run", mode, promoted, openDrawer, go }) {
  const { execution, strategy } = data
  const promotion = mode === "illustrative_scenario" && promoted ? strategy.promotion : null

  if (tab === "build") {
    return <Build execution={execution} promotion={promotion} openDrawer={openDrawer} go={go} />
  }
  if (tab === "journey") {
    return <Journey journey={execution.journey} openDrawer={openDrawer} go={go} />
  }
  return <Run execution={execution} openDrawer={openDrawer} />
}

function PacketButton({ packet, openDrawer, go }) {
  return (
    <button
      id={packet.id}
      className="button secondary"
      data-drawer-trigger
      aria-label={`Open decision packet: ${packet.title}`}
      onClick={() => openDrawer({
        title: packet.title,
        content: (
          <>
            <p className="eyebrow">{packet.id}</p>
            <DetailFields fields={[
              ["Recommendation", packet.recommendation],
              ["Decision owner", packet.owner],
              ["Key evidence / gap", packet.evidence],
              ["Trade-off options", packet.tradeoff],
              ["Displaced work", packet.displacedWork],
              ["Next executor", packet.nextExecutor],
            ]} />
            {packet.inspect && (
              <button className="button secondary" onClick={() => go("execution", "run", "inspect-ai-work")}>
                Review AI evidence
              </button>
            )}
            {packet.incrementId && (
              <button className="button secondary" onClick={() => go("strategy", "priorities", "scenario-work")}>
                View linked increment
              </button>
            )}
          </>
        ),
      })}
    >
      Open decision packet
    </button>
  )
}

function DecisionCard({ packet, openDrawer, go }) {
  return (
    <article className="op-record">
      <p className="eyebrow">{packet.id}</p>
      <h4>{packet.title}</h4>
      <p>{packet.recommendation}</p>
      <p className="op-subtext">Decision owner · {packet.owner}</p>
      <PacketButton packet={packet} openDrawer={openDrawer} go={go} />
    </article>
  )
}

function DecisionQueue({ id, title, packets, openDrawer, go }) {
  return (
    <section className="surface op-panel">
      <h3 id={id} tabIndex={id ? -1 : undefined}>{title}</h3>
      <div className="op-records">
        {packets.map((packet) => <DecisionCard key={packet.id} packet={packet} openDrawer={openDrawer} go={go} />)}
      </div>
    </section>
  )
}

function PromotionDecision({ promotion, openDrawer, go }) {
  const packet = {
    id: promotion.decisionId,
    title: promotion.title,
    recommendation: promotion.recommendation,
    owner: promotion.owner,
    evidence: promotion.evidence,
    tradeoff: promotion.alternative,
    displacedWork: `${promotion.displacedId} · ${promotion.displacedTitle}`,
    nextExecutor: promotion.nextExecutor,
    incrementId: promotion.incrementId,
  }

  return (
    <section id="promotion-decision" tabIndex={-1} className="surface op-panel op-promotion">
      <h3>Recorded scenario decision</h3>
      <DecisionCard packet={packet} openDrawer={openDrawer} go={go} />
    </section>
  )
}

function DesignChoices({ choices, openDrawer }) {
  return (
    <ul className="op-card-grid">
      {choices.map(({ id, title, summary, evidence }) => (
        <li key={id} className="surface op-panel op-record">
          <h3>{title}</h3>
          <p>{summary}</p>
          <button
            className="button secondary"
            data-drawer-trigger
            aria-label={`Read design rationale: ${title}`}
            onClick={() => openDrawer({
              title,
              content: <DetailFields fields={[["Choice", summary], ["Rationale", evidence]]} />,
            })}
          >
            Read rationale
          </button>
        </li>
      ))}
    </ul>
  )
}

function Changes({ changes, go }) {
  return (
    <ul className="op-card-grid">
      {changes.map(({ id, title, summary, question, target }) => (
        <li key={id} className="surface op-panel op-record">
          <h3>{title}</h3>
          <p>{summary}</p>
          <p className="op-question">{question}</p>
          <button className="button secondary" onClick={() => go("strategy", "roadmap", target)}>
            View roadmap question
          </button>
        </li>
      ))}
    </ul>
  )
}

const decisionHeadings = {
  judgment: "For judgment",
  history: "Decisions and why",
  design: "Design choices",
  changes: "What changed",
}

export function Decisions({ data, tab = "judgment", mode, promoted, openDrawer, go }) {
  const { decisions, strategy } = data
  const promotion = mode === "illustrative_scenario" && promoted ? strategy.promotion : null
  const showsPromotion = promotion && (tab === "judgment" || tab === "history")

  return (
    <>
      <header className="op-header">
        <div>
          <p className="eyebrow">Decisions &amp; learning</p>
          <h2>{decisionHeadings[tab] ?? decisionHeadings.judgment}</h2>
        </div>
      </header>
      {showsPromotion && <PromotionDecision promotion={promotion} openDrawer={openDrawer} go={go} />}
      {tab === "judgment" && (
        <div className="op-queue-grid">
          <DecisionQueue id="decision-ready" title="Ready for judgment" packets={decisions.ready} openDrawer={openDrawer} go={go} />
          <DecisionQueue title="Work needed" packets={decisions.needsWork} openDrawer={openDrawer} go={go} />
        </div>
      )}
      {tab === "history" && <DecisionQueue id="decision-history" title="Decision history" packets={decisions.history} openDrawer={openDrawer} go={go} />}
      {tab === "design" && <DesignChoices choices={decisions.design} openDrawer={openDrawer} />}
      {tab === "changes" && <Changes changes={decisions.changes} go={go} />}
    </>
  )
}
