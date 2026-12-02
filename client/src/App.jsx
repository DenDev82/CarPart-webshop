import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Parts from './pages/Parts.jsx';
import { Categories, About, Faq, Contact } from './pages/InfoPages.jsx';
import Vin from './pages/Vin.jsx';
import NotFound from './pages/NotFound.jsx';
import { useRoute } from './router.js';
import { CATEGORIES } from './data/categories.js';
import { SHOP } from './data/shop.js';

// the title shown in the browser tab and in Google results
const TITLES = {
  '': 'Autodijelovi za evropska i azijska vozila',
  kategorije: 'Kategorije dijelova',
  dijelovi: 'Svi dijelovi',
  'o-nama': 'O nama',
  faq: 'Česta pitanja',
  kontakt: 'Kontakt',
  vin: 'Pretraga po broju šasije (VIN)',
};

export default function App() {
  const { page, params } = useRoute();
  // the chosen vehicle stays selected while you move between pages
  const [vehicle, setVehicle] = useState({ manufacturerId: '', modelId: '', vehicleId: '' });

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
  else if (page === '') content = <Home vehicle={vehicle} setVehicle={setVehicle} />;
  else content = <NotFound />;

  return (
    <>
      <Header key={page + JSON.stringify(params)} page={page} q={params.q || ''} />
      <main>{content}</main>
      <Footer />
    </>
  );
}
