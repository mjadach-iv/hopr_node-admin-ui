import { useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import styled from '@emotion/styled';
import { useLocation } from 'react-router-dom';
import { formatEther } from 'viem';
import { Popover } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useAppSelector } from '../../store';
import { selectSafeFunds, sumSafeNodes } from '../../store/selectors/blokli';
import { shrinkNumber } from '../../utils/amount';
import { useExitEarnings } from '../../hooks/useExitEarnings';
import { StatusPill } from '../StatusPill';
import { RpcError } from '../RpcError';

// HOPR Components
import FAQ from '../Faq';
import nodeInfoData from '../Faq/node-faq';
import Tooltip from '../../future-hopr-lib-components/Tooltip/tooltip-fixed-width';

type Level = '' | 'warn' | 'low';
type Group = 'node' | 'safe';
export type WalletItem = {
  key: string;
  label: string;
  long: string;
  value?: string | null;
  unit: string;
  level?: Level;
  // every RPC failed, the value is unknown
  broken?: boolean;
  // colors the figure, as for the net
  tone?: 'green' | 'red';
};

/** The node's balances and status, shared by the header, its popover and the mobile menu. */
export const useWallet = () => {
  const balances = useAppSelector((store) => store.node.balances.data);
  const info = useAppSelector((store) => store.node.info.data);
  const safeFunds = useAppSelector(selectSafeFunds);
  const safeNodes = useAppSelector((store) => store.blokli.safeNodes.data);
  const redeemed = sumSafeNodes(safeNodes, 'redeemed');
  const spent = sumSafeNodes(safeNodes, 'spent');
  const exitEarnings = useExitEarnings({ safes: [info?.hoprNodeSafe] });
  const net = redeemed !== null && spent !== null ? redeemed + exitEarnings.ofSafe(info?.hoprNodeSafe) - spent : null;
  const rpcBroken = !!safeNodes?.some((node) => node.rpcBroken);

  let xDaiLevel: Level = '';
  if (balances.native.value && BigInt(balances.native.value) < BigInt('1000000000000000')) xDaiLevel = 'low';
  else if (balances.native.value && BigInt(balances.native.value) < BigInt('50000000000000000')) xDaiLevel = 'warn';

  return {
    status: info?.connectivityStatus,
    node: [
      {
        key: 'node',
        label: 'Node',
        long: 'xDAI · node',
        value: balances.native?.formatted,
        unit: 'xDAI',
        level: xDaiLevel,
      },
    ] as WalletItem[],
    safe: [
      { key: 'safe', label: 'Safe', long: 'wxHOPR · safe', value: safeFunds.safe?.formatted, unit: 'wxHOPR' },
      {
        key: 'channels',
        label: 'Safe channels',
        long: 'In safe channels',
        value: safeFunds.channels?.formatted,
        unit: 'wxHOPR',
      },
      {
        key: 'net',
        label: 'Net',
        long: 'Safe net (earned + exit earnings - spent)',
        value: net === null ? null : formatEther(net),
        unit: 'wxHOPR',
        broken: net === null && rpcBroken,
        tone: net === null ? undefined : net < BigInt(0) ? 'red' : 'green',
      },
      { key: 'total', label: 'Total', long: 'Total staked', value: safeFunds.total?.formatted, unit: 'wxHOPR' },
    ] as WalletItem[],
  };
};

const Bar = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
`;

// the bar once for every entry of HIDE_ORDER, laid out but unseen, to measure what fits
const Measures = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 0;
  height: 0;
  overflow: hidden;
  visibility: hidden;
  pointer-events: none;
  .level {
    display: flex;
    align-items: center;
    gap: 4px;
    width: max-content;
  }
`;

// the safe figures the header drops, in this order, while the bar does not fit; Total always shows
const HIDE_ORDER = ['channels', 'net', 'safe'];
const LEVELS = HIDE_ORDER.map((_key, index) => HIDE_ORDER.slice(0, index)).concat([HIDE_ORDER]);

// the page FAQ behind '?' is hidden for now, true brings the button back
const SHOW_FAQ = false;

