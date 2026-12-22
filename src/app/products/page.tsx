"use client";
import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import { Plus, Minus, Layers, Circle, Wrench, ArrowUpRight, Search, X } from 'lucide-react';
import { Layout, Hero, Heading, ProductCards, SectionFlowBackdrop } from '@/components/site';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { images } from '@/lib/site-data';

export default function Products() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        const list = (Array.isArray(data) ? data : []).filter((p: any) => p.isActive !== false);
        setDbProducts(list);
        if (list.length > 0) {
          const firstCatId = list[0]?.category?._id || 'uncategorized';
          setExpanded(firstCatId);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const filteredProducts = useMemo(() => {
    if (!normalizedQuery) return dbProducts;
    return dbProducts.filter((p) => {
      const specsText = Array.isArray(p.specifications)
        ? p.specifications.map((s: any) => `${s.key} ${s.value}`).join(' ')
        : '';
      const featuresText = Array.isArray(p.constructionFeatures) ? p.constructionFeatures.join(' ') : '';
      const techText = Array.isArray(p.technicalData) ? p.technicalData.join(' ') : '';
      const contentsText = Array.isArray(p.contents) ? p.contents.join(' ') : '';
      const tablesText = Array.isArray(p.specificationTables)
        ? p.specificationTables
            .map((t: any) => `${t.title || ''} ${(t.headers || []).join(' ')} ${(t.rows || []).flat().join(' ')}`)
            .join(' ')
        : '';
      const hay = `${p.name || ''} ${p.slug || ''} ${p.category?.name || ''} ${p.category?.description || ''} ${p.shortDescription || ''} ${p.description || ''} ${specsText} ${featuresText} ${techText} ${contentsText} ${tablesText}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [dbProducts, normalizedQuery]);

  // Group filtered products by category
  const groupedCategories: Record<string, { name: string, description: string, products: any[] }> = {};

  filteredProducts.forEach(p => {
    const catId = p.category?._id || 'uncategorized';
    if (!groupedCategories[catId]) {
      groupedCategories[catId] = {
        name: p.category?.name || 'Other Products',
        description: p.category?.description || 'Various industrial solutions.',
        products: []
      };
    }
    groupedCategories[catId].products.push(p);
  });

  const categoriesList = Object.entries(groupedCategories);

  return (
    <Layout>
      <Hero label="PRECISION. STRENGTH. PERFORMANCE." title="Our Product Range" description="Purpose-built pipe supports, modular channels and fixing solutions for the connections that matter.">
        <div className="mt-8">
          <Button variant="brand" size="lg" asChild>
            <a href="/UNIclamp_Catalog.pdf" target="_blank" rel="noopener noreferrer">Download Product Catalog <ArrowUpRight /></a>
          </Button>
        </div>
      </Hero>
      <section className="section">
        <div className="container">
          <Heading label="FIND YOUR SOLUTION" title="Engineered for your application." />
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-xl">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary/70 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, categories, specs, or part numbers (e.g. DMC115022)..."
                aria-label="Search products in real time"
                className="w-full h-11 pl-10 pr-10 rounded-lg border border-gray-200 bg-[#f8faf9] text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15 transition-all"
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear product search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            {!loading && (
              <span className="text-xs font-semibold text-muted-foreground">
                {isSearching
                  ? `Showing ${filteredProducts.length} matching ${filteredProducts.length === 1 ? 'product' : 'products'} across ${categoriesList.length} ${categoriesList.length === 1 ? 'category' : 'categories'}`
                  : `${dbProducts.length} products across ${categoriesList.length} categories`}
              </span>
            )}
          </div>
          {loading ? (
            <LoadingSpinner size="md" label="Loading product categories..." />
          ) : categoriesList.length === 0 ? (
            <div className="py-12 text-center space-y-3 border border-dashed border-gray-200 rounded-xl bg-gray-50/60">
              <p className="text-sm font-medium text-muted-foreground">
                {isSearching ? `No products matched "${searchQuery}".` : 'No products found.'}
              </p>
              {isSearching && (
                <Button type="button" variant="outline" size="sm" onClick={() => setSearchQuery('')}>
                  Clear Search
                </Button>
              )}
            </div>
          ) : (
            categoriesList.map(([catId, cat], i) => {
              const isOpen = isSearching || expanded === catId;
              return (
              <div className="accordion-item" key={catId}>
                <Button
                  variant="ghost"
                  className="accordion-trigger"
                  aria-expanded={isOpen}
                  aria-controls={`panel-${catId}`}
                  onClick={() => setExpanded(expanded === catId ? null : catId)}
                >
                  {i % 3 === 0 ? <Circle /> : i % 3 === 1 ? <Layers /> : <Wrench />}
                  <div>
                    <h3>{cat.name}</h3>
                    <p>{cat.description}</p>
                  </div>
                  {isOpen ? <Minus /> : <Plus />}
                </Button>
                {isOpen && (
                  <div className="accordion-content" id={`panel-${catId}`} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))', gap: '22px', padding: '20px 0 32px 0', width: '100%' }}>
                    {cat.products.map((p, idx) => (
                      <Link
                        key={p.slug || idx}
                        href={`/products/${p.slug}`}
                        scroll={true}
                        className="product-card group flex flex-col h-full"
                      >
                        <div className="product-card-media">
                          <span className="product-card-num">0{idx + 1}</span>
                          <span className="product-card-status">Standard Spec</span>
                          <div className="product-card-img-wrap">
                            <img
                              src={p.images?.[0] || images.products}
                              alt={p.name}
                              loading="lazy"
                              width="600"
                              height="450"
                              className="product-card-img"
                            />
                          </div>
                        </div>
                        <div className="product-card-body">
                          <span className="product-card-category" title={cat.name}>
                            {cat.name}
                          </span>
                          <h3 className="product-card-title">{p.name}</h3>
                          <p className="product-card-desc">
                            {p.shortDescription || p.description || 'Engineered industrial clamp and fixing solution built for dependable performance and heavy-duty structural stability.'}
                          </p>
                          <div className="product-card-footer">
                            <span className="product-card-action-text font-semibold">View Specifications</span>
                            <span className="product-card-action-btn">
                              <ArrowUpRight size={16} />
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              );
            })
          )}
        </div>
      </section>
      <section className="section section-themed">
        <SectionFlowBackdrop variant="sage" />
        <div className="container">
          <Heading label="THE ESSENTIALS" title="Built to work together." />
          <ProductCards items={dbProducts.length > 0 ? dbProducts : undefined} />
        </div>
      </section>
    </Layout>
  );
}
