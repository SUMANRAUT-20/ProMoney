import './nidhiAvatar.css';
import nidhiImg from '../../assets/nidhi-avatar-3d-full.webp';

export default function NidhiAvatar({ thinking = false, size = 112 }) {
  return (
    <div
      className={`nidhi-avatar ${thinking ? 'is-thinking' : ''}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg className="nidhi-ring" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="nidhiBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#67e8f9" />
          </linearGradient>
        </defs>
        <circle className="nidhi-arc nidhi-arc-a" cx="50" cy="50" r="47" />
        <circle className="nidhi-arc nidhi-arc-b" cx="50" cy="50" r="47" />
      </svg>
      <span className="nidhi-orbit"><span className="nidhi-dot" /></span>
      <img className="nidhi-face" src={nidhiImg} alt="" draggable="false" />
    </div>
  );
}
