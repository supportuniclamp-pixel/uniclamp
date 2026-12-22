"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, X, ArrowUpRight, Package, Building2, Loader2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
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

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'all' | 'products' | 'projects'>('all');
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [projects, setProjects] = useState<SearchProject[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auto-focus input when opened
  useEffect(() => {
    if (!open) return undefined;
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [open]);

  // Real-time search fetch with debounce & AbortController
  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    const delay = query.trim() === '' ? 0 : 160;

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
    }, delay);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  const showProducts = tab === 'all' || tab === 'products';
  const showProjects = tab === 'all' || tab === 'projects';
  const visibleProducts = showProducts ? products : [];
  const visibleProjects = showProjects ? projects : [];
  const totalVisible = visibleProducts.length + visibleProjects.length;

  const handleNavigate = () => {
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search products and projects"
        className="inline-flex items-center gap-2 h-10 px-3 sm:px-3.5 rounded-md border border-white/25 bg-white/10 hover:bg-white/18 text-white text-xs font-semibold tracking-wide backdrop-blur-sm transition-all cursor-pointer"
      >
        <Search size={15} className="text-[#f6c042] shrink-0" />
        <span className="hidden xl:inline">Search</span>
        <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded bg-black/25 text-white/75 border border-white/15">
          Ctrl K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl w-[95vw] p-0 overflow-hidden bg-white border border-gray-200 shadow-2xl gap-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Search Products and Projects</DialogTitle>
            <DialogDescription>
              Real-time search across UNIclamp products, part numbers, categories, and projects.
            </DialogDescription>
          </DialogHeader>

          {/* Search Input Bar */}
          <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-gray-200 bg-[#f8faf9]">
            {loading ? (
              <Loader2 size={18} className="text-primary animate-spin shrink-0" />
            ) : (
              <Search size={18} className="text-primary shrink-0" />
            )}
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, part numbers (e.g. DMC115022), or projects..."
              className="flex-1 bg-transparent border-0 outline-none text-sm sm:text-base text-gray-900 placeholder:text-gray-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 border-b border-gray-100 bg-white">
            <div className="flex items-center gap-1.5">
              {([
                { id: 'all', label: `All (${products.length + projects.length})` },
                { id: 'products', label: `Products (${products.length})` },
                { id: 'projects', label: `Projects (${projects.length})` },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    tab === t.id
                      ? 'bg-[#143e26] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200/80'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-gray-400 hidden sm:inline">
              {query.trim() ? 'Live results' : 'Recent & featured'}
            </span>
          </div>

          {/* Results List */}
          <div className="max-h-[60vh] overflow-y-auto divide-y divide-gray-100 p-2 sm:p-3 space-y-3">
            {totalVisible === 0 && !loading ? (
              <div className="py-12 px-4 text-center space-y-2">
                <p className="text-sm font-semibold text-gray-700">
                  No matching products or projects found for &ldquo;{query}&rdquo;
                </p>
                <p className="text-xs text-gray-500">
                  Try searching by product name, category, material, location, or part code.
                </p>
              </div>
            ) : (
              <>
                {visibleProducts.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t-0">
                    <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                      <Package size={13} className="text-[#f6c042]" />
                      Products ({visibleProducts.length})
                    </div>
                    {visibleProducts.map((p) => (
                      <Link
                        key={p._id}
                        href={`/products/${p.slug}`}
                        scroll={true}
                        onClick={handleNavigate}
                        className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#f3f7f4] transition-colors group"
                      >
                        <div className="w-12 h-12 rounded-md border border-gray-200 bg-white p-1 flex items-center justify-center shrink-0">
                          <img
                            src={p.image || images.products}
                            alt={p.name}
                            className="max-w-full max-h-full object-contain mix-blend-multiply"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-gray-900 group-hover:text-primary truncate">
                              {p.name}
                            </span>
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                              {p.categoryName}
                            </span>
                            {p.matchedPartNo && (
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#f6c042]/25 text-[#143e26]">
                                Part: {p.matchedPartNo}
                              </span>
                            )}
                          </div>
                          {p.shortDescription && (
                            <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                              {p.shortDescription}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight size={16} className="text-gray-400 group-hover:text-primary shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}

                {visibleProjects.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                      <Building2 size={13} className="text-[#f6c042]" />
                      Projects ({visibleProjects.length})
                    </div>
                    {visibleProjects.map((proj) => (
                      <Link
                        key={proj._id}
                        href={`/projects/${proj.slug}`}
                        scroll={true}
                        onClick={handleNavigate}
                        className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#f3f7f4] transition-colors group"
                      >
                        <div className="w-12 h-12 rounded-md border border-gray-200 overflow-hidden bg-gray-100 shrink-0">
                          <img
                            src={proj.image || images.factory}
                            alt={proj.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-gray-900 group-hover:text-primary truncate">
                              {proj.name}
                            </span>
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                              {proj.category}
                            </span>
                            {proj.location && (
                              <span className="text-[11px] text-gray-500 inline-flex items-center gap-1">
                                <MapPin size={11} /> {proj.location}
                              </span>
                            )}
                          </div>
                          {proj.description && (
                            <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                              {proj.description}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight size={16} className="text-gray-400 group-hover:text-primary shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
