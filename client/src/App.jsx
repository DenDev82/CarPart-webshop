import { useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Parts from './pages/Parts.jsx';
import { Categories, About, Faq, Contact } from './pages/InfoPages.jsx';
import Vin from './pages/Vin.jsx';
import { useRoute } from './router.js';

export default function App() {
  const { page, params } = useRoute();
  // the chosen vehicle stays selected while you move between pages
  const [vehicle, setVehicle] = useState({ manufacturerId: '', modelId: '', vehicleId: '' });

  let content;
  if (page === 'dijelovi') content = <Parts params={params} />;
  else if (page === 'kategorije') content = <Categories />;
  else if (page === 'o-nama') content = <About />;
  else if (page === 'faq') content = <Faq />;
  else if (page === 'kontakt') content = <Contact />;
  else if (page === 'vin') content = <Vin />;
  else content = <Home vehicle={vehicle} setVehicle={setVehicle} />;

  return (
    <>
      <Header key={window.location.hash} page={page} q={params.q || ''} />
      <main>{content}</main>
      <Footer />
    </>
  );
}
