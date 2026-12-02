import Icon from './Icon.jsx';

// Shows a real photo when `img` is set, otherwise a branded placeholder with an icon.
export default function Placeholder({ img, icon = 'wrench', label = '', className = '' }) {
  if (img) return <img className={'ph ' + className} src={img} alt={label} loading="lazy" />;
  return (
    <div className={'ph ' + className} role="img" aria-label={label}>
      <Icon name={icon} size={44} />
    </div>
  );
}
