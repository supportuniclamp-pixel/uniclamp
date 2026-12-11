import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Testimonial from '@/models/Testimonial';

export async function GET() {
  try {
    await dbConnect();
    const testimonials = await Testimonial.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(24)
      .lean();
    return NextResponse.json(testimonials);
  } catch (error: any) {
    console.error('Error fetching testimonials:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch testimonials' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const message = String(body.message || '').trim();
    const role = String(body.role || '').trim();
    const company = String(body.company || '').trim();
    const projectType = String(body.projectType || 'General').trim();
    const rawRating = Number(body.rating);
    const rating = Number.isFinite(rawRating)
      ? Math.min(5, Math.max(1, Math.round(rawRating)))
      : 5;

    if (!name || !message) {
      return NextResponse.json(
        { error: 'Name and testimonial message are required.' },
        { status: 400 }
      );
    }

    await dbConnect();
    const created = await Testimonial.create({
      name,
      role,
      company,
      projectType,
      rating,
      message,
      isActive: true,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error: any) {
    console.error('Error creating testimonial:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to submit testimonial' },
      { status: 500 }
    );
  }
}
