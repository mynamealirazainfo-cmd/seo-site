import { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Analytics } from '@vercel/analytics/react';
import Seo from './components/Seo';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from './context/ThemeContext';
import { BookingProvider } from './context/BookingContext';
import { SiteContentProvider } from './context/SiteContentContext';
import BookingModal from './components/BookingModal';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Services from './components/Services';
import Pricing from './components/Pricing';
import Testimonials from './components/Testimonials';
import Blog from './components/Blog';
import Contact from './components/Contact';
import Faq from './components/Faq';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import StickyCtaBanner from './components/StickyCtaBanner';
import ScheduleCall from './components/ScheduleCall';
import CookieBanner from './components/CookieBanner';
import FeaturedArticle from './components/FeaturedArticle';
import ExitIntent from './components/ExitIntent';
import ClientLogos from './components/ClientLogos';

import CaseStudies from './components/CaseStudies';
import SeoAuditTool from './components/SeoAuditTool';
import Newsletter from './components/Newsletter';
import Process from './components/Process';
import Tools from './components/Tools';

const BlogPage = lazy(() => import('./pages/BlogPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'));
const PortfolioProjectPage = lazy(() => import('./pages/PortfolioProjectPage'));
const ServicePage = lazy(() => import('./pages/ServicePage'));

const queryClient = new QueryClient();

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function HomePage() {
  useEffect(() => {
    AOS.init({ duration: 700, easing: 'ease-out', once: true });
  }, []);

  return (
    <>
      <Seo
        title="Ali Raza | SEO Expert & Content Writer"
        description="Professional SEO expert and content writer helping brands rank higher and grow organic traffic. Available for freelance projects."
      />
      <main className="pt-[104px]">
        <Hero />
        <ClientLogos />
        <About />
        <Services />

        <CaseStudies />
        <Process />
        <Tools />
        <Pricing />
        <Testimonials />
        <Blog />
        <SeoAuditTool />
        <Newsletter />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <FeaturedArticle />
      <ExitIntent />
    </>
  );
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ThemeProvider>
            <SiteContentProvider>
              <BookingProvider>
                <BrowserRouter basename={import.meta.env.BASE_URL}>
                  <ScrollToTop />
                  <Navbar />
                  <BookingModal />
                  <Suspense fallback={<div className="flex h-screen items-center justify-center pt-[104px]"><div className="w-8 h-8 font-serif font-bold text-[#6366F1] animate-pulse text-2xl">A.</div></div>}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/blog" element={
                        <>
                          <Seo title="Blog | Ali Raza — SEO & Content Writer" description="Latest actionable SEO strategies and content writing frameworks." />
                          <div className="pt-[104px]"><BlogPage /></div>
                        </>
                      } />
                      <Route path="/about" element={
                        <>
                          <Seo title="About | Ali Raza — SEO & Content Writer" description="Learn more about Ali Raza's journey in SEO and organic growth strategy." />
                          <div className="pt-[104px]"><AboutPage /></div>
                        </>
                      } />
                      <Route path="/blog/:slug" element={
                        <div className="pt-[104px]"><BlogPostPage /></div>
                      } />
                      <Route path="/services/:slug" element={
                        <div className="pt-[104px]"><ServicePage /></div>
                      } />
                      <Route path="/portfolio" element={
                        <div className="pt-[104px]"><PortfolioPage /></div>
                      } />
                      <Route path="/portfolio/:slug" element={
                        <div className="pt-[104px]"><PortfolioProjectPage /></div>
                      } />
                      <Route path="/admin" element={<AdminPage />} />
                    </Routes>
                  </Suspense>
                  <BackToTop />
                  <StickyCtaBanner />
                  <ScheduleCall />
                  <CookieBanner />
                  <Toaster />
                </BrowserRouter>
              </BookingProvider>
            </SiteContentProvider>
          </ThemeProvider>
        </TooltipProvider>
      </QueryClientProvider>
      <Analytics />
    </HelmetProvider>
  );
}

export default App;
