import Icon from '../components/Icon.jsx';

export default function NotFound() {
  return (
    <div className="wrap page narrow">
      <div className="empty">
        <Icon name="search" size={34} />
        <h3>Stranica nije pronađena</h3>
        <p>Adresa je možda pogrešno upisana ili stranica više ne postoji.</p>
        <a className="btn btn-blue" href="/">Nazad na početnu</a>
      </div>
    </div>
  );
}
