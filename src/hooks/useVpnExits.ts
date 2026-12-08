import { useEffect, useSyncExternalStore } from 'react';
import { useAppSelector } from '../store';
import { selectBlokliUrl } from '../store/selectors/blokli';
import { getVpnExitNodes } from '../blokli/api';

// exits register and leave rarely, every node icon on screen shares one list per blokli
const REFRESH_MS = 10 * 60_000;
// after a failed read
const RETRY_MS = 60_000;

const EMPTY = new Set<string>();
const lists = new Map<string, { exits: Set<string>; nextAt: number; loading: boolean }>();
const listeners = new Set<() => void>();

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
};

const refresh = (blokliUrl: string) => {
  const list = lists.get(blokliUrl) ?? { exits: EMPTY, nextAt: 0, loading: false };
  lists.set(blokliUrl, list);
  if (list.loading || Date.now() < list.nextAt) return;
  list.loading = true;
  getVpnExitNodes({ blokliUrl, timeout: 30_000 })
    .then(
      (exits) => {
        list.exits = new Set(exits);
        list.nextAt = Date.now() + REFRESH_MS;
        listeners.forEach((listener) => listener());
      },
      (e) => {
        list.nextAt = Date.now() + RETRY_MS;
        console.warn('Could not read the Gnosis VPN exits from blokli', e);
      },
    )
    .finally(() => {
      list.loading = false;
    });
};

/**
 * The nodes registered as Gnosis VPN exits (gvpn:exit in the HoprServiceRegistry), lowercase, from
 * blokli; empty until it answers or without blokli.
 */
export const useVpnExits = () => {
  const blokliUrl = useAppSelector(selectBlokliUrl);
  useEffect(() => {
    if (blokliUrl) refresh(blokliUrl);
  });
  return useSyncExternalStore(subscribe, () => (blokliUrl && lists.get(blokliUrl)?.exits) || EMPTY);
};
