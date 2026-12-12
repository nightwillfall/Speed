import productsRaw from '../data/products.generated.json';
import { verifiedSpecsByOem, type VerifiedSpec } from '../data/family-specs';
import type { Product } from '../types/product';
import { hasOEM, isSupportedBrand, isVisibleProduct, normalizeSearch, searchText } from './product-search.mjs';

export interface FamilyVariant {
  id: string;
  slug: string;
  name: string;
  shortLabel: string;
  oem: string;
  hasOem: boolean;
  displayOem: string;
  brand: string;
  images: string[];
  hasOwnImage: boolean;
  alibabaUrl?: string;
  hasDirectAlibabaUrl: boolean;
  legacyReferences: string[];
  catalogReferences: string[];
  catalogPages: number[];
  catalogImageNote?: string;
  spec?: VerifiedSpec;
  product: Product;
}

export interface ProductFamily {
  slug: string;
  name: string;
  subtitle: string;
  system: 'Drivetrain' | 'Propulsion' | 'Sealing' | 'Engine & Electrical' | 'Body & Controls' | 'Tools';
  summary: string;
  heroMetric: string;
  dialTelemetry: string;
  dialOrder?: number;
  orbitKey?: string;
  coverImage: string;
  brands: string[];
  variants: FamilyVariant[];
  searchBlob: string;
  hasCanonical2072: boolean;
}

// Stray whole-watercraft listings on Alibaba (not replacement parts) excluded from storefront showcase
const EXCLUDED_BOAT_IDS = new Set([
  'ali-1601796289735',
  'ali-1601610557198',
  'ali-1601597979708',
]);

interface FamilyDef {
  slug: string;
  name: string;
  subtitle: string;
  system: ProductFamily['system'];
  summary: string;
  heroMetric: string;
  dialTelemetry: string;
  dialOrder?: number;
  orbitKey?: string;
  preferredCover?: string;
}

