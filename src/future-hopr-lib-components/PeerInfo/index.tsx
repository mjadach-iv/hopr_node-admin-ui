import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { Link } from 'react-router-dom';
import styled from '@emotion/styled';

// HOPR Components
import SmallActionButton from '../../future-hopr-lib-components/Button/SmallActionButton';
import { generateBase64Jazz } from '../../utils/functions';
import { shortenAddress } from '../../utils/amount';
import { clipboardAvailable } from '../../utils/clipboard';
import { VPN_PINK } from '../../utils/colors';
import { useVpnExits } from '../../hooks/useVpnExits';
import Tooltip from '../Tooltip/tooltip-fixed-width';

//Mui
import CopyIcon from '@mui/icons-material/ContentCopy';
import LaunchIcon from '@mui/icons-material/Launch';

interface Props {
  peerAddress?: string;
  // 0x12345...abcde with the full address in a tooltip
  shortAddress?: boolean;
  // a click on the alias and address, e.g. to open the node's earnings chart
  onClick?: () => void;
}

const Container = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
  .node-icon {
    position: relative;
    flex: 0 0 20px;
    height: 20px;
  }
  .node-jazz-icon {
    display: block;
    height: 20px;
    width: 20px;
  }
  /* a Gnosis VPN exit, at the left edge of its icon, a black border keeps it apart from the colours */
  .exit-badge {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    font-family: Georgia, 'Times New Roman', Times, serif;
    font-size: 16px;
    font-weight: 700;
    line-height: 1;
    color: ${VPN_PINK};
    /* drawn under the fill, so the E keeps its full weight and the border shows 2px outside it */
    -webkit-text-stroke: 4px #000;
    paint-order: stroke fill;
    text-shadow: 0 0 3px #000;
    cursor: default;
  }
  .label {
    display: flex;
    align-items: baseline;
    gap: 6px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    &.opens {
      cursor: pointer;
      &:hover > span {
        text-decoration: underline;
      }
    }
  }
  .alias {
    font-weight: 600;
    color: var(--text);
  }
  .address {
    font-family: var(--font-mono);
    font-size: 12.5px;
    color: var(--text-2);
  }
  .alias + .address {
    color: var(--muted);
  }
  .PeerInfo-links {
    display: inline-flex;
    flex: 0 0 auto;
    margin-left: 4px;
    svg {
      width: 15px;
      height: 15px;
      color: var(--muted);
    }
  }
`;

const PeersInfo: React.FC<Props> = (props) => {
  const { peerAddress, shortAddress, onClick, ...rest } = props;
  const aliases = useAppSelector((store) => store.app.aliases);

  const icon = peerAddress && generateBase64Jazz(peerAddress);
  const exits = useVpnExits();
  const exit = !!peerAddress && exits.has(peerAddress.toLowerCase());

  return (
    <Container>
      <span className="node-icon">
        <img
          className={`node-jazz-icon node-jazz-icon-present`}
          src={icon || ''}
          data-src={peerAddress}
        />
        {exit && (
          <Tooltip
            title="Gnosis VPN exit"
            notWide
          >
            <span className="exit-badge">E</span>
          </Tooltip>
        )}
      </span>
      <Tooltip title={peerAddress}>
        <span
          className={onClick ? 'label opens' : 'label'}
          onClick={onClick}
        >
          {peerAddress && aliases?.[peerAddress] && <span className="alias">{aliases[peerAddress]}</span>}
          <span className="address">{peerAddress && (shortAddress ? shortenAddress(peerAddress) : peerAddress)}</span>
        </span>
      </Tooltip>
      <span className="PeerInfo-links">
        {clipboardAvailable && (
          <SmallActionButton
            onClick={() => navigator.clipboard.writeText(peerAddress as string)}
            tooltip={'Copy address'}
          >
            <CopyIcon />
          </SmallActionButton>
        )}
        <SmallActionButton tooltip={'Open in gnosisscan.io'}>
          <Link
            to={`https://gnosisscan.io/address/${peerAddress}`}
            target="_blank"
          >
            <LaunchIcon />
          </Link>
        </SmallActionButton>
      </span>
    </Container>
  );
};

export default PeersInfo;
