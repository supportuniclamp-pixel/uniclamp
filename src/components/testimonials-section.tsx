"use client";

import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import {
  Star,
  Quote,
  MessageSquarePlus,
  CheckCircle2,
  Building2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Heading, SectionFlowBackdrop } from '@/components/site';

export interface TestimonialItem {
  _id?: string;
  name: string;
  role?: string;
  company?: string;
  projectType?: string;
  rating: number;
  message: string;
  createdAt?: string;
}

const PROJECT_TYPES = [
  'Industrial',
  'HVAC & MEP',
  'Commercial',
  'Infrastructure',
  'Energy & Utilities',
  'General',
];

export function TestimonialsSection({
  initialItems = [],
}: {
  initialItems?: TestimonialItem[];
}) {
  const [items, setItems] = useState<TestimonialItem[]>(initialItems);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  const [form, setForm] = useState({
    name: '',
    role: '',
    company: '',
    projectType: 'Industrial',
    rating: 5,
    message: '',
  });

  useEffect(() => {
    fetch('/api/testimonials')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setItems(data);
        }
      })
      .catch((err) => console.error('Failed to load testimonials:', err));
  }, []);

  useEffect(() => {
    if (!api) return;
    const sync = () => {
      setCount(api.scrollSnapList().length);
      setCurrent(api.selectedScrollSnap());
    };
    sync();
    api.on('select', sync);
    api.on('reInit', sync);
    return () => {
      api.off('select', sync);
      api.off('reInit', sync);
    };
  }, [api, items.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        const msg = data.error || 'Failed to submit testimonial.';
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      setItems((prev) => [data, ...prev]);
      api?.scrollTo(0);
      setSuccessMsg('Thank you! Your testimonial has been posted.');
      toast.success('Thank you! Your testimonial has been posted.');
      setForm({
        name: '',
        role: '',
        company: '',
        projectType: 'Industrial',
        rating: 5,
        message: '',
      });
      window.setTimeout(() => {
        setOpen(false);
        setSuccessMsg('');
      }, 900);
    } catch {
      const msg = 'Network error while submitting testimonial.';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const getInitials = (name: string) =>
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('') || 'U';

  return (
    <section className="section section-themed" id="testimonials">
      <SectionFlowBackdrop variant="gold" />
      <div className="container">
        <Heading
          label="CLIENT & PARTNER FEEDBACK"
          title="Trusted on demanding installations."
        >
          <Button
            type="button"
            variant="brand"
            onClick={() => {
              setErrorMsg('');
              setSuccessMsg('');
              setOpen(true);
            }}
            className="btn-sheen hover-lift inline-flex items-center gap-2"
          >
            <MessageSquarePlus size={16} /> Add Testimonial
          </Button>
        </Heading>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-primary/12 bg-white/90 backdrop-blur-sm p-8 text-center max-w-xl mx-auto shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-3">
              <Sparkles size={20} />
            </div>
            <h3 className="text-base font-bold text-primary mb-1.5">
              No testimonials posted yet
            </h3>
            <p className="text-sm text-muted-foreground">
              Click <strong>Add Testimonial</strong> above to be the first to share feedback on our pipe supports and fixing systems.
            </p>
          </div>
        ) : (
          <>
            <Carousel
              setApi={setApi}
              opts={{
                align: 'start',
                loop: items.length > 3,
              }}
              className="w-full"
            >
              <div className="flex items-center justify-between gap-4 mb-5">
                <span className="text-xs uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-secondary inline-block animate-pulse" />
                  CLIENT REVIEWS ({items.length} {items.length === 1 ? 'TESTIMONIAL' : 'TESTIMONIALS'})
                </span>
                {items.length > 1 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      type="button"
                      className="h-9 w-9 rounded-full border-primary/20 bg-white hover:bg-primary hover:text-white transition-all shadow-sm"
                      onClick={() => api?.scrollPrev()}
                      aria-label="Previous testimonials"
                    >
                      <ChevronLeft size={18} />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      type="button"
                      className="h-9 w-9 rounded-full border-primary/20 bg-white hover:bg-primary hover:text-white transition-all shadow-sm"
                      onClick={() => api?.scrollNext()}
                      aria-label="Next testimonials"
                    >
                      <ChevronRight size={18} />
                    </Button>
                  </div>
                )}
              </div>

              <CarouselContent className="-ml-6 py-2">
                {items.map((item, idx) => (
                  <CarouselItem
                    key={item._id || `${item.name}-${idx}`}
                    className="pl-6 basis-full md:basis-1/2 lg:basis-1/3"
                  >
                    <article className="h-full bg-white rounded-2xl p-6 sm:p-7 border border-[#143e26]/10 shadow-[0_4px_20px_-4px_rgba(17,52,32,0.06)] hover:shadow-[0_20px_38px_-10px_rgba(17,52,32,0.14)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      <div>
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <div className="flex items-center gap-1" aria-label={`${item.rating} out of 5 stars`}>
                            {Array.from({ length: 5 }).map((_, starIdx) => (
                              <Star
                                key={starIdx}
                                size={15}
                                className={
                                  starIdx < (item.rating || 5)
                                    ? 'text-[#f6c042] fill-[#f6c042]'
                                    : 'text-gray-200'
                                }
                              />
                            ))}
                          </div>
                          {item.projectType && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary/8 text-primary border border-primary/12">
                              {item.projectType}
                            </span>
                          )}
                        </div>

                        <Quote size={20} className="text-[#f6c042] mb-2 opacity-80" />
                        <p className="text-sm text-[#384b40] leading-relaxed mb-6">
                          &ldquo;{item.message}&rdquo;
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#143e26]/8 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#143e26] text-[#f6c042] font-heading font-bold text-xs flex items-center justify-center shrink-0 ring-2 ring-[#f6c042]/30">
                          {getInitials(item.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#0f2d1c] truncate">
                            {item.name}
                          </div>
                          {(item.role || item.company) && (
                            <div className="text-xs text-muted-foreground flex items-center gap-1.5 truncate">
                              <Building2 size={11} className="shrink-0 text-primary/60" />
                              <span className="truncate">
                                {[item.role, item.company].filter(Boolean).join(' · ')}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  </CarouselItem>
                ))}
              </CarouselContent>

              {count > 1 && (
                <div className="flex justify-center items-center gap-2 mt-6">
                  {Array.from({ length: count }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => api?.scrollTo(idx)}
                      aria-label={`Go to testimonial slide ${idx + 1}`}
                      className={`transition-all duration-300 rounded-full h-2 cursor-pointer ${
                        current === idx
                          ? 'w-8 bg-primary shadow-sm'
                          : 'w-2 bg-primary/20 hover:bg-primary/40'
                      }`}
                    />
                  ))}
                </div>
              )}
            </Carousel>
            <p className="notice mt-4">Sample feedback shown for preview. Use Add Testimonial to post your own review.</p>
          </>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg p-0 overflow-hidden border-border bg-white shadow-2xl">
          <div className="h-1.5 w-full bg-gradient-to-r from-primary via-secondary to-primary" />
          <div className="p-6 sm:p-7">
            <DialogHeader className="text-left mb-4">
              <DialogTitle className="text-xl font-bold text-primary">
                Share Your Testimonial
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Your feedback is saved and posted directly to our testimonials showcase.
              </DialogDescription>
            </DialogHeader>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <span className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Rating
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating || form.rating) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setForm((f) => ({ ...f, rating: star }))}
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          size={22}
                          className={
                            active
                              ? 'text-[#f6c042] fill-[#f6c042]'
                              : 'text-gray-300'
                          }
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs font-semibold text-primary">
                    {form.rating} / 5
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Rajesh Sharma"
                    className="w-full rounded-md border border-gray-200 bg-muted/50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Role / Designation
                  </label>
                  <input
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                    placeholder="e.g. MEP Project Manager"
                    className="w-full rounded-md border border-gray-200 bg-muted/50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
                    placeholder="Company name"
                    className="w-full rounded-md border border-gray-200 bg-muted/50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Application Sector
                  </label>
                  <select
                    value={form.projectType}
                    onChange={(e) => setForm((f) => ({ ...f, projectType: e.target.value }))}
                    className="w-full rounded-md border border-gray-200 bg-muted/50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary"
                  >
                    {PROJECT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Your Feedback <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Share how UNIclamp products performed on your installation..."
                  className="w-full rounded-md border border-gray-200 bg-muted/50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary resize-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="brand" disabled={submitting}>
                  {submitting ? 'Posting...' : 'Post Testimonial'}
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