const FAMILY_DEFS: FamilyDef[] = [
  {
    slug: 'drive-shaft',
    name: 'Drive Shaft',
    subtitle: 'CNC Precision Driveline',
    system: 'Drivetrain',
    summary: 'Full Sea-Doo drive shaft lineup spanning 451 mm to 642 mm with verified spline teeth and rotary ring positions, plus Yamaha clamping sleeve.',
    heroMetric: '451–642 mm · 18T / 22T / 28T',
    dialTelemetry: '457MM · 18T/18T · SEA-DOO',
    dialOrder: 1,
    orbitKey: 'drive-shaft',
    preferredCover: '/assets/products/271002072-b0ce97f2.webp',
  },
  {
    slug: 'wear-ring',
    name: 'Wear Ring',
    subtitle: 'Jet Pump Clearance Sleeves',
    system: 'Propulsion',
    summary: 'Composite, ribbed, and Yamaha 155 mm stainless steel wear rings engineered for tight impeller clearance and consistent thrust.',
    heroMetric: 'Composite & 155 mm Stainless',
    dialTelemetry: '155MM · COMPOSITE / SS',
    dialOrder: 2,
    orbitKey: 'wear-ring',
    preferredCover: '/assets/products/277001741-277002318-49250a56.webp',
  },
  {
    slug: 'impeller-propeller',
    name: 'Impeller & Pump Rebuild',
    subtitle: 'Hydro Propulsion Core',
    system: 'Propulsion',
    summary: 'Stainless impellers, impeller shafts, and complete jet pump rebuilding kits for Sea-Doo and Yamaha WaveRunner applications.',
    heroMetric: '161 mm & OEM Pump Kits',
    dialTelemetry: '161MM · IMPELLER CORE',
    dialOrder: 3,
    orbitKey: 'impeller-propeller',
    preferredCover: '/assets/catalog/yamaha-impeller.webp',
  },
  {
    slug: 'carbon-ring-kit',
    name: 'Carbon Ring Kit',
    subtitle: 'Driveline Water Sealing',
    system: 'Sealing',
    summary: 'Carbon seal rings, bellows boots, stainless support rings, and complete 4-TEC repair assemblies built to stop hull water ingress.',
    heroMetric: '4-TEC Seal Assemblies',
    dialTelemetry: '295501204 / 295501206',
    dialOrder: 4,
    orbitKey: 'carbon-ring-kit',
    preferredCover: '/assets/products/295501206-6048b9dd.webp',
  },
  {
    slug: 'gear-unit-assy',
    name: 'Gear Unit Assembly',
    subtitle: '27-Roller One-Way Clutch',
    system: 'Drivetrain',
    summary: 'Yamaha supercharger & starter drive gear assemblies (6ET-17800-10) and clutch idler gear sets for GP1800 / FX-SHO / FZR / FZS.',
    heroMetric: '27-Roller · Yamaha 1.8L',
    dialTelemetry: '6ET-17800-10 · 27 ROLLER',
    dialOrder: 5,
    orbitKey: 'gear-unit-assy',
    preferredCover: '/assets/products/6et-17800-10-1f27cd8e.webp',
  },
  {
    slug: 'spark-plugs-ignition',
    name: 'Spark Plugs & Ignition',
    subtitle: 'Electrical & Starting',
    system: 'Engine & Electrical',
    summary: 'NGK CR9EB / DCPR8E / DCPR9E spark plugs, OEM-spec electric starters, ignition coil kits, camshaft sensors, and harnesses.',
    heroMetric: 'NGK · Starters · Sensors',
    dialTelemetry: 'CR9EB · DCPR8E · DCPR9E',
    dialOrder: 6,
    orbitKey: 'spark-plugs-ignition',
    preferredCover: '/assets/catalog/spark-dcpr9e.webp',
  },
  {
    slug: 'ibr-system',
    name: 'IBR Reverse System',
    subtitle: 'Intelligent Brake & Reverse',
    system: 'Body & Controls',
    summary: 'IBR actuator bridge gears, sliders, bellows boots, and both new & legacy reverse tracks for Sea-Doo brake and reverse modules.',
    heroMetric: 'Gears · Tracks · Bellows',
    dialTelemetry: 'IBR ACTUATOR · TRACKS',
    dialOrder: 7,
    orbitKey: 'ibr-system',
    preferredCover: '/assets/catalog/ibr-gear.webp',
  },
  {
    slug: 'gaskets-seals',
    name: 'Engine Gaskets & Seals',
    subtitle: 'Head, Intake & Exhaust',
    system: 'Sealing',
    summary: 'Multi-platform head gaskets, intake & exhaust manifold gaskets, water inlet seals, and valve stem seals for Sea-Doo, Yamaha, and Kawasaki.',
    heroMetric: 'Sea-Doo · Yamaha · Kawasaki',
    dialTelemetry: 'HEAD · INTAKE · EXHAUST',
    dialOrder: 8,
    preferredCover: '/assets/products/6bh-13645-00-00-b9749535.webp',
  },
  {
    slug: 'impeller-guards-sleeves',
    name: 'Guards & Protective Sleeves',
    subtitle: 'Driveline & Pump Protection',
    system: 'Propulsion',
    summary: 'Impeller guards, Spark & standard impeller protective sleeves, output sleeves, and PVC drive shaft fixators.',
    heroMetric: 'Guards · Output Sleeves',
    dialTelemetry: '420947573 · GUARDS',
    preferredCover: '/assets/products/420947573-d9c2d85f.webp',
  },
  {
    slug: 'oil-fuel-filters',
    name: 'Oil & Fuel Filtration',
    subtitle: 'Clean Lubrication & Fuel',
    system: 'Engine & Electrical',
    summary: 'OEM-grade oil filters for Sea-Doo & Kawasaki, inner/outer fuel pump filter meshes, fuel pump assemblies, and fuel level sensors.',
    heroMetric: 'Oil Filters · Fuel Pumps',
    dialTelemetry: '420956123 · 420956744',
    preferredCover: '/assets/catalog/oil-6123.webp',
  },
  {
    slug: 'hood-latch-hardware',
    name: 'Hood Latches & Locks',
    subtitle: 'Deck & Glovebox Hardware',
    system: 'Body & Controls',
    summary: 'Front hood latches, glovebox latches, and stainless spring lock assemblies for Sea-Doo hulls.',
    heroMetric: '4 Latch OEMs · Spring Lock',
    dialTelemetry: '264000133 · LATCHES',
    preferredCover: '/assets/products/264000133-3163b6a8.webp',
  },
  {
    slug: 'engine-mounts',
    name: 'Engine Mounts',
    subtitle: 'Vibration Isolation',
    system: 'Drivetrain',
    summary: 'Heavy-duty rubber & steel engine mount blocks across Yamaha 67X-44517-10 series revisions.',
    heroMetric: '67X-44517-10 Series',
    dialTelemetry: '67X-44517-10 · YAMAHA',
    preferredCover: '/assets/products/67x-44517-10-00-bb0402ca.webp',
  },
  {
    slug: 'engine-internals',
    name: 'Yamaha 1.8L Engine Internals',
    subtitle: 'Valvetrain & Bottom End',
    system: 'Engine & Electrical',
    summary: 'Crankshaft main & rod bearings, race-series intake & exhaust valves, STD piston ring sets, and connecting rod bolts for Yamaha 1.8L.',
    heroMetric: 'Bearings · Valves · Rings',
    dialTelemetry: '6S5 SERIES · 1.8L',
  },
  {
    slug: 'mirror-body-trim',
    name: 'Body Trim & Fasteners',
    subtitle: 'Exterior & Deck Fittings',
    system: 'Body & Controls',
    summary: 'LH/RH rear view mirror covers, speaker grilles, service covers, plastic retainer clips, screws, stud connectors, and zinc anodes.',
    heroMetric: 'Mirrors · Covers · Clips',
    dialTelemetry: '269502427 · DECK TRIM',
    preferredCover: '/assets/catalog/mirror-lh.webp',
  },
  {
    slug: 'controls-grips',
    name: 'Handlebar Grips & Throttle',
    subtitle: 'Rider Interface',
    system: 'Body & Controls',
    summary: 'Ergonomic Sea-Doo handlebar grip sets and Yamaha 1.8L throttle body assemblies (6ET-13750-01).',
    heroMetric: 'Grips · Throttle Body',
    dialTelemetry: '6ET-13750-01 · GRIPS',
    preferredCover: '/assets/catalog/throttle-body.webp',
  },
  {
    slug: 'service-tools',
    name: 'Service & Removal Tools',
    subtitle: 'Workshop Specialty Tools',
    system: 'Tools',
    summary: 'Dedicated Yamaha impeller removal and drive shaft removal workshop tools for fast maintenance.',
    heroMetric: 'Impeller & Shaft Tools',
    dialTelemetry: 'YAMAHA WORKSHOP TOOLS',
    preferredCover: '/assets/catalog/impeller-tool.webp',
  },
];

