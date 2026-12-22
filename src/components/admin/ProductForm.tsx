"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, ArrowUp, ArrowDown, Table2 } from 'lucide-react';

interface SpecTable {
  title: string;
  headers: string[];
  rows: string[][];
  notes: string[];
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

function StringListEditor({
  title,
  description,
  placeholder,
  addLabel,
  items,
  onChange,
}: {
  title: string;
  description: string;
  placeholder: string;
  addLabel: string;
  items: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="border border-gray-200 p-4 rounded-md bg-gray-50 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-sm text-gray-800">{title}</h3>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...items, ''])}
          className="flex items-center gap-1.5 bg-white"
        >
          <Plus size={14} /> {addLabel}
        </Button>
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-gray-500 italic">None added yet.</p>
      ) : (
        <div className="space-y-2">
          {items.map((val, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                placeholder={placeholder}
                value={val}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = e.target.value;
                  onChange(next);
                }}
                className="flex-1 p-2 border border-gray-300 rounded-md text-sm bg-white"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="text-red-500 hover:text-red-700 bg-white flex-shrink-0"
                title="Remove item"
              >
                <Trash2 size={15} />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductForm({ initialData }: { initialData?: any }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingSpecImage, setUploadingSpecImage] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    category: initialData?.category?._id || initialData?.category || '',
    shortDescription: initialData?.shortDescription || '',
    description: initialData?.description || '',
    isActive: initialData?.isActive ?? true,
    constructionFeatures: (initialData?.constructionFeatures || []) as string[],
    technicalData: (initialData?.technicalData || []) as string[],
    contents: (initialData?.contents || []) as string[],
    specifications: (initialData?.specifications || []) as Array<{ key: string; value: string }>,
    specificationTables: (initialData?.specificationTables || []) as SpecTable[],
    images: (initialData?.images || []) as string[],
    specificationImage: initialData?.specificationImage || '',
    notes: (initialData?.notes || []) as string[],
  });

  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        slug: initialData.slug || '',
        category: initialData.category?._id || initialData.category || '',
        shortDescription: initialData.shortDescription || '',
        description: initialData.description || '',
        isActive: initialData.isActive ?? true,
        constructionFeatures: initialData.constructionFeatures || [],
        technicalData: initialData.technicalData || [],
        contents: initialData.contents || [],
        specifications: initialData.specifications || [],
        specificationTables: (initialData.specificationTables || []).map((t: any) => ({
          title: t.title || '',
          headers: Array.isArray(t.headers) ? t.headers : [],
          rows: Array.isArray(t.rows) ? t.rows : [],
          notes: Array.isArray(t.notes) ? t.notes : [],
        })),
        images: initialData.images || [],
        specificationImage: initialData.specificationImage || '',
        notes: initialData.notes || [],
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'name' && !initialData) {
        updated.slug = slugify(value);
      }
      return updated;
    });
  };

  const handleCheckbox = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, isActive: e.target.checked }));
  };

  const addSpecification = () => {
    setFormData(prev => ({ ...prev, specifications: [...prev.specifications, { key: '', value: '' }] }));
  };

  const removeSpecification = (index: number) => {
    setFormData(prev => ({
      ...prev,
      specifications: prev.specifications.filter((_, i) => i !== index),
    }));
  };

  const handleSpecificationChange = (index: number, field: 'key' | 'value', value: string) => {
    setFormData(prev => {
      const specs = [...prev.specifications];
      specs[index] = { ...specs[index], [field]: value };
      return { ...prev, specifications: specs };
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingImage(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const data = new FormData();
        data.append('file', file);

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: data,
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Failed to upload image to Cloudinary');
        }

        const result = await res.json();
        if (result.url) uploadedUrls.push(result.url);
      }
      setFormData(prev => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
      e.target.value = '';
      if (uploadedUrls.length > 0) {
        toast.success(`${uploadedUrls.length} product ${uploadedUrls.length === 1 ? 'image' : 'images'} uploaded`);
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setFormData(prev => ({ ...prev, images: [...prev.images, trimmed] }));
    setImageUrlInput('');
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= formData.images.length) return;
    setFormData(prev => {
      const next = [...prev.images];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, images: next };
    });
  };

  const handleSpecImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingSpecImage(true);
    try {
      const data = new FormData();
      data.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: data,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to upload specification image');
      }

      const result = await res.json();
      setFormData(prev => ({ ...prev, specificationImage: result.url }));
      e.target.value = '';
      toast.success('Specification diagram uploaded');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Specification image upload failed');
    } finally {
      setUploadingSpecImage(false);
    }
  };

  // Specification Table helpers
  const addSpecTable = () => {
    setFormData(prev => ({
      ...prev,
      specificationTables: [
        ...prev.specificationTables,
        {
          title: 'Dimensional & Load Chart',
          headers: ['Part No', 'Size', 'Load (Kgs)'],
          rows: [['', '', '']],
          notes: [],
        },
      ],
    }));
  };

  const removeSpecTable = (tIdx: number) => {
    setFormData(prev => ({
      ...prev,
      specificationTables: prev.specificationTables.filter((_, i) => i !== tIdx),
    }));
  };

  const updateSpecTable = (tIdx: number, updater: (t: SpecTable) => SpecTable) => {
    setFormData(prev => ({
      ...prev,
      specificationTables: prev.specificationTables.map((t, i) => (i === tIdx ? updater(t) : t)),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...formData,
      images: formData.images.map(s => s.trim()).filter(Boolean),
      constructionFeatures: formData.constructionFeatures.map(s => s.trim()).filter(Boolean),
      technicalData: formData.technicalData.map(s => s.trim()).filter(Boolean),
      contents: formData.contents.map(s => s.trim()).filter(Boolean),
      notes: formData.notes.map(s => s.trim()).filter(Boolean),
      specifications: formData.specifications.filter(s => s.key.trim() && s.value.trim()),
      specificationTables: formData.specificationTables
        .map(t => ({
          title: t.title.trim(),
          headers: t.headers.map(h => h.trim()),
          rows: t.rows
            .map(r => t.headers.map((_, colIdx) => (r[colIdx] ?? '').trim()))
            .filter(r => r.some(cell => cell !== '')),
          notes: (t.notes || []).map(n => n.trim()).filter(Boolean),
        }))
        .filter(t => t.headers.some(Boolean) && t.rows.length > 0),
    };

    try {
      const url = initialData ? `/api/products/${initialData._id}` : '/api/products';
      const method = initialData ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(initialData ? 'Product updated successfully!' : 'Product created successfully!');
        router.push('/admin/products');
        router.refresh();
      } else {
        const err = await res.json();
        toast.error(err.error || 'Failed to save product');
      }
    } catch (error) {
      console.error(error);
      toast.error('An unexpected error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
          <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Slug (URL friendly) *</label>
          <input required type="text" name="slug" value={formData.slug} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
        <select required name="category" value={formData.category} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary bg-white">
          <option value="">Select a category</option>
          {categories.map((c: any) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
        <input type="text" name="shortDescription" value={formData.shortDescription} onChange={handleChange} placeholder="Brief 1-2 line summary shown on product cards and hero" className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Full Description (Technical Overview)</label>
        <textarea name="description" value={formData.description} onChange={handleChange} rows={5} className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"></textarea>
      </div>

      {/* Product Gallery Images */}
      <div className="border border-gray-200 p-4 rounded-md bg-gray-50 space-y-3">
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Product Images (Main &amp; Gallery)</label>
          <p className="text-xs text-gray-500 mb-2">
            First image is used on product cards; all uploaded images appear in the zoomable gallery on the Product Details page.
          </p>
          <div className="flex items-center gap-4">
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploadingImage}
              onChange={handleImageUpload}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary bg-white disabled:opacity-50"
            />
            {uploadingImage && (
              <span className="text-xs text-primary font-medium animate-pulse whitespace-nowrap">
                Uploading to Cloudinary...
              </span>
            )}
          </div>
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              placeholder="Or paste image URL and click Add..."
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              className="flex-1 p-2 border border-gray-300 rounded-md text-sm bg-white"
            />
            <Button type="button" variant="outline" size="sm" onClick={handleAddImageUrl} className="bg-white">
              Add URL
            </Button>
          </div>
        </div>

        {formData.images.length > 0 && (
          <div className="space-y-2 pt-1">
            {formData.images.map((imgUrl, idx) => (
              <div key={`${imgUrl}-${idx}`} className="flex items-center gap-3 p-2.5 bg-white border border-gray-200 rounded-md">
                <div className="h-16 w-16 rounded-md border border-gray-200 bg-[#f8faf9] p-1 flex items-center justify-center flex-shrink-0">
                  <img src={imgUrl} alt={`Preview ${idx + 1}`} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                </div>
                <div className="text-xs text-gray-600 min-w-0 flex-1">
                  <span className="font-semibold text-green-700 block mb-0.5">
                    {idx === 0 ? '★ Primary Card Image' : `Gallery Image #${idx + 1}`}
                  </span>
                  <a href={imgUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline truncate block" title={imgUrl}>
                    {imgUrl}
                  </a>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button type="button" variant="outline" size="icon" onClick={() => moveImage(idx, -1)} disabled={idx === 0} className="h-8 w-8" title="Move up">
                    <ArrowUp size={13} />
                  </Button>
                  <Button type="button" variant="outline" size="icon" onClick={() => moveImage(idx, 1)} disabled={idx === formData.images.length - 1} className="h-8 w-8" title="Move down">
                    <ArrowDown size={13} />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))}
                    className="h-8 w-8 text-red-500 hover:text-red-700"
                    title="Remove image"
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Overview Feature Lists matching Product Details Page */}
      <StringListEditor
        title="Construction Features & Advantages"
        description="Bullet points displayed in the Construction Features box on the Product Details page."
        placeholder="e.g. Strengthened lock bolts for high load capacity"
        addLabel="Add Feature"
        items={formData.constructionFeatures}
        onChange={(next) => setFormData(prev => ({ ...prev, constructionFeatures: next }))}
      />

      <StringListEditor
        title="Technical Data & Standards"
        description="Bullet points displayed in the Technical Data & Standards box on the Product Details page."
        placeholder="e.g. Electrogalvanized as per ASTM B 633 Standards"
        addLabel="Add Standard"
        items={formData.technicalData}
        onChange={(next) => setFormData(prev => ({ ...prev, technicalData: next }))}
      />

      <StringListEditor
        title="Kit Contents (Optional)"
        description="Included fastener parts displayed in the Kit Contents grid (e.g., for Fixing Sets)."
        placeholder="e.g. 10 mm M.S. Screw"
        addLabel="Add Content"
        items={formData.contents}
        onChange={(next) => setFormData(prev => ({ ...prev, contents: next }))}
      />

      {/* Specifications & Packaging Section */}
      <div className="border border-gray-200 p-4 rounded-md bg-gray-50 space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">
            Technical Drawing / Dimension Diagram Image
          </label>
          <p className="text-xs text-gray-500 mb-2">
            Upload technical drawing, dimension diagram, or packaging chart (rendered in zoomable frame on Product Details page).
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/*"
                disabled={uploadingSpecImage}
                onChange={handleSpecImageUpload}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary bg-white disabled:opacity-50"
              />
              {uploadingSpecImage && (
                <span className="text-xs text-primary font-medium animate-pulse whitespace-nowrap">
                  Uploading to Cloudinary...
                </span>
              )}
            </div>
            <input
              type="text"
              placeholder="Or paste specification diagram URL..."
              value={formData.specificationImage}
              onChange={(e) => setFormData(prev => ({ ...prev, specificationImage: e.target.value }))}
              className="w-full p-2 border border-gray-300 rounded-md text-sm bg-white"
            />
            {formData.specificationImage && (
              <div className="flex items-center gap-4 p-3 bg-white border border-gray-200 rounded-md">
                <div className="relative inline-block flex-shrink-0">
                  <img src={formData.specificationImage} alt="Spec Diagram Preview" className="h-20 w-20 object-contain rounded-md border border-gray-300 bg-[#f8faf9] p-1 shadow-sm mix-blend-multiply" />
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, specificationImage: '' }))}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-sm"
                    title="Remove specification diagram"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="text-xs text-gray-600 min-w-0 flex-1">
                  <span className="font-semibold text-green-700 block mb-0.5">✓ Diagram Ready</span>
                  <a href={formData.specificationImage} target="_blank" rel="noopener noreferrer" className="text-primary underline truncate block" title={formData.specificationImage}>
                    {formData.specificationImage}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Key Specifications (Key-Value Pairs) */}
        <div className="pt-4 border-t border-gray-200">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
            <div>
              <h3 className="font-medium text-gray-800">Key Specifications (Key-Value Summary Table)</h3>
              <p className="text-xs text-gray-500">e.g. Product Type, Pipe Size Range, Material, Finish, Load Capacity</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setFormData(prev => ({
                    ...prev,
                    specifications: [
                      { key: 'Product Type', value: 'Pipe Support Clamp' },
                      { key: 'Pipe Size Range', value: '1/2" to 12"' },
                      { key: 'Material', value: 'Mild Steel / Carbon Steel' },
                      { key: 'Finish', value: 'Electrogalvanized per ASTM B 633' },
                    ]
                  }));
                }}
                className="text-xs"
              >
                Insert Standard Specs
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={addSpecification} className="flex items-center gap-2 bg-white">
                <Plus size={14} /> Add Spec
              </Button>
            </div>
          </div>

          {formData.specifications.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No key-value specifications added yet.</p>
          ) : (
            <div className="space-y-2.5">
              {formData.specifications.map((spec, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Material"
                    value={spec.key}
                    onChange={(e) => handleSpecificationChange(index, 'key', e.target.value)}
                    className="flex-1 p-2 border border-gray-300 rounded-md text-sm bg-white"
                    required
                  />
                  <input
                    type="text"
                    placeholder="e.g. Stainless Steel"
                    value={spec.value}
                    onChange={(e) => handleSpecificationChange(index, 'value', e.target.value)}
                    className="flex-1 p-2 border border-gray-300 rounded-md text-sm bg-white"
                    required
                  />
                  <Button type="button" variant="outline" size="icon" onClick={() => removeSpecification(index)} className="text-red-500 hover:text-red-700 bg-white flex-shrink-0">
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Multi-column Dimensional & Load Charts */}
        <div className="pt-4 border-t border-gray-200 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div>
              <h3 className="font-semibold text-sm text-gray-800 flex items-center gap-1.5">
                <Table2 size={15} className="text-primary" />
                Dimensional, Sizing &amp; Load Charts
              </h3>
              <p className="text-xs text-gray-500">Multi-column tables shown on the Product Details page (Part No, Sizes, Dimensions, Loads).</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addSpecTable} className="flex items-center gap-1.5 bg-white">
              <Plus size={14} /> Add Chart Table
            </Button>
          </div>

          {formData.specificationTables.length === 0 ? (
            <p className="text-xs text-gray-500 italic">No dimensional/load charts added yet.</p>
          ) : (
            <div className="space-y-4">
              {formData.specificationTables.map((table, tIdx) => (
                <div key={tIdx} className="bg-white border border-gray-200 rounded-md p-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 justify-between">
                    <input
                      type="text"
                      placeholder="Chart Title (e.g. Dimensional & Load Chart)"
                      value={table.title}
                      onChange={(e) => updateSpecTable(tIdx, t => ({ ...t, title: e.target.value }))}
                      className="flex-1 min-w-[220px] p-2 border border-gray-300 rounded-md text-sm font-medium"
                    />
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateSpecTable(tIdx, t => ({
                            ...t,
                            headers: [...t.headers, `Col ${t.headers.length + 1}`],
                            rows: t.rows.map(r => [...r, '']),
                          }))
                        }
                      >
                        + Column
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateSpecTable(tIdx, t => ({
                            ...t,
                            rows: [...t.rows, t.headers.map(() => '')],
                          }))
                        }
                      >
                        + Row
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeSpecTable(tIdx)}
                        className="text-red-500 hover:text-red-700"
                        title="Delete chart table"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-gray-200 rounded-md">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-gray-100 border-b border-gray-200">
                          {table.headers.map((hdr, hIdx) => (
                            <th key={hIdx} className="p-1.5 min-w-[100px] border-r border-gray-200">
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={hdr}
                                  placeholder="Header"
                                  onChange={(e) =>
                                    updateSpecTable(tIdx, t => ({
                                      ...t,
                                      headers: t.headers.map((h, i) => (i === hIdx ? e.target.value : h)),
                                    }))
                                  }
                                  className="w-full p-1 border border-gray-300 rounded bg-white font-semibold"
                                />
                                {table.headers.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSpecTable(tIdx, t => ({
                                        ...t,
                                        headers: t.headers.filter((_, i) => i !== hIdx),
                                        rows: t.rows.map(r => r.filter((_, i) => i !== hIdx)),
                                      }))
                                    }
                                    className="text-red-500 hover:text-red-700 px-1"
                                    title="Remove column"
                                  >
                                    ×
                                  </button>
                                )}
                              </div>
                            </th>
                          ))}
                          <th className="p-1.5 w-10"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="border-b last:border-b-0 border-gray-100">
                            {table.headers.map((_, cIdx) => (
                              <td key={cIdx} className="p-1 border-r border-gray-100">
                                <input
                                  type="text"
                                  value={row[cIdx] ?? ''}
                                  onChange={(e) =>
                                    updateSpecTable(tIdx, t => ({
                                      ...t,
                                      rows: t.rows.map((r, ri) =>
                                        ri === rIdx
                                          ? t.headers.map((__, ci) => (ci === cIdx ? e.target.value : (r[ci] ?? '')))
                                          : r
                                      ),
                                    }))
                                  }
                                  className="w-full p-1 border border-gray-200 rounded"
                                />
                              </td>
                            ))}
                            <td className="p-1 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  updateSpecTable(tIdx, t => ({
                                    ...t,
                                    rows: t.rows.filter((_, i) => i !== rIdx),
                                  }))
                                }
                                className="text-red-500 hover:text-red-700 p-1"
                                title="Remove row"
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Table Notes */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-600">Table Footnotes</span>
                      <button
                        type="button"
                        onClick={() => updateSpecTable(tIdx, t => ({ ...t, notes: [...(t.notes || []), ''] }))}
                        className="text-xs text-primary font-semibold hover:underline"
                      >
                        + Add Footnote
                      </button>
                    </div>
                    {(table.notes || []).map((note, nIdx) => (
                      <div key={nIdx} className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. Measurements are subject to 5% tolerance."
                          value={note}
                          onChange={(e) =>
                            updateSpecTable(tIdx, t => ({
                              ...t,
                              notes: t.notes.map((n, i) => (i === nIdx ? e.target.value : n)),
                            }))
                          }
                          className="flex-1 p-1.5 border border-gray-300 rounded text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateSpecTable(tIdx, t => ({
                              ...t,
                              notes: t.notes.filter((_, i) => i !== nIdx),
                            }))
                          }
                          className="text-red-500 hover:text-red-700 px-1"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <StringListEditor
        title="General Product Notes (Optional)"
        description="Optional footnotes shown at the bottom of Specifications and Packaging."
        placeholder="e.g. Custom dimensions available on request."
        addLabel="Add Note"
        items={formData.notes}
        onChange={(next) => setFormData(prev => ({ ...prev, notes: next }))}
      />

      <div className="flex items-center gap-2 pt-2">
        <input type="checkbox" id="isActive" checked={formData.isActive} onChange={handleCheckbox} className="h-4 w-4 text-primary rounded" />
        <label htmlFor="isActive" className="text-sm text-gray-700 font-medium">Active (Visible on website)</label>
      </div>

      <div className="flex gap-4 pt-6 border-t border-gray-100">
        <Button type="button" variant="outline" onClick={() => router.push('/admin/products')}>Cancel</Button>
        <Button type="submit" disabled={loading || uploadingImage || uploadingSpecImage}>
          {loading ? 'Saving Product...' : (uploadingImage || uploadingSpecImage) ? 'Uploading image...' : 'Save Product'}
        </Button>
      </div>
    </form>
  );
}
