import { registerRoot } from 'remotion';
import { makeRoot } from '../../../remotion/Root';
import { fixtureRegistry } from './registry';
registerRoot(makeRoot(fixtureRegistry));