const Chip = styled.button`
  display: flex;
  align-items: center;
  height: 40px;
  min-width: 0;
  padding: 0 6px 0 14px;
  border: 1px solid var(--border-strong);
  border-radius: 20px;
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.12s ease, background-color 0.12s ease;
  &:hover {
    border-color: rgba(255, 255, 160, 0.45);
    background: var(--surface-2);
  }
  .dot {
    flex: 0 0 8px;
    width: 8px;
    height: 8px;
    margin-right: 12px;
    border-radius: 50%;
    background: var(--muted);
    &.Green {
      background: var(--green);
      box-shadow: 0 0 0 3px var(--green-soft);
    }
    &.Orange,
    &.Yellow {
      background: var(--orange);
      box-shadow: 0 0 0 3px var(--orange-soft);
    }
    &.Red {
      background: var(--red);
      box-shadow: 0 0 0 3px var(--red-soft);
    }
  }
  .stat {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 0 12px;
    line-height: 1.15;
    border-left: 1px solid var(--border);
    &:first-of-type {
      padding-left: 0;
      border-left: 0;
    }
  }
  .label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .value {
    font-size: 13px;
    font-weight: 650;
  }
  .unit {
    margin-left: 3px;
    font-size: 11px;
    font-weight: 500;
    color: var(--muted);
  }
  .stat.total .value {
    color: var(--primary);
  }
  .tone-green .value {
    color: var(--green);
  }
  .tone-red .value {
    color: var(--red);
  }
  .warn .value {
    color: var(--orange);
  }
  .low .value {
    color: var(--red);
  }
  svg {
    flex: 0 0 18px;
    width: 18px;
    height: 18px;
    color: var(--muted);
  }
  /* the figures that do not fit are left out (see HIDE_ORDER), they are one click away */
  @media (max-width: 760px) {
    padding-left: 12px;
    .dot {
      margin-right: 10px;
    }
  }
  @media (max-width: 600px) {
    &:not(.figures) {
      height: 34px;
      padding: 0 4px 0 10px;
      .label {
        display: none;
      }
      .stat {
        padding: 0 8px 0 0;
        border-left: 0;
      }
      .stat.node:not(.warn):not(.low) {
        display: none;
      }
      .dot {
        margin-right: 8px;
      }
    }
  }
  // figures on a page, not a button; they keep their labels, there is room for them
  &.figures {
    height: 34px;
    padding: 0 14px;
    cursor: default;
  }
`;

const Breakdown = styled.div`
  width: 290px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 12px 14px 8px;
  font-variant-numeric: tabular-nums;
  h4 {
    margin: 0 0 8px;
    &:not(:first-of-type) {
      margin-top: 16px;
    }
    font-size: 11.5px;
    font-weight: 650;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    min-height: 34px;
    border-top: 1px solid var(--border);
    color: var(--text-2);
    white-space: nowrap;
    & > span {
      min-width: 0;
      text-align: right;
    }
    b {
      color: var(--text);
      font-weight: 600;
      &.broken {
        color: var(--red);
      }
    }
    .unit {
      color: var(--muted);
      margin-left: 3px;
    }
    .full {
      display: block;
      font-size: 11px;
      color: var(--muted);
      text-align: right;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    &.total b {
      color: var(--primary);
    }
    &.tone-green b {
      color: var(--green);
    }
    &.tone-red b {
      color: var(--red);
    }
  }
`;

const HelpButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 32px;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  &:hover {
    background: var(--surface-hover);
    color: var(--text);
  }
  svg {
    width: 20px;
    height: 20px;
  }
  @media (max-width: 600px) {
    display: none;
  }
