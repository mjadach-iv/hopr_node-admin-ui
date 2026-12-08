import { useRef, useState } from 'react';
import { isAddress } from 'viem';
import { useAppSelector } from '../store';
import * as indexerApi from '../indexer/api';
import { useVisibleInterval } from './usePageVisible';

// the lifetime figures of blokli next to them are read about as often
const INTERVAL = 60_000;

const lowercaseKey = (addresses: (string | null | undefined)[]) =>
  Array.from(
    new Set(
      addresses.filter((address): address is string => !!address && isAddress(address)).map((a) => a.toLowerCase()),
    ),
  )
    .sort()
    .join(',');

const toMap = (record: Record<string, string>) =>
  new Map(Object.entries(record).map(([address, wei]) => [address.toLowerCase(), BigInt(wei)]));

/**
 * Every exit earning the indexer has, the PIX rewards of the safes with a Gnosis VPN exit, to go into
 * the nets next to blokli's lifetime earned and spent: `ofSafe` for a safe with an exit, `ofNode` for
 * a node that is its safe's only exit, as the earnings charts count them. Without an indexer, e.g. on
 * the web deploys, and until it answers, they are 0 and `has…` false.
 */
export const useExitEarnings = ({
  nodes = [],
  safes = [],
}: {
  nodes?: (string | null | undefined)[];
  safes?: (string | null | undefined)[];
}) => {
  const available = useAppSelector((store) => store.indexer.available);
  const nodesKey = lowercaseKey(nodes);
  const safesKey = lowercaseKey(safes);
  const key = `${nodesKey}|${safesKey}`;
  // the last answer is kept while other addresses load, what it holds of them is still right
  const [loaded, set_loaded] = useState<{ nodes: Map<string, bigint>; safes: Map<string, bigint> } | null>(null);
  const latestKey = useRef(key);
  latestKey.current = key;

  useVisibleInterval(
    () => {
      if (!available || key === '|') return;
      const requestKey = key;
      return indexerApi
        .getExitEarnings({
          nodes: nodesKey ? nodesKey.split(',') : [],
          safes: safesKey ? safesKey.split(',') : [],
        })
        .then(
          (data) => {
            if (latestKey.current === requestKey) set_loaded({ nodes: toMap(data.nodes), safes: toMap(data.safes) });
          },
          // a failed refresh keeps the figures shown
          (e) => console.warn('Could not load the exit earnings', e),
        );
    },
    INTERVAL,
    [available, key],
  );

  const zero = BigInt(0);
  return {
    ofNode: (address: string) => loaded?.nodes.get(address.toLowerCase()) ?? zero,
    ofSafe: (address: string | null | undefined) => (address && loaded?.safes.get(address.toLowerCase())) || zero,
    hasNode: (address: string) => !!loaded?.nodes.has(address.toLowerCase()),
    hasSafe: (address: string | null | undefined) => !!address && !!loaded?.safes.has(address.toLowerCase()),
  };
};
