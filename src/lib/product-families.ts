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
    summary:
      'Full Sea-Doo drive shaft lineup from 451 mm to 642 mm with verified spline teeth and rotary-ring positions, every OEM revision grouped on one card, plus the drive shaft plug.',
    heroMetric: '17 shafts + plug · 451–642 mm',
    dialTelemetry: '457MM · 18T/18T · SEA-DOO',
    dialOrder: 1,
    orbitKey: 'drive-shaft',
    preferredCover: '/assets/products/shaft-2072-01.webp',
  },
  {
    slug: 'wear-ring',
    name: 'Wear Ring',
    subtitle: 'Jet Pump Clearance Sleeves',
    system: 'Propulsion',
    summary:
      'White, slotted, ribbed and colour-coded composite wear rings for Sea-Doo jet pumps, each grouped with its interchangeable OEM numbers.',
    heroMetric: '7 rings · Composite',
    dialTelemetry: '155MM · COMPOSITE',
    dialOrder: 2,
    orbitKey: 'wear-ring',
    preferredCover: '/assets/products/ring-1741-01.webp',
  },
  {
    slug: 'impeller',
    name: 'Impeller',
    subtitle: 'Stainless Hydro Propulsion',
    system: 'Propulsion',
    summary:
      'Stainless impellers sold as their own product line, kept separate from the shaft so buyers order exactly the half of the pump they need.',
    heroMetric: 'Yamaha 1.8L · 6S5-R1321',
    dialTelemetry: '6S5-R1321 · IMPELLER',
    dialOrder: 3,
    orbitKey: 'impeller',
    preferredCover: '/assets/products/yamaha-impeller-01.webp',
  },
  {
    slug: 'impeller-shaft',
    name: 'Impeller Shaft',
    subtitle: 'Pump Drive Core',
    system: 'Propulsion',
    summary:
      'Sea-Doo impeller shaft 267000388 with its bearing journal and threaded nose, held as its own line instead of being mixed into impellers.',
    heroMetric: '267000388 · 125.5 mm',
    dialTelemetry: '267000388 · SHAFT CORE',
  },
  {
    slug: 'impeller-housing',
    name: 'Impeller Housing',
    subtitle: 'Pump Volute & Wear Surface',
    system: 'Propulsion',
    summary:
      'Sea-Doo impeller housing carried under three interchangeable OEM numbers — the wear surface the whole jet pump package is built around.',
    heroMetric: '267000540 / 852 / 271002018',
    dialTelemetry: 'IMPELLER HOUSING',
  },
  {
    slug: 'jet-pump-kit',
    name: 'Jet Pump Repair Kit',
    subtitle: 'Full Pump Rebuild',
    system: 'Propulsion',
    summary:
      'Complete 130–300 jet pump rebuild kit with shaft, bearings and seals for a one-box pump refresh.',
    heroMetric: '130–300 Full Kit',
    dialTelemetry: 'JET PUMP REBUILD',
  },
  {
    slug: 'impeller-guards-sleeves',
    name: 'Guards & Protective Sleeves',
    subtitle: 'Driveline & Pump Protection',
    system: 'Propulsion',
    summary:
      'Impeller boot guards, dust covers and Spark protective sleeves, each bundled with every OEM number that identifies it.',
    heroMetric: '4 guards · 8 OEMs',
    dialTelemetry: '420947573 · GUARDS',
  },
  {
    slug: 'output-sleeve',
    name: 'Output Sleeve',
    subtitle: 'Transmission Output Coupling',
    system: 'Drivetrain',
    summary:
      'Sea-Doo output sleeve 420947573, the 18T / 69 mm coupling that transfers drive from the gearbox to the jet pump.',
    heroMetric: '18T · 69 mm',
    dialTelemetry: '420947573 · OUTPUT',
  },
  {
    slug: 'carbon-ring-seals',
    name: 'Carbon Ring & Driveline Seals',
    subtitle: 'Driveline Water Sealing',
    system: 'Sealing',
    summary:
      'Carbon seal rings, rotary rings, C-clips, O-rings and complete 4-TEC repair assemblies built to stop hull water ingress.',
    heroMetric: '10 seals · 4-TEC',
    dialTelemetry: '295501204 / 295501206',
    dialOrder: 4,
    orbitKey: 'carbon-ring-seals',
    preferredCover: '/assets/products/carbon-1206-01.webp',
  },
  {
    slug: 'gear-unit-assy',
    name: 'Gear Unit Assembly',
    subtitle: '27-Roller One-Way Clutch',
    system: 'Drivetrain',
    summary:
      'Yamaha 1.8L gear unit assembly (6ET-17800-10 family) with every digit revision of the OEM number on a single card.',
    heroMetric: '27-Roller · 6ET-17800-10',
    dialTelemetry: '6ET-17800-10 · 27 ROLLER',
    dialOrder: 5,
    orbitKey: 'gear-unit-assy',
    preferredCover: '/assets/products/gear-assembly-01.webp',
  },
  {
    slug: 'ignition-electrical',
    name: 'Spark Plugs & Ignition',
    subtitle: 'NGK Plugs & Starting',
    system: 'Engine & Electrical',
    summary:
      'NGK CR9EB / DCPR8E / DCPR9E / KR9EI plug sets and the start/stop switch, each mapped to every OEM number that cross-references it.',
    heroMetric: 'NGK plugs · Start/Stop Switch',
    dialTelemetry: 'CR9EB · DCPR8E · DCPR9E',
    dialOrder: 6,
    orbitKey: 'ignition-electrical',
    preferredCover: '/assets/products/spark-dcpr9e-01.webp',
  },
  {
    slug: 'ibr-system',
    name: 'IBR Reverse System',
    subtitle: 'Intelligent Brake & Reverse',
    system: 'Body & Controls',
    summary:
      'IBR actuator bridge gears, sliders, bellows boots and both new and legacy reverse tracks for Sea-Doo brake and reverse modules.',
    heroMetric: 'Gears · Tracks · Bellows',
    dialTelemetry: 'IBR ACTUATOR · TRACKS',
    dialOrder: 7,
    orbitKey: 'ibr-system',
    preferredCover: '/assets/products/ibr-gear-01.webp',
  },
  {
    slug: 'gaskets-seals',
    name: 'Engine Gaskets & Seals',
    subtitle: 'Head, Intake & Exhaust',
    system: 'Sealing',
    summary:
      'Sea-Doo and Yamaha head, intake-manifold, exhaust-manifold and water-inlet gaskets carried in the current catalog.',
    heroMetric: 'Sea-Doo · Yamaha',
    dialTelemetry: 'HEAD · INTAKE · EXHAUST',
    dialOrder: 8,
    preferredCover: '/assets/products/manifold-gasket-01.webp',
  },
  {
    slug: 'engine-mounts',
    name: 'Engine Mounts',
    subtitle: 'Vibration Isolation',
    system: 'Drivetrain',
    summary:
      'Yamaha 67X-44517-10 engine mount with its four catalog revisions (-00 / -5B / -8P / -94) grouped on one card.',
    heroMetric: '67X-44517-10 series',
    dialTelemetry: '67X-44517-10 · YAMAHA',
  },
  {
    slug: 'engine-internals',
    name: 'Engine Bearings & Internals',
    subtitle: 'Valvetrain & Bottom End',
    system: 'Engine & Electrical',
    summary:
      'Yamaha 1.8L housing bearing and the internal hardware carried in the current catalog.',
    heroMetric: '6S5-45332 Housing Bearing',
    dialTelemetry: '6S5 SERIES · 1.8L',
  },
  {
    slug: 'filtration',
    name: 'Oil & Fuel Filtration',
    subtitle: 'Clean Lubrication & Fuel',
    system: 'Engine & Electrical',
    summary:
      'Sea-Doo oil filters plus inner and outer fuel-pump filter meshes and the Yamaha panel air cleaner.',
    heroMetric: 'Oil · Fuel · Air',
    dialTelemetry: '420956123 · 420956744',
  },
  {
    slug: 'fuel-system',
    name: 'Fuel System',
    subtitle: 'Pump, Level & Delivery',
    system: 'Engine & Electrical',
    summary:
      'Sea-Doo fuel level sensor and Yamaha 6S5-13907 fuel pump components, split out of filtration so fuel hardware is easy to find.',
    heroMetric: 'Level Sensor · 6S5-13907',
    dialTelemetry: 'FUEL LEVEL · 6S5-13907',
  },
  {
    slug: 'body-hardware',
    name: 'Body Trim & Hardware',
    subtitle: 'Deck, Latch & Fasteners',
    system: 'Body & Controls',
    summary:
      'Hood and glove-box latches, mirror covers, speaker grilles, access caps, retainer clips, screws, studs, zinc anodes, plus ladders, covers, shocks, LinQ anchors and corner bumpers.',
    heroMetric: 'Latches · Trim · Accessories',
    dialTelemetry: '264000133 · LATCHES',
    preferredCover: '/assets/products/mirror-lh-01.webp',
  },
  {
    slug: 'controls-grips',
    name: 'Handlebar Grips & Controls',
    subtitle: 'Rider Interface',
    system: 'Body & Controls',
    summary: 'Sea-Doo handlebar grip set and Yamaha 1.8L throttle body assembly.',
    heroMetric: 'Grips · Throttle Body',
    dialTelemetry: '6ET-13750-01 · GRIPS',
    preferredCover: '/assets/products/throttle-body-01.webp',
  },
  {
    slug: 'tools',
    name: 'Service & Removal Tools',
    subtitle: 'Workshop Specialty Tools',
    system: 'Tools',
    summary:
      'Yamaha impeller and drive shaft removal tools plus the Sea-Doo tangled-object pliers for on-water recoveries.',
    heroMetric: 'Impeller · Shaft · Pliers',
    dialTelemetry: 'YAMAHA WORKSHOP TOOLS',
    preferredCover: '/assets/products/impeller-tool-01.webp',
  },
];

