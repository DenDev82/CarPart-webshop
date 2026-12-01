const WHATSAPP = import.meta.env.VITE_WHATSAPP || ''; 

export default function PartCard({ part }) {
  const codes = [...part.oem, part.partNo];
  const inStock = part.stock > 0;
  const msg = encodeURIComponent(`Zanima me: ${part.name} (${part.oem[0] || part.partNo})`);

  return (
    <article className="card">
      <h3>{part.name} <span className="brand">{part.brand}</span></h3>

      <div className="codes">
        {codes.map(c => <span className="plate" key={c}>{c}</span>)}
      </div>

      {part.cross.length > 0 && <p className="muted">Zamjena: {part.cross.join(', ')}</p>}

      <p className="muted">
        Pašuje: {part.fits.slice(0, 3).map(f => `${f.make} ${f.model} ${f.engine}`).join('; ')}
        {part.fits.length > 3 ? ' …' : ''}
      </p>

      <div className="row">
        <b className="price">{part.price > 0 ? part.price.toFixed(2) + ' KM' : 'Upit za cijenu'}</b>
        <span className={inStock ? 'in' : 'out'}>{inStock ? 'Na stanju' : 'Na narudžbu'}</span>
      </div>

      {WHATSAPP && (
        <a className="ask" href={`https://wa.me/${WHATSAPP}?text=${msg}`}>Pošalji upit</a>
      )}
    </article>
  );
}