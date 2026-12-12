'use client';

import { useState } from 'react';
import { Compass, Target, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

type ModalType = 'vision' | 'mission' | null;

export function VisionMissionCards() {
  const [openModal, setOpenModal] = useState<ModalType>(null);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
        {/* Vision Card */}
        <div className="bg-white rounded-xl p-7 md:p-8 border border-border shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-primary group-hover:bg-secondary transition-colors duration-300" />
          <div>
            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-11 h-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Compass size={22} strokeWidth={1.85} />
              </div>
              <div>
                <span className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground block">
                  LOOKING AHEAD
                </span>
                <h3 className="text-xl font-bold text-primary m-0">Our Vision</h3>
              </div>
            </div>

            <blockquote className="pl-4 py-2.5 pr-3 rounded-r-lg bg-primary/[0.04] border-l-3 border-primary mb-4 text-sm font-semibold text-primary italic leading-relaxed">
              &ldquo;To become a trusted name in pipe supports and fixing systems, supporting progress through quality, innovation, and engineering excellence.&rdquo;
            </blockquote>

            <p className="text-sm copy text-muted-foreground leading-relaxed line-clamp-3">
              At Pipe Supports and Fixing Systems Private Limited, our vision is to become a trusted and recognized leader in the pipe supports and fixing systems industry by delivering innovative, reliable, and high-quality engineering solutions.
            </p>
          </div>

          <div className="pt-5 mt-6 border-t border-border flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary uppercase tracking-wider">
              <CheckCircle2 size={14} className="text-secondary shrink-0" />
              Safer • Stronger • Efficient
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpenModal('vision')}
              className="border-primary/25 text-primary hover:bg-primary hover:text-white transition-all font-semibold text-xs tracking-wide inline-flex items-center gap-1.5"
            >
              Read Full Vision <ArrowUpRight size={14} />
            </Button>
          </div>
        </div>

        {/* Mission Card */}
        <div className="bg-white rounded-xl p-7 md:p-8 border border-border shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-secondary" />
          <div>
            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-11 h-11 rounded-lg bg-secondary/20 text-primary flex items-center justify-center shrink-0">
                <Target size={22} strokeWidth={1.85} />
              </div>
              <div>
                <span className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground block">
                  OUR PURPOSE
                </span>
                <h3 className="text-xl font-bold text-primary m-0">Our Mission</h3>
              </div>
            </div>

            <blockquote className="pl-4 py-2.5 pr-3 rounded-r-lg bg-secondary/10 border-l-3 border-secondary mb-4 text-sm font-semibold text-primary italic leading-relaxed">
              &ldquo;To engineer reliable support, deliver lasting quality, and build stronger partnerships through innovation and customer commitment.&rdquo;
            </blockquote>

            <p className="text-sm copy text-muted-foreground leading-relaxed line-clamp-3">
              At Pipe Supports and Fixing Systems Private Limited, our mission is to deliver high-quality, reliable, and cost-effective pipe support and fixing solutions that meet the diverse needs of industrial, commercial, and infrastructure projects.
            </p>
          </div>

          <div className="pt-5 mt-6 border-t border-border flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary uppercase tracking-wider">
              <CheckCircle2 size={14} className="text-secondary shrink-0" />
              Reliable • Lasting Quality
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpenModal('mission')}
              className="border-primary/25 text-primary hover:bg-primary hover:text-white transition-all font-semibold text-xs tracking-wide inline-flex items-center gap-1.5"
            >
              Read Full Mission <ArrowUpRight size={14} />
            </Button>
          </div>
        </div>
      </div>

      {/* Full Vision Modal */}
      <Dialog open={openModal === 'vision'} onOpenChange={(open) => !open && setOpenModal(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto p-0 border-border shadow-2xl">
          <div className="h-1.5 w-full bg-gradient-to-r from-primary via-secondary to-primary" />
          <div className="p-6 sm:p-8 space-y-5">
            <DialogHeader className="text-left">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Compass size={22} strokeWidth={1.85} />
                </div>
                <div>
                  <span className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground block">
                    LOOKING AHEAD
                  </span>
                  <DialogTitle className="text-2xl font-bold text-primary">Our Vision</DialogTitle>
                </div>
              </div>
              <DialogDescription className="sr-only">
                Full official vision statement and detailed overview of Pipe Supports and Fixing Systems Private Limited.
              </DialogDescription>
            </DialogHeader>

            <div className="p-4 rounded-lg bg-muted/60 border border-primary/15">
              <div className="text-xs font-bold uppercase tracking-wider text-primary/70 mb-1">
                Official Vision Statement:
              </div>
              <p className="text-sm font-semibold text-primary italic leading-relaxed">
                &ldquo;To become a trusted name in pipe supports and fixing systems, supporting progress through quality, innovation, and engineering excellence.&rdquo;
              </p>
            </div>

            <div className="space-y-4 text-sm copy text-muted-foreground leading-relaxed">
              <p>
                At Pipe Supports and Fixing Systems Private Limited, our vision is to become a trusted and recognized leader in the pipe supports and fixing systems industry by delivering innovative, reliable, and high-quality engineering solutions.
              </p>
              <p>
                We aspire to set new benchmarks in product quality, technical excellence, and customer satisfaction through continuous innovation, advanced manufacturing practices, and a commitment to reliability. Our goal is to support the growth of industrial, commercial, and infrastructure sectors with durable and efficient solutions that meet evolving industry requirements.
              </p>
              <p>
                We envision building long-term partnerships with our customers by understanding their needs, delivering consistent value, and maintaining the highest standards of integrity and professionalism.
              </p>
              <p>
                Through sustainable growth, continuous improvement, and a customer-first approach, we aim to contribute to the development of safer, stronger, and more efficient piping systems across diverse applications.
              </p>
              <p className="font-semibold text-primary pt-1">
                Our Vision: To become a trusted name in pipe supports and fixing systems, supporting progress through quality, innovation, and engineering excellence.
              </p>
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
                <CheckCircle2 size={16} className="text-secondary" />
                Safer • Stronger • More Efficient Piping Systems
              </span>
              <Button type="button" variant="outline" size="sm" onClick={() => setOpenModal(null)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Full Mission Modal */}
      <Dialog open={openModal === 'mission'} onOpenChange={(open) => !open && setOpenModal(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto p-0 border-border shadow-2xl">
          <div className="h-1.5 w-full bg-gradient-to-r from-secondary via-primary to-secondary" />
          <div className="p-6 sm:p-8 space-y-5">
            <DialogHeader className="text-left">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-secondary/20 text-primary flex items-center justify-center shrink-0">
                  <Target size={22} strokeWidth={1.85} />
                </div>
                <div>
                  <span className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground block">
                    OUR PURPOSE
                  </span>
                  <DialogTitle className="text-2xl font-bold text-primary">Our Mission</DialogTitle>
                </div>
              </div>
              <DialogDescription className="sr-only">
                Full official mission statement and strategic commitments of Pipe Supports and Fixing Systems Private Limited.
              </DialogDescription>
            </DialogHeader>

            <div className="p-4 rounded-lg bg-muted/60 border border-secondary/35">
              <div className="text-xs font-bold uppercase tracking-wider text-primary/70 mb-1">
                Official Mission Statement:
              </div>
              <p className="text-sm font-semibold text-primary italic leading-relaxed">
                &ldquo;To engineer reliable support, deliver lasting quality, and build stronger partnerships through innovation and customer commitment.&rdquo;
              </p>
            </div>

            <div className="space-y-4 text-sm copy text-muted-foreground leading-relaxed">
              <p>
                At Pipe Supports and Fixing Systems Private Limited, our mission is to deliver high-quality, reliable, and cost-effective pipe support and fixing solutions that meet the diverse needs of industrial, commercial, and infrastructure projects.
              </p>
              <p>
                We are committed to providing products that combine strength, durability, precision, and ease of installation while maintaining a strong focus on quality, safety, and customer satisfaction.
              </p>
              <p>
                Through our product range, including Pipe Clamps, Strut Channels and Accessories, Rubber Support Inserts, and Anti-Vibration Products, we strive to offer dependable solutions that support efficient piping installations and meet the evolving requirements of our customers.
              </p>
              <div>
                <strong className="text-primary block mb-2.5 font-semibold">We aim to achieve our mission through:</strong>
                <ul className="space-y-2 list-none pl-0">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-secondary shrink-0 mt-0.5" />
                    <span><strong>Quality Excellence:</strong> Maintaining consistent product quality and reliability.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-secondary shrink-0 mt-0.5" />
                    <span><strong>Customer Satisfaction:</strong> Understanding customer needs and delivering practical, value-driven solutions.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-secondary shrink-0 mt-0.5" />
                    <span><strong>Innovation:</strong> Continuously improving our products, designs, and processes.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-secondary shrink-0 mt-0.5" />
                    <span><strong>Reliability:</strong> Providing dependable products and responsive customer service.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-secondary shrink-0 mt-0.5" />
                    <span><strong>Long-Term Partnerships:</strong> Building lasting relationships through trust, transparency, and professionalism.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-secondary shrink-0 mt-0.5" />
                    <span><strong>Continuous Growth:</strong> Embracing new technologies and responsible business practices to create sustainable value.</span>
                  </li>
                </ul>
              </div>
              <p>
                Our mission is to become a dependable partner for contractors, consultants, distributors, OEMs, and industrial customers by delivering solutions they can trust.
              </p>
              <p className="font-semibold text-primary">
                Our Mission: To engineer reliable support, deliver lasting quality, and build stronger partnerships through innovation and customer commitment.
              </p>
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
                <CheckCircle2 size={16} className="text-secondary" />
                Reliable Support • Lasting Quality • Stronger Partnerships
              </span>
              <Button type="button" variant="outline" size="sm" onClick={() => setOpenModal(null)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
