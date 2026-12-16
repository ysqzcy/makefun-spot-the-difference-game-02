// The five dives, shallow to deep. Each scene paints itself in code and
// declares a pool of ten differences; the daily seed picks the subset.
import { reef } from './reef.js';
import { wreck } from './wreck.js';
import { trench } from './trench.js';
import { vents } from './vents.js';
import { grotto } from './grotto.js';

export const SCENES = [reef, wreck, trench, vents, grotto];