function classifyFamilySlug(product: Product): string {
  const n = `${product.name} ${product.sourceName || ''}`.toLowerCase();
  const cat = product.category;

  if (/drive\s*shaft|传动轴/.test(n)) return 'drive-shaft';
  if (/wear\s*ring|耐磨环|耐磨圈/.test(n) || cat === 'Wear Ring') return 'wear-ring';
  if (/carbon\s*ring|carbons\s*rings|碳素环|bellow\s*boot\s*&\s*bearing/.test(n)) return 'carbon-ring-kit';
  if (/gear\s*unit|clutch\s*idler\s*gear|齿轮装置/.test(n) || cat === 'Gear Unit Assy') return 'gear-unit-assy';
  if (/removal\s*tool|拆装工具/.test(n)) return 'service-tools';
  if (/\bibr\b|reverse\s*(gear\s*)?track|bellows|波纹管/.test(n)) return 'ibr-system';
  if (/impeller\s*guard|protective\s*sleeve|output\s*sleeve|fixator|保护罩|保护套|输出套筒/.test(n))
    return 'impeller-guards-sleeves';
  if (/impeller|lmpeller|propeller|jet\s*pump\s*repair|jet\s*pump\s*rebuilding|叶轮|喷泵/.test(n))
    return 'impeller-propeller';
  if (/gasket|valve\s*stem\s*seal|密封垫|垫片/.test(n) || cat === 'Gaskets & Sealing') return 'gaskets-seals';
  if (/oil\s*filter|fuel\s*pump|gasoline|filter\s*cotton|滤清器|过滤棉|汽油/.test(n)) return 'oil-fuel-filters';
  if (/spark\s*plug|starter|ignition\s*coil|camshaft|wiring\s*harness|火花塞/.test(n)) return 'spark-plugs-ignition';
  if (/hood\s*latch|spring\s*lock|锁扣|弹簧锁/.test(n)) return 'hood-latch-hardware';
  if (/engine\s*mount|mount\s*rubber|机脚/.test(n)) return 'engine-mounts';
  if (/crankshaft|exhaust\s*valve|intake\s*valve|piston\s*ring|connecting\s*rod|rod\s*bearing|main\s*bearing/.test(n))
    return 'engine-internals';
  if (/handle\s*grip|handlebar\s*grip|throttle\s*body|握把|节气门/.test(n)) return 'controls-grips';
  return 'mirror-body-trim';
}

