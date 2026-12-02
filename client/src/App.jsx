import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Parts from './pages/Parts.jsx';
import { Categories, About, Faq, Contact } from './pages/InfoPages.jsx';
import Vin from './pages/Vin.jsx';
import Tires from './pages/Tires.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Account from './pages/Account.jsx';
import Admin from './pages/Admin.jsx';
import NotFound from './pages/NotFound.jsx';
import { useRoute } from './router.js';
import { CATEGORIES } from './data/categories.js';
import { SHOP } from './data/shop.js';
import { load, save } from './storage.js';

// the title shown in the browser tab and in Google results
const TITLES = {
  '': 'Autodijelovi za evropska i azijska vozila',
  kategorije: 'Kategorije dijelova',
  dijelovi: 'Svi dijelovi',
  'o-nama': 'O nama',
  faq: 'Česta pitanja',
  kontakt: 'Kontakt',
  vin: 'Pretraga po broju šasije (VIN)',
  gume: 'Gume',
  korpa: 'Korpa',
  narudzba: 'Narudžba',
  racun: 'Moj račun',
  admin: 'Admin',
};

const NO_VEHICLE = { manufacturerId: '', modelId: '', vehicleId: '', label: '' };

// the car chosen on the last visit (only plain short text is accepted from storage)
const savedVehicle = () => {
  const v = load('vozilo', {});
  const clean = {};
  for (const k of Object.keys(NO_VEHICLE)) clean[k] = typeof v[k] === 'string' ? v[k].slice(0, 120) : '';
  return clean;
};

export default function App() {
  const { page, params } = useRoute();
  // the chosen vehicle stays selected while you move between pages, and after a reload
  const [vehicle, setVehicle] = useState(savedVehicle);
  useEffect(() => {
    save('vozilo', vehicle.manufacturerId ? vehicle : null);
  }, [vehicle]);

  useEffect(() => {
    let title = TITLES[page] ?? 'Stranica nije pronađena';
    if (page === 'dijelovi' && params.q) title = `${params.q}: rezultati pretrage`;
    else if (page === 'dijelovi' && params.kat) title = CATEGORIES.find(c => c.key === params.kat)?.name || title;
    document.title = `${title} | ${SHOP.name}`;
  }, [page, params.q, params.kat]);

  let content;
  if (page === 'dijelovi') content = <Parts params={params} />;
  else if (page === 'kategorije') content = <Categories />;
  else if (page === 'o-nama') content = <About />;
  else if (page === 'faq') content = <Faq />;
  else if (page === 'kontakt') content = <Contact />;
  else if (page === 'vin') content = <Vin />;
  else if (page === 'gume') content = <Tires params={params} />;
  else if (page === 'korpa') content = <Cart />;
  else if (page === 'narudzba') content = <Checkout />;
  else if (page === 'racun') content = <Account params={params} />;
  else if (page === 'admin') content = <Admin params={params} />;
  else if (page === '') content = <Home vehicle={vehicle} setVehicle={setVehicle} clearVehicle={() => setVehicle(NO_VEHICLE)} />;
  else content = <NotFound />;

  return (
    <>
      <Header key={page + JSON.stringify(params)} page={page} q={params.q || ''} />
      <main>{content}</main>
      <Footer />
    </>
  );
}
