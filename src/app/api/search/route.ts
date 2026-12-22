import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Project from '@/models/Project';
import { projects as fallbackProjects } from '@/lib/site-data';

export const dynamic = 'force-dynamic';

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(req: NextRequest) {
  try {
    const q = (req.nextUrl.searchParams.get('q') || '').trim();
    const type = (req.nextUrl.searchParams.get('type') || 'all').toLowerCase();

    await dbConnect();

    const regex = q ? new RegExp(escapeRegex(q), 'i') : null;

    let products: any[] = [];
    let projects: any[] = [];

    if (type === 'all' || type === 'products') {
      const allActiveProducts = await Product.find({ isActive: { $ne: false } })
        .populate({ path: 'category', model: Category, select: 'name slug' })
        .sort({ createdAt: -1 })
        .lean();

      if (!regex) {
        products = allActiveProducts.slice(0, 12);
      } else {
        products = allActiveProducts.filter((p: any) => {
          const catName = p.category?.name || '';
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

          const searchable = `${p.name || ''} ${p.slug || ''} ${catName} ${p.shortDescription || ''} ${p.description || ''} ${specsText} ${featuresText} ${techText} ${contentsText} ${tablesText}`;
          return regex.test(searchable);
        });
      }

      products = products.map((p: any) => {
        let matchedPartNo = '';
        if (regex && Array.isArray(p.specificationTables)) {
          for (const t of p.specificationTables) {
            const matchRow = (t.rows || []).find((r: string[]) => regex.test(r.join(' ')));
            if (matchRow && matchRow[0]) {
              matchedPartNo = matchRow[0];
              break;
            }
          }
        }
        return {
          _id: String(p._id),
          name: p.name,
          slug: p.slug,
          categoryName: p.category?.name || 'Pipe Supports',
          shortDescription: p.shortDescription || p.description || '',
          image: Array.isArray(p.images) ? p.images.find(Boolean) || '' : '',
          matchedPartNo,
        };
      });
    }

    if (type === 'all' || type === 'projects') {
      const dbProjects = await Project.find({ isActive: { $ne: false } })
        .sort({ displayOrder: 1, createdAt: -1 })
        .lean();

      const sourceProjects = dbProjects.length > 0 ? dbProjects : fallbackProjects;
      const filtered = !regex
        ? sourceProjects.slice(0, 8)
        : sourceProjects.filter((proj: any) => {
            const searchable = `${proj.name || ''} ${proj.slug || ''} ${proj.category || ''} ${proj.location || ''} ${proj.description || ''} ${proj.overviewTitle || ''} ${proj.status || ''}`;
            return regex.test(searchable);
          });

      projects = filtered.map((proj: any) => ({
        _id: proj._id ? String(proj._id) : proj.slug,
        name: proj.name,
        slug: proj.slug,
        category: proj.category || 'Project',
        location: proj.location || '',
        description: proj.description || '',
        image: proj.image || '',
      }));
    }

    return NextResponse.json({
      query: q,
      products,
      projects,
    });
  } catch (error: any) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Search failed', products: [], projects: [] },
      { status: 500 }
    );
  }
}
