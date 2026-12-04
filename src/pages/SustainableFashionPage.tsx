import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { useTitle } from "@/lib/site";

type Tier = "budget" | "mid" | "premium";
type Kind = "clothing" | "fabric";

interface Entry {
  name: string;
  note: string;
  tier: Tier;
  kind: Kind;
  url?: string;
}

const TIERS: { key: Tier; label: string; range: string }[] = [
  { key: "budget", label: "Budget", range: "About ₹300 – ₹1,500 per piece" },
  { key: "mid", label: "Mid-range", range: "About ₹1,500 – ₹5,000 per piece" },
  { key: "premium", label: "Premium", range: "₹5,000 and above per piece" },
];

const ENTRIES: Entry[] = [
  // Clothing: budget
  { name: "Khadi India (KVIC stores)", note: "Handspun cotton and silk at very affordable prices.", tier: "budget", kind: "clothing", url: "https://www.khadiindia.gov.in" },
  { name: "APCO and Lepakshi", note: "Andhra Pradesh state handloom emporia. Mangalagiri and Pochampally cottons are good value.", tier: "budget", kind: "clothing" },
  { name: "Co-optex", note: "Tamil Nadu handloom co-operative with cotton sarees, dhotis and fabric.", tier: "budget", kind: "clothing", url: "https://www.cooptex.com" },
  { name: "Mrignayanee and Gurjari", note: "Madhya Pradesh and Gujarat state emporia with handloom cotton and silk.", tier: "budget", kind: "clothing" },
  { name: "Okhai", note: "Hand-crafted cotton made by rural women artisans.", tier: "budget", kind: "clothing", url: "https://www.okhai.org" },
  { name: "Bunaai", note: "Hand block-printed cotton kurtas and dresses from Rajasthan.", tier: "budget", kind: "clothing", url: "https://www.bunaai.com" },

  // Clothing: mid-range
  { name: "Fabindia", note: "The widest range of everyday cotton and linen. A few lines are blended, so check the label.", tier: "mid", kind: "clothing", url: "https://www.fabindia.com" },
  { name: "Jaypore", note: "Handloom clothing and textiles from across India.", tier: "mid", kind: "clothing", url: "https://www.jaypore.com" },
  { name: "No Nasties", note: "Organic, fair-trade cotton basics.", tier: "mid", kind: "clothing", url: "https://www.nonasties.in" },
  { name: "Suta", note: "Cotton and mulmul sarees and dresses.", tier: "mid", kind: "clothing", url: "https://www.suta.in" },
  { name: "Khara Kapas", note: "Over 90% pure cotton (mul, khadi, poplin), with the rest linen, Chanderi and Kota Doria. Made to order.", tier: "mid", kind: "clothing", url: "https://kharakapas.com" },
  { name: "Doodlage", note: "Upcycled and zero-waste clothing. Check the fibre on each piece.", tier: "mid", kind: "clothing", url: "https://www.doodlage.in" },
  { name: "Greendigo", note: "GOTS-certified organic cotton for children up to 12.", tier: "mid", kind: "clothing", url: "https://www.greendigo.com" },

  // Clothing: premium
  { name: "Anavila", note: "Handwoven linen sarees.", tier: "premium", kind: "clothing", url: "https://www.anavila.com" },
  { name: "Nicobar", note: "Natural-fibre everyday and resort wear.", tier: "premium", kind: "clothing", url: "https://www.nicobar.com" },
  { name: "Grassroot by Anita Dongre", note: "Handcrafted, artisan-made clothing.", tier: "premium", kind: "clothing" },
  { name: "11.11 / CellDSGN", note: "Khadi denim, khadi cotton and kala cotton, traced from seed to stitch.", tier: "premium", kind: "clothing", url: "https://11-11.in" },
  { name: "Tula", note: "Rain-fed organic desi cotton, handspun, handwoven and naturally dyed. Not-for-profit, based in Chennai.", tier: "premium", kind: "clothing" },
  { name: "Péro, Ka-Sha, Bodice, Raw Mango", note: "Designer labels built on handloom and natural fabrics.", tier: "premium", kind: "clothing" },

  // Fabric: budget
  { name: "Khadi Gramodyog Bhavans", note: "Usually the cheapest source of pure cotton, khadi and silk by the metre.", tier: "budget", kind: "fabric" },
  { name: "Weaver co-operatives (Andhra Pradesh)", note: "Mangalagiri, Venkatagiri and Uppada fabric bought directly is often cheapest.", tier: "budget", kind: "fabric" },
  { name: "iTokri", note: "Online marketplace for handloom and hand block-printed fabric from weavers across India.", tier: "budget", kind: "fabric", url: "https://www.itokri.com" },

  // Fabric: mid-range
  { name: "Fabriclore", note: "Large online catalogue, including cotton, linen and hemp. Use the natural-fibre filter, because it also sells synthetics.", tier: "mid", kind: "fabric", url: "https://fabriclore.com" },
  { name: "Jaypore", note: "Handloom fabric by the metre.", tier: "mid", kind: "fabric", url: "https://www.jaypore.com" },
  { name: "Linen Club", note: "Pure linen fabric from Aditya Birla.", tier: "mid", kind: "fabric", url: "https://www.linenclub.com" },
  { name: "BOHECO and Hemp Fabric Lab", note: "Hemp fabric and yarn. Hemp Fabric Lab mainly serves designers, so ask about small orders.", tier: "mid", kind: "fabric", url: "https://www.hempfabriclab.com" },
];