`;

const BreakdownRows = ({ items }: { items: WalletItem[] }) => (
  <>
    {items.map((item) => (
      <div
        className={`row ${item.key} ${item.tone ? `tone-${item.tone}` : ''}`}
        key={item.key}
      >
        {item.long}
        {item.broken ? (
          <span>
            <b className="broken">
              <RpcError />
            </b>
          </span>
        ) : (
          <span>
            <b>{item.value ? shrinkNumber(item.value) : '-'}</b>
            <span className="unit">{item.unit}</span>
            {item.value && item.value !== shrinkNumber(item.value) && <span className="full">{item.value}</span>}
          </span>
        )}
      </div>
    ))}
  </>
);

/** Status and every balance with full precision, used in the popovers (one group) and the mobile menu (both). */
export const WalletBreakdown = ({ style, group }: { style?: React.CSSProperties; group?: Group }) => {
  const wallet = useWallet();
  return (
    <Breakdown style={style}>
      {group !== 'safe' && (
        <>
          <h4>Node</h4>
          <div className="row">
            Connectivity <StatusPill status={wallet.status} />
          </div>
          <BreakdownRows items={wallet.node} />
        </>
      )}
      {group !== 'node' && (
        <>
          <h4>Safe</h4>
          <BreakdownRows items={wallet.safe} />
        </>
      )}
    </Breakdown>
  );
};

/** Balances laid out like the header breakdown, in a tooltip over a figure elsewhere. */
export const BreakdownTooltip = ({
  title,
  items,
  children,
}: {
  title: string;
  items: WalletItem[];
  children: ReactElement;
}) => (
  <Tooltip
    title={
      <Breakdown>
        <h4>{title}</h4>
        <BreakdownRows items={items} />
      </Breakdown>
    }
    slotProps={{
      tooltip: {
        sx: {
          p: 0,
          maxWidth: 'none',
          font: 'inherit',
          bgcolor: 'background.paper',
          border: '1px solid var(--border-strong)',
          borderRadius: '10px',
        },
      },
    }}
  >
    {children}
  </Tooltip>
);

const ChipStats = ({ items }: { items: WalletItem[] }) => (
  <>
    {items.map((item) => (
      <span
        key={item.key}
        className={`stat ${item.key} ${item.broken ? 'low' : item.level ?? ''} ${item.tone ? `tone-${item.tone}` : ''}`}
      >
        <span className="label">{item.label}</span>
        {item.broken ? (
          <span className="value">
            <RpcError />
          </span>
        ) : (
          <span>
            <span className="value">{item.value ? shrinkNumber(item.value) : '-'}</span>
            <span className="unit">{item.unit}</span>
          </span>
        )}
      </span>
    ))}
  </>
);

/** Figures in a chip like the header's, with their full values in a tooltip; e.g. totals over a table. */
export const FiguresChip = ({ title, items }: { title: string; items: WalletItem[] }) => (
  <BreakdownTooltip
    title={title}
    items={items}
  >
    <Chip
      as="div"
      className="figures"
    >
      <ChipStats items={items} />
    </Chip>
  </BreakdownTooltip>
);

/**
 * Node status and the main balances in the header; a click opens the full
 * breakdown. The page FAQ opens from '?'.
 */
export default function InfoBar() {
  const nodeConnected = useAppSelector((store) => store.auth.status.connected);
  const wallet = useWallet();
  const currentRoute = useLocation().pathname;
  const [anchor, set_anchor] = useState<HTMLElement | null>(null);
  // kept after closing so the popover doesn't switch content while fading out
  const [group, set_group] = useState<Group>('node');
  const openBreakdown = (el: HTMLElement, group: Group) => {
    set_anchor(el);
    set_group(group);
  };
  const [faqAnchor, set_faqAnchor] = useState<HTMLElement | null>(null);
  const faq = SHOW_FAQ ? nodeInfoData[currentRoute] : undefined;

  // the most figures that fit the room the header leaves, from the widths of the unseen copies
  const barRef = useRef<HTMLDivElement>(null);
  const measuresRef = useRef<HTMLDivElement>(null);
  const [level, set_level] = useState(0);
  useLayoutEffect(() => {
    const room = barRef.current?.parentElement;
    const levels = Array.from(measuresRef.current?.children ?? []) as HTMLElement[];
    if (!room || levels.length === 0) return;
    const measure = () => {
      const style = getComputedStyle(room);
      const width = room.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const fits = levels.findIndex((element) => element.offsetWidth <= width);
      set_level(fits === -1 ? levels.length - 1 : fits);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(room);
    levels.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [nodeConnected, !!faq]);

  if (!nodeConnected) return null;

  const content = (hidden: string[], measuring?: boolean) => (
    <>
      <Chip
        onClick={(e) => openBreakdown(e.currentTarget, 'node')}
        aria-label="Node"
        tabIndex={measuring ? -1 : undefined}
      >
        <span className={`dot ${wallet.status ?? ''}`} />
        <ChipStats items={wallet.node} />
        <ExpandMoreIcon />
      </Chip>
      <Chip
        onClick={(e) => openBreakdown(e.currentTarget, 'safe')}
        aria-label="Safe"
        tabIndex={measuring ? -1 : undefined}
      >
        <ChipStats items={wallet.safe.filter((item) => !hidden.includes(item.key))} />
        <ExpandMoreIcon />
      </Chip>
      {faq && (
        <HelpButton
          aria-label="Help for this page"
          onClick={(e) => set_faqAnchor(e.currentTarget)}
          tabIndex={measuring ? -1 : undefined}
        >
          <HelpOutlineIcon />
        </HelpButton>
      )}
    </>
  );

  return (
    <Bar
      className="InfoBar"
      ref={barRef}
    >
      {content(LEVELS[level])}
      <Measures
        ref={measuresRef}
        aria-hidden
      >
        {LEVELS.map((hidden) => (
          <div
            className="level"
            key={hidden.join()}
          >
            {content(hidden, true)}
          </div>
        ))}
      </Measures>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => set_anchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { style: { marginTop: 6, border: '1px solid var(--border-strong)' } } }}
        disableScrollLock
      >
        <WalletBreakdown group={group} />
      </Popover>
      {faq && (
        <>
          <Popover
            open={!!faqAnchor}
            anchorEl={faqAnchor}
            onClose={() => set_faqAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            disableScrollLock
          >
            <FAQ
              data={faq}
              label={currentRoute.split('/')[currentRoute.split('/').length - 1]}
              variant="blue"
            />
          </Popover>
        </>
      )}
    </Bar>
  );
}