function cleanVariantLabel(product: Product, familySlug: string): string {
  const oem = hasOEM(product) ? product.reference : '';
  const spec = verifiedSpecsByOem[oem];
  if (familySlug === 'drive-shaft' && spec?.overallLength) {
    return `${spec.overallLength} · ${spec.headTeeth}/${spec.tailTeeth}`;
  }
  if (familySlug === 'wear-ring' && spec?.sizeBadge) {
    return spec.sizeBadge;
  }
  if (product.name.length <= 42) return product.name;
  // Clean verbose Alibaba SEO titles into concise engineering labels
  const cleaned = product.name
    .replace(/Jet Ski Parts|Personal Watercraft|for Ocean Waters|for Surfing|Pure Original Factory|High Speed Water Racing|Fiberglass Hull/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length > 48 ? `${cleaned.slice(0, 45).trim()}…` : cleaned;
}

function extractPrimaryOem(product: Product): { oem: string; hasOem: boolean } {
  if (hasOEM(product)) {
    // Some Alibaba entries store "2019-2021 | 271001934 | 271002059"
    const parts = product.reference.split('|').map((s) => s.trim());
    const realOem = parts.find((part) => !/^\d{4}-\d{4}$/.test(part) && part.length >= 6);
    if (realOem) return { oem: realOem, hasOem: true };
    return { oem: product.reference.trim(), hasOem: true };
  }
  // Try extracting an embedded OEM from Alibaba title
  const m = product.name.match(/\b(6[A-Z0-9]{2}-[A-Z0-9]{5}-[A-Z0-9]{2}(?:-[A-Z0-9]{2})?|27\d{7}|26\d{7}|29\d{7}|42\d{7}|71\d{7}|110\d{2}-\d{4})\b/i);
  if (m) return { oem: m[1].toUpperCase(), hasOem: true };
  return { oem: '', hasOem: false };
}

function parseLeadingMillimeters(value?: string): number {
  if (!value) return Number.POSITIVE_INFINITY;
  const m = value.match(/(\d+(?:\.\d+)?)\s*mm/i);
  return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
}

let cachedFamilies: ProductFamily[] | null = null;
let cachedProductToFamily: Map<string, string> | null = null;

export function getAllFamilies(): ProductFamily[] {
  if (cachedFamilies) return cachedFamilies;

  const visible = (productsRaw as Product[]).filter(
    (p) => isVisibleProduct(p) && !EXCLUDED_BOAT_IDS.has(p.id)
  );

  // Map raw products into family buckets, prioritizing workbook/merged canonical items
  const buckets = new Map<string, Product[]>();
  const productToFamily = new Map<string, string>();

  for (const p of visible) {
    const slug = classifyFamilySlug(p);
    productToFamily.set(p.id, slug);
    productToFamily.set(p.slug, slug);
    const list = buckets.get(slug) || [];
    list.push(p);
    buckets.set(slug, list);
  }

  const families: ProductFamily[] = [];

  for (const def of FAMILY_DEFS) {
    const rawItems = buckets.get(def.slug) || [];
    if (!rawItems.length) continue;

    // Sort canonical local/merged/pdf records first, then alibaba-export
    const rank = (p: Product) =>
      p.provenance.source === 'merged' ? 0 : p.provenance.source === 'local-workbook' ? 1 : p.provenance.source === 'pdf-catalog' ? 2 : 3;
    rawItems.sort((a, b) => rank(a) - rank(b));

    // Deduplicate Alibaba duplicate listings that share the exact same normalized OEM as an already-included canonical record
    const seenOem = new Map<string, FamilyVariant>();
    const variants: FamilyVariant[] = [];

    for (const p of rawItems) {
      const { oem, hasOem: variantHasOem } = extractPrimaryOem(p);
      const oemKey = normalizeSearch(oem);
      const isAlibabaOnly = p.provenance.source === 'alibaba-export';

      // Check if an existing canonical variant already matches this OEM (including embedded referenceNumbers)
      const matchedExisting =
        (oemKey.length >= 6 && seenOem.get(oemKey)) ||
        (isAlibabaOnly
          ? (p.referenceNumbers || [])
              .map((r) => seenOem.get(normalizeSearch(r)))
              .find(Boolean)
          : undefined);

      if (matchedExisting && isAlibabaOnly) {
        // Enrich the canonical variant with Alibaba URL & extra image if missing, instead of duplicating card!
        if (!matchedExisting.alibabaUrl && p.alibabaUrl) {
          matchedExisting.alibabaUrl = p.alibabaUrl;
          matchedExisting.hasDirectAlibabaUrl = true;
        }
        if (!matchedExisting.images.length && p.images.length) {
          matchedExisting.images = [...p.images];
          matchedExisting.hasOwnImage = true;
        }
        continue;
      }

      const spec =
        (oem ? verifiedSpecsByOem[oem] : undefined) ||
        (p.catalogReferences || []).map((r) => verifiedSpecsByOem[r]).find(Boolean);

      const brand = isSupportedBrand(p.brand) ? p.brand! : 'Confirm fitment';
      const shortLabel = cleanVariantLabel(p, def.slug);
      const displayOem = variantHasOem ? `${oem}${p.referenceSuffix || ''}` : shortLabel;
      const images = p.images || [];

      const variant: FamilyVariant = {
        id: p.id,
        slug: p.slug,
        name: p.name,
        shortLabel,
        oem,
        hasOem: variantHasOem,
        displayOem,
        brand,
        images,
        hasOwnImage: images.length > 0,
        alibabaUrl: p.alibabaUrl,
        hasDirectAlibabaUrl: Boolean(p.alibabaUrl),
        legacyReferences: p.legacyReferences || [],
        catalogReferences: p.catalogReferences || [],
        catalogPages: p.catalogPages || [],
        catalogImageNote: p.catalogImageNote,
        spec,
        product: p,
      };

      variants.push(variant);
      if (oemKey.length >= 6 && !seenOem.has(oemKey)) seenOem.set(oemKey, variant);
      for (const r of p.referenceNumbers || []) {
        const rk = normalizeSearch(r);
        if (rk.length >= 6 && !seenOem.has(rk)) seenOem.set(rk, variant);
      }
    }

    // Sort dimensional families (e.g. Drive Shaft lengths) numerically so engineers can scan sizes in order
    if (variants.some((v) => Number.isFinite(parseLeadingMillimeters(v.spec?.overallLength)))) {
      variants.sort((a, b) => {
        const lenA = parseLeadingMillimeters(a.spec?.overallLength);
        const lenB = parseLeadingMillimeters(b.spec?.overallLength);
        if (lenA !== lenB) return lenA - lenB;
        return a.displayOem.localeCompare(b.displayOem);
      });
    }

    const brands = [...new Set(variants.map((v) => v.brand).filter(isSupportedBrand))];
    const coverImage =
      def.preferredCover ||
      variants.find((v) => v.images.length)?.images[0] ||
      '/assets/brand/speed-logo.webp';

    const searchBlob = [
      def.name,
      def.subtitle,
      def.system,
      ...brands,
      ...variants.map((v) => searchText(v.product)),
    ].join(' ');

    families.push({
      slug: def.slug,
      name: def.name,
      subtitle: def.subtitle,
      system: def.system,
      summary: def.summary,
      heroMetric: def.heroMetric,
      dialTelemetry: def.dialTelemetry,
      dialOrder: def.dialOrder,
      orbitKey: def.orbitKey,
      coverImage,
      brands: brands.length ? brands : ['Sea-Doo'],
      variants,
      searchBlob,
      hasCanonical2072: variants.some((v) => v.id === 'p-003'),
    });
  }

  cachedFamilies = families;
  cachedProductToFamily = productToFamily;
  return families;
}

export function getFamilyBySlug(slug: string): ProductFamily | undefined {
  return getAllFamilies().find((f) => f.slug === slug);
}

export function getFamilyForProduct(product: Product): ProductFamily | undefined {
  getAllFamilies();
  const familySlug = cachedProductToFamily?.get(product.id) || cachedProductToFamily?.get(product.slug);
  return familySlug ? getFamilyBySlug(familySlug) : undefined;
}

export function getDialFamilies(): ProductFamily[] {
  return getAllFamilies()
    .filter((f) => typeof f.dialOrder === 'number')
    .sort((a, b) => (a.dialOrder || 99) - (b.dialOrder || 99));
}

export function getOrbitFamilies(): ProductFamily[] {
  return getAllFamilies()
    .filter((f) => Boolean(f.orbitKey))
    .sort((a, b) => (a.dialOrder || 99) - (b.dialOrder || 99));
}
