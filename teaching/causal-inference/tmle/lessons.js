import compare from './units/compare.js';
import weights from './units/weights.js';
import influence from './units/influence.js';
import scores from './units/scores.js';
import eif from './units/eif.js';
import projection from './units/projection.js';
import oneStep from './units/one-step.js';
import orthogonality from './units/orthogonality.js';
import target from './units/target.js';
import robustness from './units/robustness.js';
import curve from './units/curve.js';
import exact from './units/exact.js';
import enumeration from './units/enumeration.js';
import samples from './units/samples.js';
import remainder from './units/remainder.js';
import gap from './units/gap.js';
import noise from './units/noise.js';
import linearization from './units/linearization.js';
import overlap from './units/overlap.js';
import continuous from './units/continuous.js';

// Keep the five parts in sync with the section headings in course/map.js.
export const lessons=[
  compare, weights,
  influence, scores, eif, projection,
  oneStep, orthogonality, target, robustness, curve,
  exact, enumeration, samples,
  remainder, gap, noise, linearization, overlap, continuous,
];
