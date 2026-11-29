export default function Loader({ title, subtitle }) {
  return (
    <div className="loader-overlay" role="status">
      <div className="loader-card">
        <div className="plate"><span>🥗</span><i className="ring" /></div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
        <div className="dots"><span /><span /><span /></div>
      </div>
    </div>
  );
}
