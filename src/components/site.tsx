"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useState, useRef, ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Menu, X, Factory, Building2, Zap, Wrench, ShieldCheck, CheckCircle2, Cog, Leaf, Mail, Phone, MessageCircle, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import { images, projects, products } from '@/lib/site-data';
import { Logo } from '@/components/Logo';
import { PipeLoadingGraphic } from '@/components/ui/LoadingSpinner';
export { Logo };
const links = [{ to: '/', name: 'Home' }, { to: '/about', name: 'About' }, { to: '/projects', name: 'Projects' }, { to: '/products', name: 'Products' }, { to: '/certifications', name: 'Certifications' }, { to: '/contact', name: 'Contact Us' }] as const;

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode, delay?: number, className?: string }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) { setIsVisible(true); observer.unobserve(entry.target); }
    }, { threshold: 0.08, rootMargin: '40px' });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(28px) scale(0.99)',
        transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: `${delay}ms`
      }}
    >
      {children}
    </div>
  );
}
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    fn();
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const handleNavClick = () => {
    setOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container header-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(l => (
            <Link
              key={l.to}
              href={l.to}
              scroll={true}
              onClick={handleNavClick}
              className={pathname === l.to ? 'active' : ''}
            >
              {l.name}
            </Link>
          ))}
        </nav>
        <Button variant="brand" asChild className="header-cta">
          <Link href="/contact" onClick={handleNavClick}>
            Get In Touch <ArrowUpRight />
          </Link>
        </Button>
        <Button
          variant="heroOutline"
          size="icon"
          className="mobile-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {links.map(l => (
            <Link
              key={l.to}
              href={l.to}
              onClick={handleNavClick}
              className={pathname === l.to ? 'active' : ''}
            >
              {l.name}
            </Link>
          ))}
          <Button variant="brand" asChild className="mt-2 w-full justify-center">
            <Link href="/contact" onClick={handleNavClick}>
              Get In Touch <ArrowUpRight />
            </Link>
          </Button>
        </nav>
      )}
    </header>
  );
}
const HERO_SLIDES = [
  {
    url: images.factory,
    alt: 'Precision industrial pipe manufacturing and storage facility',
  },
  {
    url: images.heroClamps,
    alt: 'Galvanized steel beam clamps, slotted strut channels and U-bolt pipe supports',
  },
  {
    url: images.heroPiping,
    alt: 'Overhead industrial piping corridor mounted on strut trapeze frames and pipe clamps',
  },
  {
    url: images.heroInfrastructure,
    alt: 'Industrial infrastructure steelwork with pipe roller supports, strut channels and clamps',
  },
];