const INNERWEAR: { name: string; note: string; url?: string }[] = [
  { name: "Inner Sense", note: "Organic cotton bras and panties for women. Some pieces include bamboo fibre and a small share of Lycra, so check each product.", url: "https://innersense.co.in" },
  { name: "Tiaki", note: "Innerwear for children aged two to ten in GOTS-certified organic cotton with natural colours.", url: "https://www.tiakikids.com" },
  { name: "Bodycare (organic range)", note: "Budget GOTS organic cotton vests, camisoles and boyshorts for children, from about ₹250 for a pack of two.", url: "https://bodycareapparels.com/collections/organic-innerwear" },
  { name: "Greendigo", note: "GOTS-certified organic cotton clothing for children up to 12.", url: "https://www.greendigo.com" },
  { name: "Kiggle", note: "Organic cotton basics for ages 0 to 6, with azo-free dyes." },
];

const PLASTIC_FREE_TIPS = [
  "Choose styles that need no stretch: cotton camisoles, slips, petticoats and vests, drawstring or tie-side underwear, and soft non-stretch cotton bralettes.",
  "Ask a tailor to stitch underwear from mulmul or soft cotton with a drawstring, or with natural rubber elastic sewn inside a cotton casing so that it does not touch the skin.",
  "Where some stretch is unavoidable, choose pieces where elastane is under 5% and sits only in the waistband, not in the whole fabric.",
  "For fewer chemicals, look for GOTS certification and azo-free or natural dyes, and wash new clothes once before wearing them.",
];

const LABELS: { mark: string; title: string; text: string }[] = [
  { mark: "Choose", title: "Natural fibres", text: "100% cotton, organic cotton, khadi, linen, hemp, wool, silk, and Tencel or lyocell." },
  { mark: "Be careful", title: "Viscose and rayon", text: "Made from plants, so not plastic, but often produced with heavy chemical pollution." },
  { mark: "Avoid", title: "Synthetics", text: "Polyester (including recycled polyester), nylon, acrylic, elastane or spandex blends, poly-cotton and fleece." },
];

const HABITS = [
  "Wash synthetic clothes less often, in cold water, with full loads and short cycles.",
  "Use a Guppyfriend bag or a Cora Ball in the wash, or fit an external filter to the washing machine.",
  "Dry clothes on a line instead of in a tumble dryer.",
  "Mop with a damp cloth, vacuum regularly and keep rooms ventilated. Indoor dust is where most everyday exposure comes from.",
  "Keep the synthetic clothes you already own. Throwing them away wastes them and does not remove the fibres already around you.",
];

const FILTERS: { key: "all" | Kind; label: string }[] = [
  { key: "all", label: "All" },
  { key: "clothing", label: "Clothing brands" },
  { key: "fabric", label: "Fabric sellers" },
];

