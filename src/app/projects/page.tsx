"use client";
import { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import { Layout, Hero, Heading, ProjectCards, SectionFlowBackdrop } from '@/components/site';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { projects as defaultProjects, images } from '@/lib/site-data';

export default function Projects() {
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [projectList, setProjectList] = useState<any[]>(defaultProjects);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/projects')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const activeProjects = data.filter((p: any) => p.isActive);
          if (activeProjects.length > 0) {
            setProjectList(activeProjects);
          }
        }
      })
      .catch(err => console.error("Error loading projects:", err))
      .finally(() => setLoading(false));
  }, []);

  // Standard categories list + dynamic categories from added projects
  const standardCategories = ['All', 'Industrial', 'Infrastructure', 'Commercial', 'Healthcare', 'Hospitality', 'Energy'];
  const customCategories = Array.from(new Set(projectList.map(p => p.category?.trim()))).filter(c => c && !standardCategories.some(sc => sc.toLowerCase() === c.toLowerCase()));
  const filterCategories = [...standardCategories, ...customCategories];

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    return projectList.filter(p => {
      const matchesCat = filter === 'All' || (p.category?.trim() || '').toLowerCase() === filter.trim().toLowerCase();
      if (!matchesCat) return false;
      if (!normalizedQuery) return true;
      const hay = `${p.name || ''} ${p.slug || ''} ${p.category || ''} ${p.location || ''} ${p.description || ''} ${p.overviewTitle || ''} ${p.status || ''}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [projectList, filter, normalizedQuery]);

  return (
    <Layout>
      <Hero
        title="Supporting bigger ambitions."
        label="OUR PROJECTS"
        image={images.building}
        description="From complex industrial environments to modern infrastructure, discover where precision-engineered systems make a difference."
      />
      <section className="section section-themed">
        <SectionFlowBackdrop variant="gold" />
        <div className="container">
          <div className="split mb-14">
            <div>
              <Heading label="ENGINEERING IN ACTION" title="Built for demanding projects." />
              <p className="copy">
                Every installation brings a different challenge. Our support and fixing systems are designed to help connect disciplines, simplify assembly and create reliable results.
              </p>
            </div>
            <div className="checklist">
              {[
                'Industrial Manufacturing',
                'Heavy-Duty Pipe Supports',
                'Infrastructure Solutions',
                'Modular Framing Systems',
                'Commercial Building Services',
                'Custom Engineering',
              ].map(x => (
                <span key={x}>
                  <CheckCircle2 />
                  {x}
                </span>
              ))}
            </div>
          </div>
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary/70 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects by name, location, or industry..."
                aria-label="Search projects in real time"
                className="w-full h-11 pl-10 pr-10 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear project search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            {!loading && (
              <span className="text-xs font-semibold text-muted-foreground">
                Showing {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
              </span>
            )}
          </div>
          <div className="filter-bar" aria-label="Project categories">
            {filterCategories.map(x => (
              <Button
                key={x}
                variant={filter === x ? 'default' : 'outline'}
                onClick={() => setFilter(x)}
                aria-pressed={filter === x}
              >
                {x}
              </Button>
            ))}
          </div>
          {loading ? (
            <LoadingSpinner size="md" label="Loading projects..." />
          ) : filteredProjects.length === 0 ? (
            <div className="py-12 text-center space-y-3 border border-dashed border-gray-200 rounded-xl bg-white/60">
              <p className="text-sm text-muted-foreground">
                {searchQuery ? `No projects matched "${searchQuery}".` : 'No projects found in this category.'}
              </p>
              {(searchQuery || filter !== 'All') && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setFilter('All');
                  }}
                >
                  Reset Filters
                </Button>
              )}
            </div>
          ) : (
            <ProjectCards items={filteredProjects} />
          )}
          <p className="notice">Illustrative projects and locations, not verified customer references.</p>
        </div>
      </section>
    </Layout>
  );
}
