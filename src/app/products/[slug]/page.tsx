import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, ShieldCheck, PackageCheck, Table2 } from 'lucide-react';
import { Layout, Hero, Heading, ProductCards } from '@/components/site';
import { ProductImageZoom } from '@/components/product-image-zoom';
import { Button } from '@/components/ui/button';
import { images } from '@/lib/site-data';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let p = null;
  let relatedProducts: any[] = [];
  try {
    await dbConnect();
    const decodedSlug = decodeURIComponent(slug); // just in case
    const productData = await Product.findOne({ slug: decodedSlug }).populate({ path: 'category', model: Category }).lean();
    if (productData) {
      p = JSON.parse(JSON.stringify(productData));

      const categoryId = p.category?._id;
      let query: any = { _id: { $ne: p._id }, isActive: true };
      if (categoryId) {
        query.category = categoryId;
      }

      let fetchedRelated = await Product.find(query).populate({ path: 'category', model: Category }).sort({ createdAt: -1 }).limit(10).lean();

      // If not enough products in the same category, fetch other active products
      if (fetchedRelated.length === 0) {
        fetchedRelated = await Product.find({ _id: { $ne: p._id }, isActive: true }).populate({ path: 'category', model: Category }).sort({ createdAt: -1 }).limit(10).lean();
      }
      relatedProducts = JSON.parse(JSON.stringify(fetchedRelated));
    }
  } catch (e) {
    console.error("Error fetching product:", e);
  }

  if (!p) return <Layout><Hero title="Product not found" description="Explore our product range to find the right solution." /></Layout>;

  const productImages = Array.isArray(p.images) ? p.images.filter(Boolean) : [];
  const hasSpecTables = Array.isArray(p.specificationTables) && p.specificationTables.length > 0;
  const hasSpecs = Array.isArray(p.specifications) && p.specifications.length > 0;
  const hasConstructionFeatures = Array.isArray(p.constructionFeatures) && p.constructionFeatures.length > 0;
  const hasTechnicalData = Array.isArray(p.technicalData) && p.technicalData.length > 0;
  const hasContents = Array.isArray(p.contents) && p.contents.length > 0;
  const hasProductNotes = Array.isArray(p.notes) && p.notes.length > 0;

  return (
    <Layout>
      <Hero title={p.name} label={p.category?.name || 'Product'} description={p.shortDescription || p.description} />
      <section className="section">
    <div className="container split items-start">
      <div className="lg:sticky lg:top-28 min-w-0">
        <ProductImageZoom
          images={productImages.length > 0 ? productImages : [images.products]}
          alt={p.name}
        />
      </div>
      <div className="min-w-0">
        <Heading label="TECHNICAL OVERVIEW" title={p.name} />
        <p className="copy">{p.description}</p>

            {(hasConstructionFeatures || hasTechnicalData || hasContents) && (
              <div className="mt-6 space-y-5">
                {hasConstructionFeatures && (
                  <div className="rounded-xl border border-gray-200/80 bg-[#f8faf9] p-5">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-3 flex items-center gap-2">
                      <CheckCircle2 size={16} className="text-secondary shrink-0" />
                      Construction Features &amp; Advantages
                    </h3>
                    <ul className="space-y-2 text-sm text-gray-700 list-none pl-0 m-0">
                      {p.constructionFeatures.map((feat: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {hasTechnicalData && (
                  <div className="rounded-xl border border-gray-200/80 bg-white p-5">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-3 flex items-center gap-2">
                      <ShieldCheck size={16} className="text-secondary shrink-0" />
                      Technical Data &amp; Standards
                    </h3>
                    <ul className="space-y-2 text-sm text-gray-700 list-none pl-0 m-0">
                      {p.technicalData.map((item: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary mt-2 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {hasContents && (
                  <div className="rounded-xl border border-gray-200/80 bg-white p-5">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-3 flex items-center gap-2">
                      <PackageCheck size={16} className="text-secondary shrink-0" />
                      Kit Contents
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700 list-none pl-0 m-0">
                      {p.contents.map((item: string, idx: number) => (
                        <li key={idx} className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-md px-3 py-2">
                          <CheckCircle2 size={14} className="text-primary shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            <div className="mt-8">
              <Button variant="brand" size="lg" asChild>
                <Link href="/contact">Request Product Enquiry <ArrowUpRight /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Standalone Specifications and Packaging Section */}
      <section className="section bg-[#f8faf9] border-t border-b border-gray-200/80">
        <div className="container">
          <Heading label="TECHNICAL DETAILS" title="Specifications and Packaging" />

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm min-w-0">
            <details className="group" open>
              <summary className="flex items-center justify-between p-4 sm:p-5 cursor-pointer font-bold text-gray-900 bg-gray-50/70 hover:bg-gray-100/70 transition-colors select-none list-none border-b border-gray-200/60">
                <span className="text-base sm:text-lg font-heading flex items-center gap-2.5 text-primary">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary inline-block"></span>
                  Specifications, Dimensions &amp; Load Charts
                </span>
                <span className="text-xl text-gray-400 group-open:rotate-90 transition-transform duration-200">
                  ›
                </span>
              </summary>

              <div className="p-4 sm:p-6 md:p-8 space-y-8">
                {p.specificationImage ? (
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-3">
                      Technical Drawing / Dimension Diagram
                    </span>
  <ProductImageZoom
    images={[p.specificationImage]}
    alt={`${p.name} Technical Drawing and Dimensions`}
    frameClassName="h-[340px] sm:h-[460px]"
  />
                  </div >
                ): !hasSpecTables ? (
    <div className="p-6 bg-gray-50 border border-dashed border-gray-300 rounded-lg text-center text-sm text-gray-500">
      Detailed technical packaging drawing or diagram available upon request.
    </div>
  ) : null
}

{
  (hasSpecs || !hasSpecTables) && (
    <div>
      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-3">
        Technical Specifications
      </span>
      <div className="border border-gray-200 rounded-lg overflow-x-auto bg-white">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <tbody>
            {hasSpecs ? (
              p.specifications.map((spec: any, i: number) => (
                <tr key={i} className="border-b last:border-b-0 border-gray-200/80">
                  <td className="p-3 sm:p-4 font-bold text-gray-800 w-2/5 sm:w-1/4 border-r border-gray-100 bg-white break-words">
                    {spec.key}
                  </td>
                  <td className="p-3 sm:p-4 text-gray-700 font-normal bg-white break-words">
                    {spec.value}
                  </td>
                </tr>
              ))
            ) : (
              <>
                <tr className="border-b border-gray-200/80">
                  <td className="p-4 font-bold text-gray-800 w-1/4 border-r border-gray-100">Type</td>
                  <td className="p-4 text-gray-700 italic font-normal">Anti Vibration Isolator</td>
                </tr>
                <tr className="border-b border-gray-200/80">
                  <td className="p-4 font-bold text-gray-800 w-1/4 border-r border-gray-100">Sizes</td>
                  <td className="p-4 text-gray-700 italic font-normal">Min – 50kg, 100kg | Max – Customization available</td>
                </tr>
                <tr className="border-b border-gray-200/80">
                  <td className="p-4 font-bold text-gray-800 w-1/4 border-r border-gray-100">Finish</td>
                  <td className="p-4 text-gray-700 italic font-normal">Painted</td>
                </tr>
                <tr className="border-b border-gray-200/80">
                  <td className="p-4 font-bold text-gray-800 w-1/4 border-r border-gray-100">Min Load</td>
                  <td className="p-4 text-gray-700 italic font-normal">As per Size</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold text-gray-800 w-1/4 border-r border-gray-100">Max Load</td>
                  <td className="p-4 text-gray-700 italic font-normal">As per Size</td>
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

{
  hasSpecTables && (
    <div className="space-y-8">
      {p.specificationTables.map((table: any, tIdx: number) => (
        <div key={tIdx} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-2">
              <Table2 size={15} className="text-secondary" />
              {table.title || 'Size & Load Specification Chart'}
            </span>
            {Array.isArray(table.rows) && table.rows.length > 0 && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                {table.rows.length} {table.rows.length === 1 ? 'Model' : 'Models / Sizes'}
              </span>
            )}
          </div>

          <div className="border border-gray-200 rounded-lg overflow-x-auto bg-white shadow-2xs">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              {Array.isArray(table.headers) && table.headers.length > 0 && (
                <thead>
                  <tr className="bg-[#143e26] text-white">
                    {table.headers.map((header: string, hIdx: number) => (
                      <th
                        key={hIdx}
                        className="px-3.5 py-3 font-semibold whitespace-nowrap border-r last:border-r-0 border-white/15"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {Array.isArray(table.rows) && table.rows.map((row: string[], rIdx: number) => (
                  <tr
                    key={rIdx}
                    className="border-b last:border-b-0 border-gray-200/80 even:bg-gray-50/70 hover:bg-emerald-50/40 transition-colors"
                  >
                    {row.map((cell: string, cIdx: number) => (
                      <td
                        key={cIdx}
                        className={`px-3.5 py-2.5 whitespace-nowrap border-r last:border-r-0 border-gray-100 ${cIdx === 0 ? 'font-mono font-semibold text-primary' : 'text-gray-700'
                          }`}
                      >
                        {cell || '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {Array.isArray(table.notes) && table.notes.length > 0 && (
            <div className="space-y-1 pt-1">
              {table.notes.map((note: string, nIdx: number) => (
                <p key={nIdx} className="text-xs text-muted-foreground italic">
                  * {note}
                </p>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

{
  hasProductNotes && (
    <div className="pt-2 border-t border-gray-100 space-y-1">
      {p.notes.map((note: string, nIdx: number) => (
        <p key={nIdx} className="text-xs text-muted-foreground italic">
          * {note}
        </p>
      ))}
    </div>
  )
}
              </div >
            </details >
          </div >
        </div >
      </section >

{
  relatedProducts.length > 0 && (
    <section className="section bg-muted">
      <div className="container">
        <Heading label="EXPLORE MORE" title="Related solutions" />
        <ProductCards items={relatedProducts} />
      </div>
    </section>
  )
}
    </Layout >
  );
}

