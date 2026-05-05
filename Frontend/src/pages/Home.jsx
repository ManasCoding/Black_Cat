import React from 'react';
import Hero from '../components/Hero';
import ProductGrid from '../components/ProductGrid';
import SpecialOffer from '../components/SpecialOffer';
import FeaturedProducts from '../components/FeaturedProducts';
import ActionBanner from '../components/ActionBanner';
import Testimonials from '../components/Testimonials';
import VacationBanner from '../components/VacationBanner';
import Articles from '../components/Articles';
import FeaturesBar from '../components/FeaturesBar';

function Home() {
  return (
    <>
      <Hero />
      <ProductGrid />
      <div style={{ backgroundColor: '#f8f9fa' }}>
        <SpecialOffer />
        <FeaturedProducts />
        <ActionBanner />
      </div>
      <Testimonials />
      <VacationBanner />
      <Articles />
      <FeaturesBar />
    </>
  );
}

export default Home;