export function Hero({
  title,
  description,
  label = 'ENGINEERED FOR EXCELLENCE',
  image = images.factory,
  home = false,
  children,
}: {
  title: React.ReactNode;
  description: string;
  label?: string;
  image?: string;
  home?: boolean;
  children?: React.ReactNode;
}) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!home) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % HERO_SLIDES.length);
    }, 3500); // 3.5 seconds transition
    return () => clearInterval(interval);
  }, [home]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const section = heroRef.current;
      const layer = parallaxRef.current;
      if (!section || !layer) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const maxShift = rect.height * 0.24;
      const offset = Math.max(-maxShift, Math.min(maxShift, -rect.top * 0.42));
      layer.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section ref={heroRef} className={`hero ${home ? '' : 'page-hero'}`}>
      <div ref={parallaxRef} className="hero-parallax" aria-hidden="true">
        {home ? (
          <div className="hero-slides-wrapper">
            {HERO_SLIDES.map((slide, idx) => (
              <img
                key={`hero-slide-${idx}`}
                src={slide.url}
                alt={slide.alt}
                className={`hero-slide ${currentSlide === idx ? 'active' : ''}`}
                loading="eager"
                width="1920"
                height="1024"
              />
            ))}
          </div>
        ) : (
          <img
            src={image}
            alt="Industrial engineering and manufacturing environment"
            className="hero-img"
            width="1920"
            height="1024"
          />
        )}
      </div>
      {home && (
        <div className="hero-indicators" role="tablist" aria-label="Slide indicators">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={`hero-dot-${idx}`}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              className={`hero-indicator-dot ${currentSlide === idx ? 'active' : ''}`}
              aria-label={`Jump to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
      <div className="container hero-content">
        <div className="eyebrow animate-fade-up"><span className="badge-dot" />{label}</div>
        <h1 className="animate-fade-up delay-100">{title}</h1>
        <p className="hero-description animate-fade-up delay-200">{description}</p>
        {home && (
          <div className="flex flex-wrap gap-3 animate-fade-up delay-300">
            <Button variant="brand" size="lg" asChild className="btn-sheen hover-lift">
              <Link href="/products">Explore Products <ArrowUpRight /></Link>
            </Button>
            <Button variant="heroOutline" size="lg" asChild className="hover-lift">
              <Link href="/projects">View Projects <ArrowUpRight /></Link>
            </Button>
          </div>
        )}
        {children}
      </div>
      {home && (
        <div className="hero-bottom animate-fade-up delay-400">
          <div className="container flex justify-between gap-5">
            <div className="hero-detail">
              <span><ShieldCheck size={15} /> Precision engineered</span>
              <span><CheckCircle2 size={15} /> Built for reliability</span>
            </div>
            <a href="#intro" className="flex items-center gap-3 transition-transform hover:translate-y-1">Discover UNIclamp <span>↓</span></a>
          </div>
        </div>
      )}
    </section>
  );
}
export function SectionFlowBackdrop({
  variant = 'sage',
}: {
  variant?: 'sage' | 'gold' | 'emerald';
}) {
  return (
    <div
      className={`section-flow-backdrop section-flow-${variant}`}
      aria-hidden="true"
    >
      <div className="flow-orb flow-orb-1" />
      <div className="flow-orb flow-orb-2" />
      <div className="flow-track flow-track-top">
        <span className="flow-beam flow-beam-gold" />
      </div>
    </div>
  );
}

export function Heading({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) { return <Reveal><div className="section-heading"><div><div className="eyebrow text-primary">{label}</div><h2 className="section-title">{title}</h2></div>{children}</div></Reveal>; }
export function ProductCards({ items = products, limit }: { items?: any[], limit?: number }) {
  const displayItems = limit ? items.slice(0, limit) : items;
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!api) return;
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  return (
    <div className="product-carousel-wrapper relative">
      <Carousel
        setApi={setApi}
        opts={{
          align: "start",
          loop: displayItems.length > 3,
        }}
        className="w-full"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-secondary inline-block animate-pulse" />
              SLIDE TO EXPLORE CATALOG ({displayItems.length} ITEMS)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              type="button"
              className="h-9 w-9 rounded-full border-primary/20 hover:bg-primary hover:text-white transition-all shadow-sm"
              onClick={() => api?.scrollPrev()}
              aria-label="Previous products"
            >
              <ChevronLeft size={18} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              type="button"
              className="h-9 w-9 rounded-full border-primary/20 hover:bg-primary hover:text-white transition-all shadow-sm"
              onClick={() => api?.scrollNext()}
              aria-label="Next products"
            >
              <ChevronRight size={18} />
            </Button>
          </div>
        </div>

        <CarouselContent className="-ml-6 py-2">
          {displayItems.map((p: any, i: number) => {
            const catName = p.category?.name || (typeof p.category === 'string' ? p.category : 'Pipe Supports');
            const imgSrc = p.image || (p.images && p.images[0]) || images.products;
            const description = p.shortDescription || p.description || 'Precision-engineered support system designed for high load capacity and lasting stability.';

            return (
              <CarouselItem key={p.slug || i} className="pl-6 basis-full md:basis-1/2 lg:basis-1/3">
                  <Link href={`/products/${p.slug}`} scroll={true} className="product-card group h-full">
                    <div className="product-card-media">
                      <span className="product-card-num">0{i + 1}</span>
                      <span className="product-card-status">Standard Spec</span>
                      <div className="product-card-img-wrap">
                        <img
                          src={imgSrc}
                          alt={p.name}
                          loading="lazy"
                          width="600"
                          height="450"
                          className="product-card-img"
                        />
                      </div>
                    </div>
                    <div className="product-card-body">
                      <span className="product-card-category" title={catName}>
                        {catName}
                      </span>
                      <h3 className="product-card-title">{p.name}</h3>
                      <p className="product-card-desc">{description}</p>
                      <div className="product-card-footer">
                        <span className="product-card-action-text">Explore Specifications</span>
                        <span className="product-card-action-btn">
                          <ArrowUpRight size={17} />
                        </span>
                      </div>
                    </div>
                  </Link>
              </CarouselItem>
            );
          })}
        </CarouselContent>

        {count > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            {Array.from({ length: count }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => api?.scrollTo(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`transition-all duration-300 rounded-full h-2 ${current === idx
                  ? 'w-8 bg-primary shadow-sm'
                  : 'w-2 bg-primary/20 hover:bg-primary/40'
                  }`}
              />
            ))}
          </div>
        )}
      </Carousel>
    </div>
  );
}
export function ProjectCards({ items = projects.slice(0, 3) }: { items?: typeof projects }) { return <div className="product-grid">{items.map((p, i) => <Reveal delay={i * 100} key={p.slug} className="contents"><Link href={`/projects/${p.slug}`} className="project-card"><img src={p.image || images.factory} alt={p.name} loading="lazy" width="1000" height="800" /><div className="project-info"><span className="card-kicker">{p.category}</span><h3>{p.name}</h3><p>{p.location}</p><ArrowUpRight className="project-arrow" size={23} /></div></Link></Reveal>)}</div>; }
export function Features() { return <div className="features">{[{ Icon: Cog, title: 'Engineering Expertise', copy: 'Thoughtful design. Practical solutions. Precision at every stage.' }, { Icon: ShieldCheck, title: 'Quality Without Compromise', copy: 'A detail-driven approach to materials, processes and performance.' }, { Icon: Wrench, title: 'Solutions That Fit', copy: 'Flexible systems developed for real-world project requirements.' }, { Icon: Leaf, title: 'Built for the Long Run', copy: 'Reliable products and considered engineering for lasting value.' }].map((f, i) => <Reveal delay={i * 100} key={f.title}><div className="feature"><f.Icon size={30} strokeWidth={1.5} /><h3>{f.title}</h3><p className="copy">{f.copy}</p></div></Reveal>)}</div>; }
export function IndustryStrip() { return <div className="industry-strip"><div className="container industry-inner"><span>Supporting progress<br />across industries</span>{[{ Icon: Factory, name: 'Manufacturing' }, { Icon: Building2, name: 'Construction' }, { Icon: Wrench, name: 'Infrastructure' }, { Icon: Zap, name: 'Energy & Utilities' }].map(x => <div key={x.name} className="industry-item"><x.Icon strokeWidth={1.5} />{x.name}</div>)}</div></div>; }
export function CTA() { return <section className="cta-band"><div className="container cta-inner"><div><div className="eyebrow mb-4"><span className="badge-dot" />YOUR NEXT PROJECT STARTS HERE</div><h2>Let’s build something <span className="text-stronger-animated">exceptional.</span></h2><p>The right products. The right expertise. <strong className="text-secondary font-semibold">A stronger partnership.</strong></p></div><Button variant="brand" size="lg" asChild className="btn-sheen hover-lift"><Link href="/contact">Contact Our Team <ArrowUpRight /></Link></Button></div></section>; }
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo />
            <p className="text-[12px] opacity-75 leading-relaxed max-w-xs mt-3">
              Precision-engineered pipe supports and fixing systems.
            </p>
          </div>

          <div>
            <h3>Explore</h3>
            {links.slice(1).map(l => (
              <Link key={l.to} href={l.to}>{l.name}</Link>
            ))}
          </div>

          <div>
            <h3>Our Solutions</h3>
            {products.slice(0, 4).map(p => (
              <Link key={p.slug} href={`/products/${p.slug}`}>{p.name}</Link>
            ))}
            <Link href="/products" className="font-semibold text-secondary mt-1 inline-flex items-center gap-1">
              View All Products <ArrowRight size={12} />
            </Link>
          </div>

          <div>
            <h3>Contact &amp; Office</h3>
            <p className="text-[11px] font-bold text-white/95 uppercase tracking-wide mb-1.5">
              PIPE SUPPORTS AND FIXING SYSTEMS PVT LTD
            </p>
            <div className="space-y-1.5 text-[12px] text-white/80">
              <div className="flex items-start gap-2">
                <MapPin size={14} className="text-secondary shrink-0 mt-1" />
                <span className="leading-snug">
                  F-C/705 Bhagirath Residency, Ganesh Nagar, Badlapur E.D., Ambarnath, Thane – 421503, Maharashtra, India
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={13} className="text-secondary shrink-0" />
                <a href="tel:+919579294968" className="!m-0 !inline hover:text-secondary transition-colors">
                  +91 9579294968
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={13} className="text-secondary shrink-0" />
                <a href="mailto:pipesupportsystems@gmail.com" className="!m-0 !inline hover:text-secondary transition-colors">
                  pipesupportsystems@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 UNIclamp · PIPE SUPPORTS &amp; FIXING SYSTEMS PVT LTD. All rights reserved.</span>
          <span>Pipe Clamp Manufacturing</span>
        </div>
      </div>
    </footer>
  );
}
function PipeSplashOverlay() {
  const [loaderState, setLoaderState] = useState<'visible' | 'fading' | 'hidden'>('visible');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.sessionStorage.getItem('uniclamp_loaded') === '1'
    ) {
      setLoaderState('hidden');
      return;
    }

    window.sessionStorage.setItem('uniclamp_loaded', '1');
    const fadeTimer = window.setTimeout(() => setLoaderState('fading'), 3000);
    const hideTimer = window.setTimeout(() => setLoaderState('hidden'), 3420);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (loaderState === 'hidden') return null;

  return (
    <div
      suppressHydrationWarning
      onClick={() => setLoaderState('hidden')}
      aria-hidden="true"
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-gradient-to-br from-[#0c2718] via-[#143e26] to-[#0f301d] transition-opacity duration-400 ${loaderState === 'fading'
          ? 'opacity-0 pointer-events-none'
          : 'opacity-100'
        }`}
    >
      <PipeLoadingGraphic />
      <div className="mt-2 text-center space-y-2">
        <div className="font-heading text-lg font-extrabold tracking-widest text-white">
          UNI<span className="text-[#f6c042]">clamp</span>
        </div>
        <div className="w-48 h-1 rounded-full bg-white/15 overflow-hidden mx-auto">
          <div className="h-full bg-gradient-to-r from-[#f6c042] via-[#fff2c2] to-[#f6c042] pipe-progress-bar" />
        </div>
        <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/75">
          Aligning Pipe Supports...
        </p>
      </div>
    </div>
  );
}

