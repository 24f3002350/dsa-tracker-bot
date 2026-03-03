import type { PlatformSubmission } from '../types';

/** A platform poller fetches accepted submissions newer than `since` for a handle. */
export type PlatformPoller = (handle: string, since: number) => Promise<PlatformSubmission[]>;
