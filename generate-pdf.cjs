const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { v2: cloudinary } = require('cloudinary');

function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return {};
  const text = fs.readFileSync(envPath, 'utf-8');
  const env = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*([^#=]+?)\s*=\s*(.*)\s*$/);
    if (m) env[m[1].trim()] = m[2].trim().replace(/^['"]|['"]$/g, '');
  }
  return env;
}

const PRIMARY = '#143e26';
const ACCENT = '#f6c042';
const TEXT_DARK = '#1f2937';
const TEXT_MUTED = '#4b5563';
const BORDER = '#d1d5db';
const BG_LIGHT = '#f8faf9';

const PAGE_LEFT = 50;
const PAGE_WIDTH = 495; // 595.28 - 2*50
const PAGE_BOTTOM_LIMIT = 765;

const imageBufferCache = new Map();

function toCloudinaryJpgUrl(url) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  return url.replace('/image/upload/', '/image/upload/f_jpg,q_85,w_480,c_limit/');
}

async function resolveImageBuffer(src) {
  if (!src) return null;
  if (imageBufferCache.has(src)) return imageBufferCache.get(src);

  try {
    let buffer = null;

    if (src.startsWith('http://') || src.startsWith('https://')) {
      const fetchUrl = toCloudinaryJpgUrl(src);
      const res = await fetch(fetchUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${fetchUrl}`);
      buffer = Buffer.from(await res.arrayBuffer());
    } else {
      const cleanRel = src.replace(/^\/+/, '');
      const localPath = path.join(__dirname, 'public', cleanRel);
      if (fs.existsSync(localPath)) {
        const ext = path.extname(localPath).toLowerCase();
        if (ext === '.jpg' || ext === '.jpeg' || ext === '.png') {
          buffer = fs.readFileSync(localPath);
        } else if (ext === '.webp') {
          // Convert local .webp to .jpg via Cloudinary
          const pubId = `pdf_asset_${path.basename(localPath, ext).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
          const uploaded = await cloudinary.uploader.upload(localPath, {
            folder: 'uniclamp/pdf-assets',
            public_id: pubId,
            overwrite: false,
            resource_type: 'image',
          });
          const jpgUrl = toCloudinaryJpgUrl(uploaded.secure_url);
          const res = await fetch(jpgUrl);
          if (res.ok) buffer = Buffer.from(await res.arrayBuffer());
        }
      }
    }

    imageBufferCache.set(src, buffer);
    return buffer;
  } catch (err) {
    console.warn(`Warning: could not embed image "${src}": ${err.message}`);
    imageBufferCache.set(src, null);
    return null;
  }
}

function addPageFooter(doc, pageNum) {
  const savedY = doc.y;
  const savedBottom = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;
  doc.save();
  doc
    .moveTo(PAGE_LEFT, 795)
    .lineTo(PAGE_LEFT + PAGE_WIDTH, 795)
    .lineWidth(0.5)
    .strokeColor('#e5e7eb')
    .stroke();
  doc
    .font('Helvetica')
    .fontSize(8)
    .fillColor('#6b7280')
    .text(
      'UNIclamp — Pipe Supports and Fixing Systems Private Limited  |  +91 9579294968  |  pipesupportsystems@gmail.com',
      PAGE_LEFT,
      804,
      { width: PAGE_WIDTH - 55, align: 'left', lineBreak: false }
    );
  doc
    .font('Helvetica-Bold')
    .fontSize(8)
    .fillColor(PRIMARY)
    .text(`Page ${pageNum}`, PAGE_LEFT, 804, {
      width: PAGE_WIDTH,
      align: 'right',
      lineBreak: false,
    });
  doc.restore();
  doc.page.margins.bottom = savedBottom;
  doc.y = savedY;
}

async function generate() {
  const env = loadEnv();
  const mongoUrl = process.env.MONGO_URL || env.MONGO_URL;
  if (!mongoUrl) {
    throw new Error('MONGO_URL not found in environment or .env');
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY || env.CLOUDINARY_API_KEY,
    api_secret: (process.env.CLOUDINARY_API_SECRET || env.CLOUDINARY_API_SECRET || '').trim(),
    secure: true,
  });

  await mongoose.connect(mongoUrl);
  const categories = await mongoose.connection.db
    .collection('categories')
    .find({ isActive: { $ne: false } })
    .sort({ displayOrder: 1, name: 1 })
    .toArray();

  const products = await mongoose.connection.db
    .collection('products')
    .find({ isActive: { $ne: false } })
    .sort({ name: 1 })
    .toArray();

  await mongoose.disconnect();

  // Pre-fetch all product main images & specification drawings in batches
  console.log(`Resolving images for ${products.length} products...`);
  const productImagesMap = new Map();
  const batchSize = 8;
  for (let i = 0; i < products.length; i += batchSize) {
    const slice = products.slice(i, i + batchSize);
    await Promise.all(
      slice.map(async (p) => {
        const mainSrc = Array.isArray(p.images) ? p.images.find(Boolean) : '';
        const specSrc = p.specificationImage && p.specificationImage !== mainSrc ? p.specificationImage : '';
        const [mainBuf, specBuf] = await Promise.all([
          resolveImageBuffer(mainSrc),
          resolveImageBuffer(specSrc),
        ]);
        productImagesMap.set(String(p._id), { mainBuf, specBuf });
      })
    );
  }

  let embeddedMainCount = 0;
  let embeddedSpecCount = 0;
  for (const val of productImagesMap.values()) {
    if (val.mainBuf) embeddedMainCount++;
    if (val.specBuf) embeddedSpecCount++;
  }
  console.log(`Resolved ${embeddedMainCount}/${products.length} product photos and ${embeddedSpecCount} technical drawings.`);

  // Group products by category
  const grouped = categories
    .map((cat) => ({
      ...cat,
      items: products.filter((p) => String(p.category) === String(cat._id)),
    }))
    .filter((g) => g.items.length > 0);

  const outputPath = path.join(__dirname, 'public', 'UNIclamp_Catalog.pdf');
  const doc = new PDFDocument({
    margin: 50,
    size: 'A4',
    autoFirstPage: true,
    bufferPages: true,
  });

  const stream = fs.createWriteStream(outputPath);
  doc.pipe(stream);

  // =========================================================================
  // 1. COVER PAGE
  // =========================================================================
  doc.rect(0, 0, 595.28, 841.89).fill(PRIMARY);
  doc.rect(0, 0, 595.28, 10).fill(ACCENT);
  doc.rect(0, 831.89, 595.28, 10).fill(ACCENT);

  doc
    .font('Helvetica-Bold')
    .fontSize(10)
    .fillColor(ACCENT)
    .text('ENGINEERED FOR STRENGTH  •  DESIGNED FOR RELIABILITY  •  BUILT ON TRUST', PAGE_LEFT, 150, {
      width: PAGE_WIDTH,
      align: 'center',
      characterSpacing: 1.2,
    });

  const logoPath = path.join(__dirname, 'public', 'assets', 'uniclamp-mark.png');
  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, (595.28 - 210) / 2, 205, { width: 210 });
  } else {
    doc
      .font('Helvetica-Bold')
      .fontSize(52)
      .fillColor(ACCENT)
      .text('UNIclamp', PAGE_LEFT, 225, {
        width: PAGE_WIDTH,
        align: 'center',
      });
  }

  doc
    .font('Helvetica-Bold')
    .fontSize(22)
    .fillColor('#ffffff')
    .text('PRODUCT CATALOGUE', PAGE_LEFT, 290, {
      width: PAGE_WIDTH,
      align: 'center',
      characterSpacing: 2,
    });

  doc
    .font('Helvetica')
    .fontSize(11)
    .fillColor('#d1fae5')
    .text('PIPE SUPPORTS & FIXING SYSTEMS PRIVATE LIMITED', PAGE_LEFT, 326, {
      width: PAGE_WIDTH,
      align: 'center',
      characterSpacing: 1.5,
    });

  doc.roundedRect(95, 405, 405, 110, 8).fill('#0e2f1c').strokeColor(ACCENT).lineWidth(0.8).stroke();
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor(ACCENT)
    .text('COMPREHENSIVE INDUSTRIAL & MEP RANGE', 115, 425, {
      width: 365,
      align: 'center',
    });
  doc
    .font('Helvetica')
    .fontSize(10.5)
    .fillColor('#ffffff')
    .text(
      `${grouped.length} Product Categories   |   ${products.length} Engineered Products\nPipe Clamps • Hangers • Roller Supports • Strut Channels • Sanitary Fixing • Anti-Vibration`,
      115,
      450,
      { width: 365, align: 'center', lineGap: 5 }
    );

  doc
    .font('Helvetica')
    .fontSize(9.5)
    .fillColor('#e5e7eb')
    .text(
      'F-C/705 Bhagirath Residency, Ganesh Nagar, Badlapur E.D., Ambarnath, Thane – 421503, Maharashtra, India\nPhone: +91 9579294968   |   Email: pipesupportsystems@gmail.com',
      PAGE_LEFT,
      735,
      { width: PAGE_WIDTH, align: 'center', lineGap: 4 }
    );

  // =========================================================================
  // 2. COMPANY PROFILE & TABLE OF CONTENTS
  // =========================================================================
  doc.addPage();
  doc.x = PAGE_LEFT;
  doc.y = 50;

  doc.font('Helvetica-Bold').fontSize(22).fillColor(PRIMARY).text('Company Profile', PAGE_LEFT, 50);
  doc.rect(PAGE_LEFT, doc.y + 4, 48, 3).fill(ACCENT);
  doc.y += 16;

  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(TEXT_DARK)
    .text(
      'Established in 2026, Pipe Supports and Fixing Systems Private Limited (UNIclamp) provides dependable, precision-engineered pipe support and fixing solutions for industrial, commercial, and infrastructure applications.',
      PAGE_LEFT,
      doc.y,
      { width: PAGE_WIDTH, lineGap: 3.5 }
    );
  doc.moveDown(0.7);
  doc.text(
    'Our portfolio covers Pipe Clamps with Rubber Lining, Plain Split Clamps, Sprinkler Clamps, Clevis Hangers, Roller Supports, U-Bolts, U-Straps, Strut & Channel Systems, Dielectric Unions, Floor Drains, Sanitary Fixing Sets, and Anti-Vibration Isolation Products.',
    PAGE_LEFT,
    doc.y,
    { width: PAGE_WIDTH, lineGap: 3.5 }
  );

  doc.y += 16;
  const credY = doc.y;
  doc.roundedRect(PAGE_LEFT, credY, PAGE_WIDTH, 76, 6).fill(BG_LIGHT).strokeColor(BORDER).lineWidth(0.6).stroke();
  doc
    .font('Helvetica-Bold')
    .fontSize(9.5)
    .fillColor(PRIMARY)
    .text('REGISTERED CORPORATE CREDENTIALS', PAGE_LEFT + 14, credY + 11);
  doc
    .font('Helvetica')
    .fontSize(8.8)
    .fillColor(TEXT_MUTED)
    .text(
      '• CIN (MCA, Govt. of India): U46630MR2026PTC474840\n• MSME Udyam Registration: UDYAM-MH-33-0778764 (Manufacturing — Metal Frameworks)\n• DGFT Importer-Exporter Code (IEC): AAQCP8686C   |   GSTIN: 27AAQCP8686C1ZR',
      PAGE_LEFT + 14,
      credY + 27,
      { width: PAGE_WIDTH - 28, lineGap: 3 }
    );
  doc.y = credY + 94;

  doc.font('Helvetica-Bold').fontSize(18).fillColor(PRIMARY).text('Product Categories Overview', PAGE_LEFT, doc.y);
  doc.rect(PAGE_LEFT, doc.y + 4, 42, 2.5).fill(ACCENT);
  doc.y += 16;

  grouped.forEach((cat, idx) => {
    const rowY = doc.y;
    doc.roundedRect(PAGE_LEFT, rowY, PAGE_WIDTH, 32, 4).fill(idx % 2 === 0 ? BG_LIGHT : '#ffffff').strokeColor('#e5e7eb').lineWidth(0.5).stroke();

    doc.roundedRect(PAGE_LEFT + 10, rowY + 7, 24, 18, 3).fill(PRIMARY);
    doc
      .font('Helvetica-Bold')
      .fontSize(9)
      .fillColor(ACCENT)
      .text(String(idx + 1).padStart(2, '0'), PAGE_LEFT + 10, rowY + 11.5, {
        width: 24,
        align: 'center',
        lineBreak: false,
      });

    doc
      .font('Helvetica-Bold')
      .fontSize(10.5)
      .fillColor(PRIMARY)
      .text(cat.name, PAGE_LEFT + 44, rowY + 10.5, {
        width: 340,
        lineBreak: false,
      });

    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .fillColor(TEXT_MUTED)
      .text(`${cat.items.length} ${cat.items.length === 1 ? 'Product' : 'Products'}`, PAGE_LEFT + 390, rowY + 11, {
        width: 95,
        align: 'right',
        lineBreak: false,
      });

    doc.y = rowY + 38;
  });

  // =========================================================================
  // 3. CATEGORY & PRODUCT DETAIL SECTIONS WITH IMAGES
  // =========================================================================
  grouped.forEach((cat, catIdx) => {
    doc.addPage();
    doc.x = PAGE_LEFT;
    doc.y = 50;

    doc.font('Helvetica').fontSize(8.8);
    const catDescH = cat.description
      ? doc.heightOfString(cat.description, { width: PAGE_WIDTH - 32, lineGap: 2 })
      : 0;
    const bannerH = cat.description ? 46 + catDescH + 12 : 50;
    const bannerY = doc.y;

    doc.roundedRect(PAGE_LEFT, bannerY, PAGE_WIDTH, bannerH, 6).fill(PRIMARY);
    doc.rect(PAGE_LEFT, bannerY, 5, bannerH).fill(ACCENT);

    doc
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .fillColor(ACCENT)
      .text(`CATEGORY ${String(catIdx + 1).padStart(2, '0')}  •  ${cat.items.length} PRODUCTS`, PAGE_LEFT + 16, bannerY + 10, {
        width: PAGE_WIDTH - 32,
        lineBreak: false,
      });

    doc
      .font('Helvetica-Bold')
      .fontSize(16)
      .fillColor('#ffffff')
      .text(cat.name, PAGE_LEFT + 16, bannerY + 23, {
        width: PAGE_WIDTH - 32,
        lineBreak: false,
      });

    if (cat.description) {
      doc
        .font('Helvetica')
        .fontSize(8.8)
        .fillColor('#e5e7eb')
        .text(cat.description, PAGE_LEFT + 16, bannerY + 44, {
          width: PAGE_WIDTH - 32,
          lineGap: 2,
        });
    }

    doc.y = bannerY + bannerH + 14;

    cat.items.forEach((prod, pIdx) => {
      const imgs = productImagesMap.get(String(prod._id)) || { mainBuf: null, specBuf: null };
      const hasMainImg = Boolean(imgs.mainBuf);
      const hasSpecImg = Boolean(imgs.specBuf);

      const descText = (prod.shortDescription || prod.description || '').replace(/\s+/g, ' ').trim();
      const specsList = Array.isArray(prod.specifications) ? prod.specifications.slice(0, 4) : [];
      const specLine = specsList.map((s) => `${s.key}: ${s.value}`).join('   |   ');

      const tables = Array.isArray(prod.specificationTables) ? prod.specificationTables : [];
      let modelSummary = '';
      if (tables.length > 0 && Array.isArray(tables[0].rows) && tables[0].rows.length > 0) {
        const rows = tables[0].rows;
        const firstCode = rows[0]?.[0] || '';
        const lastCode = rows[rows.length - 1]?.[0] || '';
        const totalModels = rows.length;
        modelSummary =
          firstCode && lastCode && firstCode !== lastCode
            ? `Models: ${firstCode} – ${lastCode} (${totalModels} sizes)`
            : `Models: ${totalModels} variants`;
        if (tables.length > 1) {
          modelSummary += `  +  ${tables[1].title || 'Compatibility Chart'}`;
        }
      }

      const IMG_BOX_W = 82;
      const IMG_BOX_H = 76;
      const SPEC_BOX_W = 78;
      const textX = hasMainImg ? PAGE_LEFT + 14 + IMG_BOX_W + 12 : PAGE_LEFT + 14;
      const textRightLimit = hasSpecImg ? PAGE_LEFT + PAGE_WIDTH - SPEC_BOX_W - 22 : PAGE_LEFT + PAGE_WIDTH - 14;
      const textWidth = textRightLimit - textX;

      doc.font('Helvetica').fontSize(8.5);
      const descH = descText
        ? doc.heightOfString(descText, { width: textWidth, lineGap: 2 })
        : 0;
      doc.font('Helvetica').fontSize(7.8);
      const specH = specLine
        ? doc.heightOfString(specLine, { width: textWidth, lineGap: 1.5 })
        : 0;
      const modelH = modelSummary ? 13 : 0;

      const textTotalH = 26 + descH + (specH ? specH + 5 : 0) + (modelH ? modelH + 4 : 0) + 10;
      const minImgCardH = (hasMainImg || hasSpecImg) ? IMG_BOX_H + 20 : 0;
      const cardH = Math.max(textTotalH, minImgCardH);

      if (doc.y + cardH > PAGE_BOTTOM_LIMIT) {
        doc.addPage();
        doc.x = PAGE_LEFT;
        doc.y = 50;
      }

      const cardY = doc.y;
      doc
        .roundedRect(PAGE_LEFT, cardY, PAGE_WIDTH, cardH, 5)
        .fill(pIdx % 2 === 0 ? BG_LIGHT : '#ffffff')
        .strokeColor('#e5e7eb')
        .lineWidth(0.6)
        .stroke();

      doc.rect(PAGE_LEFT, cardY, 3, cardH).fill(PRIMARY);

      // Product Photo Box (left)
      if (hasMainImg) {
        const imgBoxX = PAGE_LEFT + 12;
        const imgBoxY = cardY + (cardH - IMG_BOX_H) / 2;
        doc
          .roundedRect(imgBoxX, imgBoxY, IMG_BOX_W, IMG_BOX_H, 4)
          .fill('#ffffff')
          .strokeColor('#e5e7eb')
          .lineWidth(0.6)
          .stroke();
        try {
          doc.image(imgs.mainBuf, imgBoxX + 5, imgBoxY + 5, {
            fit: [IMG_BOX_W - 10, IMG_BOX_H - 10],
            align: 'center',
            valign: 'center',
          });
        } catch (err) {
          console.warn(`Failed drawing main image for ${prod.name}:`, err.message);
        }
      }

      // Technical Drawing Box (right, when present)
      if (hasSpecImg) {
        const specBoxX = PAGE_LEFT + PAGE_WIDTH - SPEC_BOX_W - 10;
        const specBoxY = cardY + (cardH - IMG_BOX_H) / 2;
        doc
          .roundedRect(specBoxX, specBoxY, SPEC_BOX_W, IMG_BOX_H, 4)
          .fill('#ffffff')
          .strokeColor('#e5e7eb')
          .lineWidth(0.6)
          .stroke();
        try {
          doc.image(imgs.specBuf, specBoxX + 4, specBoxY + 4, {
            fit: [SPEC_BOX_W - 8, IMG_BOX_H - 18],
            align: 'center',
            valign: 'center',
          });
          doc
            .font('Helvetica-Bold')
            .fontSize(6.5)
            .fillColor(TEXT_MUTED)
            .text('TECH DRAWING', specBoxX, specBoxY + IMG_BOX_H - 10, {
              width: SPEC_BOX_W,
              align: 'center',
              lineBreak: false,
            });
        } catch (err) {
          console.warn(`Failed drawing spec image for ${prod.name}:`, err.message);
        }
      }

      // Text Content
      doc
        .font('Helvetica-Bold')
        .fontSize(10.5)
        .fillColor(PRIMARY)
        .text(`${pIdx + 1}. ${prod.name}`, textX, cardY + 10, {
          width: textWidth,
          lineBreak: false,
          ellipsis: true,
        });

      let cursorY = cardY + 25;

      if (descText) {
        doc
          .font('Helvetica')
          .fontSize(8.5)
          .fillColor(TEXT_DARK)
          .text(descText, textX, cursorY, {
            width: textWidth,
            lineGap: 2,
          });
        cursorY += descH + 5;
      }

      if (specLine) {
        doc
          .font('Helvetica')
          .fontSize(7.8)
          .fillColor(TEXT_MUTED)
          .text(specLine, textX, cursorY, {
            width: textWidth,
            lineGap: 1.5,
          });
        cursorY += specH + 4;
      }

      if (modelSummary) {
        doc
          .font('Helvetica-Bold')
          .fontSize(7.8)
          .fillColor('#0f5132')
          .text(modelSummary, textX, cursorY, {
            width: textWidth,
            lineBreak: false,
            ellipsis: true,
          });
      }

      doc.y = cardY + cardH + 8;
    });
  });

  // =========================================================================
  // 4. BACK / ENQUIRY & TECHNICAL SERVICES PAGE
  // =========================================================================
  doc.addPage();
  doc.x = PAGE_LEFT;
  doc.y = 50;

  doc.font('Helvetica-Bold').fontSize(20).fillColor(PRIMARY).text('Quality, Support & Enquiries', PAGE_LEFT, 50);
  doc.rect(PAGE_LEFT, doc.y + 4, 48, 3).fill(ACCENT);
  doc.y += 18;

  const pillars = [
    ['Product Selection & Sizing', 'Complete dimensional, load capacity, and pipe-compatibility charts are available on every product page on our website.'],
    ['Custom Fabrication & Inserts', 'Custom-made Clevis Hangers, U-Straps with rubber support inserts/wooden blocks, and specialized mounting brackets available on request.'],
    ['Standards & Coatings', 'Electrogalvanized per ASTM B 633, Hot-Dip Galvanized, MSS-SP-58, BS 3974, DIN 1684, DIN 933 8.8, and VdS / UL / FM options across key ranges.'],
    ['Direct Technical Enquiry', 'Contact our team for project BOQs, bulk quantities, or application-specific technical drawings.'],
  ];

  pillars.forEach(([title, body]) => {
    const boxY = doc.y;
    doc.font('Helvetica').fontSize(9.5);
    const bodyH = doc.heightOfString(body, { width: PAGE_WIDTH - 28, lineGap: 2.5 });
    const h = 28 + bodyH + 10;
    doc.roundedRect(PAGE_LEFT, boxY, PAGE_WIDTH, h, 5).fill(BG_LIGHT).strokeColor('#e5e7eb').lineWidth(0.6).stroke();
    doc.font('Helvetica-Bold').fontSize(10.5).fillColor(PRIMARY).text(title, PAGE_LEFT + 14, boxY + 10);
    doc.font('Helvetica').fontSize(9.5).fillColor(TEXT_DARK).text(body, PAGE_LEFT + 14, boxY + 26, {
      width: PAGE_WIDTH - 28,
      lineGap: 2.5,
    });
    doc.y = boxY + h + 10;
  });

  doc.y += 12;
  const contactY = doc.y;
  doc.roundedRect(PAGE_LEFT, contactY, PAGE_WIDTH, 118, 8).fill(PRIMARY);
  doc.rect(PAGE_LEFT, contactY, PAGE_WIDTH, 4).fill(ACCENT);
  doc
    .font('Helvetica-Bold')
    .fontSize(13)
    .fillColor(ACCENT)
    .text('PIPE SUPPORTS AND FIXING SYSTEMS PRIVATE LIMITED', PAGE_LEFT + 18, contactY + 18);
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#ffffff')
    .text(
      'Registered Office: F-C/705 Bhagirath Residency, Ganesh Nagar, Badlapur E.D., Ambarnath, Thane – 421503, Maharashtra, India\nPhone: +91 9579294968\nEmail: pipesupportsystems@gmail.com',
      PAGE_LEFT + 18,
      contactY + 42,
      { width: PAGE_WIDTH - 36, lineGap: 5 }
    );

  // Add page footers to all pages after cover (page index 1..N-1)
  const range = doc.bufferedPageRange();
  for (let i = 1; i < range.count; i++) {
    doc.switchToPage(i);
    addPageFooter(doc, i);
  }

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  console.log(`Generated ${outputPath} (${range.count} pages, ${grouped.length} categories, ${products.length} products)`);
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});
