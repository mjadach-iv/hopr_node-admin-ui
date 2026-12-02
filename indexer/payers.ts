import { getAnnouncements, getVpnExitNodes } from '../src/blokli/api';
import { blokliApiError } from '../src/blokli/client';
import type { PayerKind } from '../src/indexer/types';
import type { IndexerDb } from './db';
import type { Log } from './sync';

// a node can register as an exit or announce an address any time, so every payer is asked about again
const RECHECK_S = 60 * 60;
// the nodes that opened their first channel since are asked about this often
const CHECK_NEW_MS = 60_000;
const BLOKLI_TIMEOUT = 30_000;

const errorMessage = (e: unknown) => (e instanceof Error ? e.message.split('\n')[0] : String(e));

/**
 * Tells the Gnosis VPN nodes among those that pay tickets, from what they registered on chain:
 * - an exit is in the HoprServiceRegistry as gvpn:exit, which is certain
 * - a client bound its key and never announced an address, as the Gnosis VPN client does. Any other
 *   app on hopr-lib that does not publish itself looks the same, so this one is very likely only
 * Every other node is 'other', a relay mostly: on 2 hops and more it pays the next relay whoever
 * sent the packet, so its tickets cannot be told apart. Blokli has the current state only, a client
 * that announces an address later is 'other' for its whole history.
 */
export const createPayers = ({ db, log, stopped }: { db: IndexerDb; log: Log; stopped: () => boolean }) => {
  let lastRun = 0;
  let running = false;
  let noRegistryFor: string | null = null;

  const exitsOf = async (blokliUrl: string) => {
    try {
      const exits = await getVpnExitNodes({ blokliUrl, timeout: BLOKLI_TIMEOUT });
      noRegistryFor = null;
      return new Set(exits);
    } catch (e) {
      // a blokli from before the service registry does not know the query
      if (!(e instanceof blokliApiError) || e.code !== 'GRAPHQL_ERROR') throw e;
      if (noRegistryFor !== blokliUrl) {
        noRegistryFor = blokliUrl;
        log.warn(`[indexer] blokli lists no Gnosis VPN exits: ${errorMessage(e)}`);
      }
      return new Set<string>();
    }
  };

  return {
    // never throws: the earnings are counted as 'other' until blokli answers
    refresh: async (blokliUrl: string) => {
      if (running || Date.now() - lastRun < CHECK_NEW_MS) return;
      lastRun = Date.now();
      running = true;
      try {
        const now = Math.floor(Date.now() / 1000);
        const addresses = db.payersToCheck(now - RECHECK_S);
        if (addresses.length === 0) return;
        const [exits, announcements] = await Promise.all([
          exitsOf(blokliUrl),
          getAnnouncements({ blokliUrl, timeout: BLOKLI_TIMEOUT }, addresses),
        ]);
        if (stopped()) return;
        const kinds = new Map<string, PayerKind>();
        // a node blokli did not answer for is asked about again next time
        announcements.forEach((announcement, address) =>
          kinds.set(address, exits.has(address) ? 'vpnExit' : announcement === 'keyOnly' ? 'vpnClient' : 'other'),
        );
        db.savePayers(kinds, now);
      } catch (e) {
        if (!stopped()) log.warn(`[indexer] could not read the Gnosis VPN nodes from blokli: ${errorMessage(e)}`);
      } finally {
        running = false;
      }
    },
  };
};
