import Navbar from '../components/landing/Navbar'
import Hero from '../components/landing/Hero'
import SocialProof from '../components/landing/SocialProof'
import Features from '../components/landing/Features'
import BeforeAfter from '../components/landing/BeforeAfter'
import HowItWorks from '../components/landing/HowItWorks'
import Trust from '../components/landing/Trust'
import Testimonials from '../components/landing/Testimonials'
import Pricing from '../components/landing/Pricing'
import FAQ from '../components/landing/FAQ'
import CTA from '../components/landing/CTA'
import Footer from '../components/landing/Footer'

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <SocialProof />
      <Features />
      <BeforeAfter />
      <HowItWorks />
      <Trust />
      <Testimonials />
      <Pricing />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  )
}
