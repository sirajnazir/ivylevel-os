// Fixed calculations are deliberately outside the model. All currency inputs are whole dollars.
export const rules = { rate: 0.007, minimum: 4, confidence: 0.8, refunds: 0.2, retries: 2, sample: 600, days: 14 };
export const dollars = x => x == null ? "Unknown" : "$" + x.toLocaleString("en-US", { maximumFractionDigits: 2 });
export const percent = x => x == null ? "Unknown" : Math.round(x * 1000) / 10 + "%";

export function integer(value, min = 0, max = 100000) {
  if (!Number.isSafeInteger(value) || value < min || value > max) throw Error("Use whole numbers between " + min + " and " + max + ".");
  return value;
}

// Uniform Beta(1,1) prior. P(p > cutoff | k, n) = binomial CDF(k, n+1, cutoff).
// Sum terms in log space so large samples with very small tails remain well behaved.
export function probability(k, n, cutoff) {
  integer(n, 1);
  integer(k, 0, n);
  if (!(cutoff > 0 && cutoff < 1)) throw Error("Invalid target rate.");
  const logOdds = Math.log(cutoff) - Math.log1p(-cutoff);
  let term = (n + 1) * Math.log1p(-cutoff), total = 0;
  for (let i = 0; i <= k; i++) {
    total += Math.exp(term);
    term += Math.log(n + 1 - i) - Math.log(i + 1) + logOdds;
  }
  return Math.min(1, Math.max(0, total));
}

export function score(plan, report, round, timestamp) {
  const { visits, payments, refunds, spent } = report;
  integer(visits, 1);
  integer(payments, 0, visits);
  integer(refunds, 0, payments);
  integer(spent);
  const confidence = probability(payments, visits, plan.rate);
  const cost = payments ? spent / payments : null;
  const refundRate = payments ? refunds / payments : null;
  const end = visits >= plan.sample || (plan.budget > 0 && spent >= plan.budget)
    || timestamp >= plan.deadline || report.closed === true;
  let verdict = "collect", reason = "Keep collecting evidence up to the sample, deadline or budget limit.";
  if (spent > plan.budget) {
    verdict = "stop";
    reason = "Reported spending exceeds the approved limit. Stop and review it.";
  } else if (payments >= plan.minimum && confidence >= plan.confidence && cost < plan.maxCost && refundRate <= plan.refunds) {
    verdict = "propose";
    reason = "The test clears the payment, cost, refund and confidence rules. Only you can authorize a build.";
  } else if (end && (confidence < 0.5 || round >= plan.retries)) {
    verdict = "stop";
    reason = confidence < 0.5 ? "The test ended below the evidence floor." : "The test used both retries without meeting the rules.";
  } else if (end) {
    verdict = "retry";
    reason = "The result is inconclusive. Change one part of the test and keep the remaining budget.";
  }
  return { verdict, reason, confidence, cost, refundRate };
}

// A narrow policy check, never legal approval or consent to publish.
export function screen(text) {
  const flags = [];
  if (/\b(guarantee[ds]?|risk[- ]free|guaranteed|promise[d]? results|instant success|no risk)\b|100\s*%/i.test(text))
    flags.push("Remove the unverified promise.");
  if (/https?:\/\/|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\d[ .()-]*){10}/i.test(text))
    flags.push("Remove links and personal contact details.");
  return flags;
}

export function testPrototype(build, offer, checkedDraft) {
  const checks = [
    ["Offer and price match the approved version", build.product === offer.product && build.price === offer.price && (!offer.version || build.version === offer.version)],
    ["The preview uses the reviewed copy", build.copy === checkedDraft.copy && build.headline === checkedDraft.headline],
    ["The page includes a delivery step", Boolean(build.steps?.length === 3 && build.steps[1] === offer.delivery && build.steps.every(item => item.trim()))],
    ["No payment or contact form", build.action === "Preview only"],
    ["Copy passed the local policy rules", screen(JSON.stringify(build)).length === 0],
  ];
  return { checks, passed: checks.every(([,ok]) => ok) };
}

function escapeHTML(value) {
  const escaped = { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" };
  return String(value).replace(/[&<>"']/g, c => escaped[c]);
}

export function previewHTML(product) {
  const e = escapeHTML;
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'">' +
    '<title>' + e(product.product) + '</title><style>body{background:#f8f5ed;font:18px/1.55 system-ui;color:#26211e;margin:0}main{max-width:640px;margin:7vh auto;padding:6vw}small{color:#71405b;font-weight:700}h1{font:600 clamp(34px,6vw,66px)/1.05 Georgia;letter-spacing:-.04em}strong{color:#681e3c}section{background:white;padding:22px;border-radius:16px;margin-top:32px}li{margin:8px 0}</style>' +
    '<main><small>PRIVATE PROTOTYPE · NO CHECKOUT</small><h1>' + e(product.headline) + '</h1><p>' + e(product.copy) +
    '</p><strong>' + e(product.product) + ' · ' + e(dollars(product.price)) + '</strong><section><h2>How it works</h2><ol>' +
    product.steps.map(step => '<li>' + e(step) + '</li>').join("") + '</ol></section><p>This preview accepts no payments or contact details.</p></main></html>';
}
