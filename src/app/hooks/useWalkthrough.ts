import { createContext, use } from 'react';
import type { WalkthroughName } from '@/core/walkthrough/walkthroughs';

/** Starts a walkthrough, from the card before its first stop. */
export type StartWalkthrough = (name: WalkthroughName) => void;

export const WalkthroughContext = createContext<StartWalkthrough | undefined>(undefined);

/** For what starts a walkthrough. Outside a WalkthroughGuide, as in a story, nothing starts. */
export const useWalkthrough = (): StartWalkthrough => use(WalkthroughContext) ?? nothing;

const nothing = () => {};
