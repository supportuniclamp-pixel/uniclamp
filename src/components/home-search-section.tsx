"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, X, ArrowUpRight, Loader2 } from 'lucide-react';
import { images } from '@/lib/site-data';

interface SearchProduct {
  _id: string;
  name: string;
  slug: string;
  categoryName: string;
  shortDescription: string;
  image: string;
  matchedPartNo?: string;
}

interface SearchProject {
  _id: string;
  name: string;
  slug: string;
  category: string;
  location: string;
  description: string;
  image: string;
}

export function HomeSearchSection() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'all' | 'products' | 'projects'>('all');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [projects, setProjects] = useState<SearchProject[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasQuery = query.trim().length > 0;
  const showResults = open && hasQuery;

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!hasQuery) {
      setProducts([]);
      setProjects([]);
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!res.ok) throw new Error('Search failed');
        const data = await res.json();
        setProducts(Array.isArray(data.products) ? data.products : []);
        setProjects(Array.isArray(data.projects) ? data.projects : []);
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          console.error('Search error:', err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, hasQuery]);

  const showProducts = tab === 'all' || tab === 'products';
  const showProjects = tab === 'all' || tab === 'projects';
  const visibleProducts = showProducts ? products : [];
  const visibleProjects = showProjects ? projects : [];
  const totalVisible = visibleProducts.length + visibleProjects.length;

  return (
    <section
      className="home-search-band"
      aria-label="Search products and projects"
    >
      <div className="container">
        <div
          ref={containerRef}
          className="home-search-row"
        >
          <div className="home-search-label">
            Search Catalog &amp; Projects
          </div>

          <div className="home-search-box">
            <div className="home-search-bar">
              <div className="pl-3.5 pr-2.5 flex items-center text-primary shrink-0">
                {loading ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Search size={17} />
                )}
              </div>

              <input
                ref={inputRef}
                type="text"
                value={query}
                onFocus={() => setOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpen(true);
                }}
                placeholder="Search pipe clamps, part numbers (e.g. DMC115022), or projects..."
                aria-label="Search products and projects"
                className="home-search-input text-[13px] sm:text-sm"
              />

              {hasQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setOpen(false);
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="p-1.5 mr-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}

              <div className="home-search-tabs">
                {([
                  { id: 'all', label: 'All' },
                  { id: 'products', label: 'Products' },
                  { id: 'projects', label: 'Projects' },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTab(t.id);
                      if (hasQuery) setOpen(true);
                    }}
                    className={`home-search-tab ${tab === t.id ? 'active' : ''}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile filter row */}
            <div className="flex sm:hidden items-center gap-1.5 mt-2">
              {([
                { id: 'all', label: 'All' },
                { id: 'products', label: 'Products' },
                { id: 'projects', label: 'Projects' },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    if (hasQuery) setOpen(true);
                  }}
                  className={`px-3 py-1 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer ${
                    tab === t.id
                      ? 'bg-[#143e26] text-white'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Floating Live Results Dropdown */}
            {showResults && (
              <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-[6px] border border-border bg-white shadow-xl overflow-hidden">
                <div className="px-4 py-2 border-b border-border bg-muted/70 flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {loading
                      ? 'Searching...'
                      : `${totalVisible} ${totalVisible === 1 ? 'result' : 'results'} for "${query.trim()}"`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="hover:text-foreground font-medium cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {totalVisible === 0 && !loading ? (
                  <div className="p-6 text-center text-sm text-muted-foreground">
                    No matching products or projects found.
                  </div>
                ) : (
                  <div className="max-h-[60vh] sm:max-h-[360px] overflow-y-auto divide-y divide-border">
                    {visibleProducts.map((p) => (
                      <Link
                        key={`prod-${p._id}`}
                        href={`/products/${p.slug}`}
                        scroll={true}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3.5 px-4 py-2.5 hover:bg-muted/60 transition-colors group"
                      >
                        <div className="w-10 h-10 rounded-[4px] border border-border bg-white p-1 flex items-center justify-center shrink-0">
                          <img
                            src={p.image || images.products}
                            alt={p.name}
                            className="max-w-full max-h-full object-contain mix-blend-multiply"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-foreground group-hover:text-primary truncate">
                              {p.name}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              Product · {p.categoryName}
                            </span>
                            {p.matchedPartNo && (
                              <span className="text-[11px] font-mono text-primary font-semibold">
                                [{p.matchedPartNo}]
                              </span>
                            )}
                          </div>
                          {p.shortDescription && (
                            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                              {p.shortDescription}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight size={15} className="text-muted-foreground group-hover:text-primary shrink-0" />
                      </Link>
                    ))}

                    {visibleProjects.map((proj) => (
                      <Link
                        key={`proj-${proj._id}`}
                        href={`/projects/${proj.slug}`}
                        scroll={true}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3.5 px-4 py-2.5 hover:bg-muted/60 transition-colors group"
                      >
                        <div className="w-10 h-10 rounded-[4px] border border-border overflow-hidden bg-muted shrink-0">
                          <img
                            src={proj.image || images.factory}
                            alt={proj.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-foreground group-hover:text-primary truncate">
                              {proj.name}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              Project · {proj.category}
                              {proj.location ? ` · ${proj.location}` : ''}
                            </span>
                          </div>
                          {proj.description && (
                            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                              {proj.description}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight size={15} className="text-muted-foreground group-hover:text-primary shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