function classifyFamilySlug(product: Product): string {
  const n = `${product.name} ${product.sourceName || ''}`.toLowerCase();
  const cat = product.category;

  // 工具优先：'Impeller Removal Tool' / 'Drive Shaft Removal Tool' 不能被后面的叶轮、传动轴规则截走
  if (/removal\s*tool|disassembly|installation\s*and\s*removal|拆装工具|pliers|缠物钳/.test(n)) return 'tools';
  // 叶轮壳体、叶轮轴必须早于“叶轮”判断，避免叶轮和叶轮轴混在一起
  if (/impeller\s*housing|叶轮壳体/.test(n)) return 'impeller-housing';
  if (/impeller\s*shaft|叶轮轴/.test(n)) return 'impeller-shaft';
  if (/jet\s*pump\s*repair|pump\s*rebuild|泵体维修/.test(n)) return 'jet-pump-kit';
  if (/output\s*sleeve|输出套筒/.test(n)) return 'output-sleeve';
  if (/impeller\s*guard|protective\s*sleeve|dust\s*cover|保护罩|保护套/.test(n)) return 'impeller-guards-sleeves';
  if (/drive\s*shaft|传动轴/.test(n)) return 'drive-shaft';
  if (/impeller|lmpeller|propeller|叶轮/.test(n)) return 'impeller';
  if (/wear\s*ring|耐磨环|耐磨圈/.test(n) || cat === 'Wear Ring') return 'wear-ring';
  if (/carbons?\s*rings?|rotary\s*ring|c-?clip|o-?ring|bellow\s*boot|碳环|碳素环|旋转环|卡簧|型圈/.test(n))
    return 'carbon-ring-seals';
  if (/gear\s*unit|clutch\s*idler|齿轮装置/.test(n) || cat === 'Gear Unit Assy') return 'gear-unit-assy';
  if (/\bibr\b|reverse\s*track|bellows|波纹管|倒挡/.test(n)) return 'ibr-system';
  if (/gasket|valve\s*stem\s*seal|密封垫|垫片/.test(n) || cat === 'Gaskets & Sealing') return 'gaskets-seals';
  if (/oil\s*filter|fuel\s*pump\s*filter|air\s*cleaner|filter\s*cotton|滤清器|过滤棉|空滤/.test(n))
    return 'filtration';
  if (/fuel\s*pump|fuel\s*level|fuel\s*ass|gasoline|燃油泵|油位/.test(n)) return 'fuel-system';
  if (/spark\s*plug|starter|stop\s*[\/-]?\s*start|start\s*[\/-]?\s*stop|ignition\s*coil|camshaft|wiring\s*harness|火花塞|启停|启动按键/.test(n))
    return 'ignition-electrical';
  if (/engine\s*mount|mount\s*rubber|机脚/.test(n)) return 'engine-mounts';
  if (/bearing|valve|piston\s*ring|connecting\s*rod|crankshaft|轴瓦/.test(n)) return 'engine-internals';
  if (/handle\s*grip|handlebar\s*grip|throttle\s*body|握把|节气门/.test(n)) return 'controls-grips';
  return 'body-hardware';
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

      const brand = isSupportedBrand(p.brand) ? p.brand! : 'Sea-Doo';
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
