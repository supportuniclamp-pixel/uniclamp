import mongoose from 'mongoose';

const SpecificationSchema = new mongoose.Schema({
  key: { type: String, required: true },
  value: { type: String, required: true },
});

const SpecificationTableSchema = new mongoose.Schema({
  title: { type: String },
  headers: [{ type: String }],
  rows: [[{ type: String }]],
  notes: [{ type: String }],
});

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  shortDescription: { type: String },
  description: { type: String },
  constructionFeatures: [{ type: String }],
  technicalData: [{ type: String }],
  contents: [{ type: String }],
  specifications: [SpecificationSchema],
  specificationTables: [SpecificationTableSchema],
  specificationImage: { type: String },
  images: [{ type: String }],
  notes: [{ type: String }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

  // Ensure hot-reloaded compiled model includes newly added schema paths
  if (mongoose.models.Product) {
    const existingSchema = mongoose.models.Product.schema;
    if (!existingSchema.path('specificationImage')) {
      existingSchema.add({ specificationImage: { type: String } });
    }
    if (!existingSchema.path('constructionFeatures')) {
      existingSchema.add({
        constructionFeatures: [{ type: String }],
        technicalData: [{ type: String }],
        contents: [{ type: String }],
        specificationTables: [SpecificationTableSchema],
        notes: [{ type: String }],
      });
    }
  }

  const Product: mongoose.Model<any> = mongoose.models.Product || mongoose.model('Product', ProductSchema);
  export default Product;
