import { create } from 'qrcode';

const APP_URL = 'https://promoney-zeta.vercel.app';
const QUIET_ZONE = 4;
const { modules } = create(APP_URL);
const viewSize = modules.size + QUIET_ZONE * 2;
const path = Array.from(modules.data, (dark, index) => (
  dark ? `M${index % modules.size + QUIET_ZONE} ${Math.floor(index / modules.size) + QUIET_ZONE}h1v1h-1z` : ''
)).join('');

export default function LandingQr({ t }) {
  return (
    <div className="landing-qr">
      <h3>{t('land.qrTitle')}</h3>
      <svg viewBox={`0 0 ${viewSize} ${viewSize}`} shapeRendering="crispEdges" role="img" aria-label={t('land.qrCaption')}>
        <path fill="#fff" d={`M0 0h${viewSize}v${viewSize}H0z`} />
        <path fill="#000" d={path} />
      </svg>
      <p aria-hidden="true">{t('land.qrCaption')}</p>
    </div>
  );
}