const FLOATING_LINE_ITEMS = [
  'Pipe Clamps with Rubber',
  'Plain Split Clamps',
  'Clevis Hangers',
  'Sprinkler Clamps',
  'Adjustable Roller Hangers',
  'Girder Clamps',
  'Pipe Roller Chairs',
  'U-Bolts & U-Straps',
  'Anti-Vibration Mounts & Pads',
  'Sanitary Fixing Sets',
  'Strut & Channel Systems',
  'ASTM B 633 Electrogalvanized',
  'MSS-SP-58 & BS 3974',
];

export function FloatingLinearLine() {
  return (
    <div className="floating-linear-strip" aria-label="UNIclamp product range highlights">
      <div className="floating-linear-beam" aria-hidden="true" />
      <div className="floating-linear-viewport">
        <div className="floating-linear-track">
          {[0, 1].map((dup) => (
            <div className="floating-linear-group" key={dup} aria-hidden={dup === 1}>
              {FLOATING_LINE_ITEMS.map((item) => (
                <span className="floating-linear-item" key={`${dup}-${item}`}>
                  <span className="floating-linear-dot" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

    useLayoutEffect(() => {
      if (typeof window !== 'undefined') {
        if ('scrollRestoration' in window.history) {
          window.history.scrollRestoration = 'manual';
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      }
    }, [pathname]);

    useEffect(() => {
      if (typeof window === 'undefined') return;
      const resetScroll = () => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      };
      resetScroll();
      const raf = window.requestAnimationFrame(resetScroll);
      const timer = window.setTimeout(resetScroll, 60);
      return () => {
        window.cancelAnimationFrame(raf);
        window.clearTimeout(timer);
      };
    }, [pathname]);

    return (
      <>
        <SiteHeader />
        <main>{children}</main>
        <CTA />
        <SiteFooter />
        <PipeSplashOverlay />
      </>
    );
  }

