import React from 'react';
import type { Claim, TourEvidence } from '../../types/lesson.types';

const EVIDENCE_LABEL: Record<TourEvidence, string> = {
  documented: '',
  interpretation: 'Interpretation',
  mixed: 'Interpreted link'
};

// Documented claims carry no chip (it is the default); only claims that go
// beyond the evidence get a dashed chip, so the caution still reads at a glance.
const EVIDENCE_STYLE: Record<TourEvidence, string> = {
  documented: 'border-maya-gold/60 bg-maya-gold/15 text-maya-goldLight',
  interpretation: 'border-dashed border-white/30 bg-white/5 text-maya-textDim',
  mixed: 'border-dashed border-maya-gold/50 bg-maya-gold/10 text-maya-goldLight'
};

export const EvidenceChip: React.FC<{ status: TourEvidence }> = ({ status }) =>
  status === 'documented' ? null : (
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
        <EvidenceChip status={claim.status} />{' '}
        <span className={claim.status === 'documented' ? '' : 'ml-1'}>{claim.text}</span>
      </li>
    ))}
  </ul>
);
