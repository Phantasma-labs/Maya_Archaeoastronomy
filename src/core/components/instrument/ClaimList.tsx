import React from 'react';
import type { Claim, TourEvidence } from '../../types/lesson.types';

const EVIDENCE_LABEL: Record<TourEvidence, string> = {
  documented: 'Documented',
  interpretation: 'Interpretation',
  mixed: 'Documented · interpreted link'
};

// Documented = solid gold chip; interpretation = dashed, dimmer chip, so the
// evidence/interpretation distinction reads at a glance, not only by label.
const EVIDENCE_STYLE: Record<TourEvidence, string> = {
  documented: 'border-maya-gold/60 bg-maya-gold/15 text-maya-goldLight',
  interpretation: 'border-dashed border-white/30 bg-white/5 text-maya-textDim',
  mixed: 'border-dashed border-maya-gold/50 bg-maya-gold/10 text-maya-goldLight'
};

export const EvidenceChip: React.FC<{ status: TourEvidence }> = ({ status }) => (
  <span
    className={`inline-block whitespace-nowrap text-[10px] font-mono px-1.5 py-px rounded-full border align-middle ${EVIDENCE_STYLE[status]}`}
  >
    {EVIDENCE_LABEL[status]}
  </span>
);

/** Evidence-tagged statements — the scholarly-caution rule made visible. */
export const ClaimList: React.FC<{ claims: Claim[] }> = ({ claims }) => (
  <ul className="space-y-2.5">
    {claims.map((claim) => (
      <li key={claim.text} className="text-[13px] text-maya-textDim leading-relaxed">
        <EvidenceChip status={claim.status} /> <span className="ml-1">{claim.text}</span>
      </li>
    ))}
  </ul>
);
