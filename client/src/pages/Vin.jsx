import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { PageHead } from './InfoPages.jsx';
import { SHOP, waLink, viberLink, telLink } from '../data/shop.js';

// A VIN has 17 characters: digits and letters, but never I, O or Q.
const cleanVin = v => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 17);
const vinOk = v => /^[A-HJ-NPR-Z0-9]{17}$/.test(v);

const WHERE = [
  ['Saobraćajna dozvola', 'Polje „E“ u saobraćajnoj dozvoli (najlakše: slikajte saobraćajnu).'],
  ['Ispod vjetrobrana', 'Donji lijevi ugao vjetrobranskog stakla, vidi se izvana.'],
  ['Stub vrata vozača', 'Naljepnica na stubu kad otvorite vozačeva vrata.'],
];

export default function Vin() {
  const [f, setF] = useState({ vin: '', car: '', year: '', part: '', name: '', phone: '' });
  const [tried, setTried] = useState(false); // show errors only after the first send attempt
  const [copied, setCopied] = useState(false);
  const set = k => e => setF({ ...f, [k]: k === 'vin' ? cleanVin(e.target.value) : e.target.value });

  const vinError = !f.vin
    ? 'Upišite broj šasije.'
    : /[IOQ]/.test(f.vin)
      ? 'Broj šasije ne sadrži slova I, O i Q. Možda je to 1 ili 0?'
      : f.vin.length < 17
        ? `Broj šasije ima 17 znakova (upisano ${f.vin.length}).`
        : '';
  const partError = f.part.trim() ? '' : 'Napišite koji dio trebate.';
  const valid = vinOk(f.vin) && !partError;

  const message = [
    'Pozdrav, tražim dio po broju šasije.',
    `VIN: ${f.vin || '—'}`,
    f.car && `Vozilo: ${f.car}`,
    f.year && `Godište: ${f.year}`,
    `Trebam: ${f.part.trim() || '—'}`,
    f.name && `Ime: ${f.name}`,
    f.phone && `Telefon: ${f.phone}`,
  ]
    .filter(Boolean)
    .join('\n');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      return true;
    } catch {
      return false;
    }
  };

  const sendWhatsApp = () => {
    setTried(true);
    if (valid) window.open(waLink(message), '_blank');
  };

  // Viber can't receive a ready message, so copy it first, then open the chat
  const sendViber = async () => {
    setTried(true);
    if (!valid) return;
    await copy();
    window.location.href = viberLink;
  };

  return (
    <>
      <PageHead
        title="Pretraga po broju šasije (VIN)"
        text="Pošaljite nam broj šasije i javit ćemo vam tačan dio za vaše vozilo, sa cijenom i rokom."
      />

      <div className="wrap page vin-page">
        <form className="inquiry" onSubmit={e => { e.preventDefault(); sendWhatsApp(); }} noValidate>
          <h2>Upit po broju šasije</h2>
          <p className="muted small">Polja označena * su obavezna. Poruka se otvara u WhatsAppu ili Viberu.</p>

          <label>
            Broj šasije (VIN) *
            <input
              className={'vin-input' + (tried && vinError ? ' bad' : vinOk(f.vin) ? ' good' : '')}
              value={f.vin}
              onChange={set('vin')}
              placeholder="npr. WVWZZZ1KZ6W123456"
              autoComplete="off"
              spellCheck="false"
              inputMode="text"
            />
            <span className="vin-meta">
              <span className={vinOk(f.vin) ? 'ok' : ''}>
                {vinOk(f.vin) ? <><Icon name="check" size={14} /> Ispravan format</> : `${f.vin.length} / 17`}
              </span>
              {tried && vinError && <span className="field-error">{vinError}</span>}
              {!tried && /[IOQ]/.test(f.vin) && <span className="field-error">Slova I, O i Q ne postoje u VIN-u.</span>}
            </span>
          </label>

          <div className="two">
            <label>Vozilo<input value={f.car} onChange={set('car')} placeholder="npr. VW Golf 5 1.9 TDI" /></label>
            <label>Godište<input value={f.year} onChange={set('year')} placeholder="npr. 2007" inputMode="numeric" /></label>
          </div>

          <label>
            Koji dio trebate? *
            <textarea rows="3" value={f.part} onChange={set('part')} placeholder="npr. prednji kočioni diskovi i pločice" />
            {tried && partError && <span className="field-error">{partError}</span>}
          </label>

          <div className="two">
            <label>Ime<input value={f.name} onChange={set('name')} placeholder="Vaše ime" /></label>
            <label>Telefon<input value={f.phone} onChange={set('phone')} placeholder="06x xxx xxx" inputMode="tel" /></label>
          </div>

          <div className="preview">
            <div className="preview-head">
              <b>Vaša poruka</b>
              <button type="button" className="link" onClick={copy}>
                <Icon name={copied ? 'check' : 'copy'} size={16} /> {copied ? 'Kopirano' : 'Kopiraj'}
              </button>
            </div>
            <pre>{message}</pre>
          </div>

          {SHOP.whatsapp || SHOP.viber ? (
            <div className="send-row">
              {SHOP.whatsapp && (
                <button type="submit" className="btn btn-wa"><Icon name="chat" /> Pošalji na WhatsApp</button>
              )}
              {SHOP.viber && (
                <button type="button" className="btn btn-viber" onClick={sendViber}><Icon name="chat" /> Pošalji na Viber</button>
              )}
            </div>
          ) : (
            <p className="field-error">
              WhatsApp/Viber broj još nije podešen. Pozovite nas: <a href={telLink}>{SHOP.phone}</a>
            </p>
          )}
          {SHOP.viber && (
            <p className="muted small">Viber: poruka se automatski kopira, samo je zalijepite u chat.</p>
          )}
        </form>

        <aside className="vin-side">
          <div className="vin-card">
            <h3><Icon name="vin" /> Gdje pronaći broj šasije?</h3>
            <ol className="where">
              {WHERE.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
            </ol>
            <div className="vin-sample" aria-label="Primjer broja šasije">
              <span>Primjer</span>
              <code>WVW ZZZ 1K Z 6 W 123456</code>
            </div>
          </div>

          <div className="why">
            <h3>Zašto broj šasije?</h3>
            <ul>
              <li><Icon name="shield" size={20} /> Isti model može imati različite dijelove. VIN tačno pokazuje šta ima vaše vozilo.</li>
              <li><Icon name="check" size={20} /> Nema pogrešnih narudžbi i vraćanja dijelova.</li>
              <li><Icon name="clock" size={20} /> Odgovaramo u radno vrijeme, što je prije moguće.</li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