function EntryCard({ entry }: { entry: Entry }) {
  return (
    <div className="p-5 border border-black/20 dark:border-white/20">
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-medium">{entry.name}</h3>
        <span className="text-[11px] uppercase tracking-wide opacity-50 whitespace-nowrap">
          {entry.kind === "fabric" ? "Fabric" : "Clothing"}
        </span>
      </div>
      <p className="text-sm opacity-70 mt-2">{entry.note}</p>
      {entry.url && (
        <a
          href={entry.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-sm underline underline-offset-4 opacity-70 hover:opacity-100 transition-opacity"
        >
          Visit <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}

export default function SustainableFashionPage() {
  useTitle("Sustainable Fashion and Fabric in India | Sri Nikitha T");
  const [filter, setFilter] = useState<"all" | Kind>("all");

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-6 py-20">
        <h1 className="text-3xl font-bold mb-2">Sustainable Fashion and Fabric in India</h1>
        <p className="text-sm opacity-60 mb-8">
          Clothing brands and fabric sellers that work mainly with natural fibres, grouped by price.
        </p>

        <p className="text-sm leading-relaxed opacity-80 mb-6">
          Most microplastic fibres in our homes and water come from synthetic fabrics such as polyester, nylon, acrylic and
          fleece, which shed fibres in the wash and into household dust. Natural fibres shed too, but they break down instead
          of persisting. Many brands that call themselves sustainable use recycled polyester, which reduces waste but still
          sheds microplastics. This list therefore favours brands built on cotton, khadi, linen, hemp, wool and silk.
        </p>
        <p className="text-xs opacity-60 mb-12">
          Prices are approximate and were last reviewed in December 2026. Check the label on each item, even from these brands.
        </p>

        <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label="Filter the list">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              aria-pressed={filter === f.key}
              className={`text-sm px-3 py-1.5 border transition-colors ${
                filter === f.key
                  ? "bg-black text-white border-black dark:bg-white dark:text-black dark:border-white"
                  : "border-black/20 dark:border-white/20 hover:border-black/60 dark:hover:border-white/60"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="space-y-12">
          {TIERS.map((tier) => {
            const items = ENTRIES.filter((e) => e.tier === tier.key && (filter === "all" || e.kind === filter));
            if (items.length === 0) return null;
            return (
              <section key={tier.key} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                <div className="md:col-span-1 md:sticky md:top-20">
                  <h2 className="text-2xl font-bold">{tier.label}</h2>
                  <p className="text-xs opacity-60 mt-1">{tier.range}</p>
                </div>
                <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {items.map((e) => (
                    <EntryCard key={`${e.kind}-${e.name}`} entry={e} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <section className="mt-16 pt-12 border-t border-black/10 dark:border-white/10">
          <h2 className="text-2xl font-bold mb-2">Innerwear for Women and Children</h2>
          <p className="text-sm leading-relaxed opacity-80 mb-6">
            Innerwear is the hardest category to keep free of plastic. Nearly all bras and underwear, including organic
            cotton ranges, contain 5–10% elastane or Lycra for stretch, and most elastic bands are synthetic. The brands
            below keep synthetic content low and use organic cotton next to the skin. For no plastic at all, the practices
            further down are the most reliable route.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {INNERWEAR.map((e) => (
              <EntryCard key={e.name} entry={{ ...e, tier: "mid", kind: "clothing" }} />
            ))}
          </div>
          <h3 className="font-medium mt-10 mb-4">Getting to Fully Plastic-Free</h3>
          <ul className="space-y-2 list-disc pl-5 text-sm opacity-80">
            {PLASTIC_FREE_TIPS.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        <section className="mt-16 pt-12 border-t border-black/10 dark:border-white/10">
          <h2 className="text-2xl font-bold mb-6">Reading the Label</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {LABELS.map((l) => (
              <div key={l.title} className="p-5 border border-black/20 dark:border-white/20">
                <p className="text-[11px] uppercase tracking-wide opacity-50">{l.mark}</p>
                <h3 className="font-medium mt-1">{l.title}</h3>
                <p className="text-sm opacity-70 mt-2">{l.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 pt-12 border-t border-black/10 dark:border-white/10">
          <h2 className="text-2xl font-bold mb-6">Reducing Microfibres from Clothes You Already Own</h2>
          <ul className="space-y-2 list-disc pl-5 text-sm opacity-80">
            {HABITS.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </section>
      </div>

      <Footer />
    </div>
  );
}
