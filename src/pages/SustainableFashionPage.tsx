import { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { Footer } from "@/components/layout/footer";
import { useTitle } from "@/lib/site";

type Tier = "budget" | "mid" | "premium" | "unchecked";
type Category = "sarees" | "women" | "men" | "kids" | "innerwear" | "fabric";

interface Entry {
  name: string;
  region: string;
  note: string;
  tier: Tier;
  category: Category;
  price?: string;
  url?: string;
  ig?: string;
  small?: boolean;
}

const TIERS: { key: Tier; label: string; range: string }[] = [
  { key: "budget", label: "Budget", range: "Typical piece under ₹2,000" },
  { key: "mid", label: "Mid-range", range: "₹2,000 – ₹6,000" },
  { key: "premium", label: "Premium", range: "Above ₹6,000" },
  { key: "unchecked", label: "Price not checked", range: "Mostly Instagram-only labels" },
];

const CATEGORIES: { key: Category; label: string; intro: string }[] = [
  {
    key: "sarees",
    label: "Sarees and Handloom",
    intro: "Weaver co-operatives, regional handloom labels and saree specialists. Most work in cotton; some also sell silk.",
  },
  {
    key: "women",
    label: "Women's Everyday Wear",
    intro: "Kurtas, dresses, tops and co-ords in cotton, khadi, linen and hemp.",
  },
  {
    key: "men",
    label: "Menswear",
    intro: "Shirts, kurtas, trousers and mundus in khadi, handloom cotton, linen and hemp.",
  },
  {
    key: "kids",
    label: "Children and Babies",
    intro: "Mostly GOTS-certified organic cotton, which also limits the dyes and chemicals that can be used.",
  },
  {
    key: "innerwear",
    label: "Innerwear",
    intro:
      "Nearly all bras and underwear, including organic cotton ranges, contain 5–10% elastane or Lycra for stretch. These brands keep it low and use organic cotton next to the skin. The tips under the list are the most reliable way to avoid plastic entirely.",
  },
  {
    key: "fabric",
    label: "Fabric by the Metre",
    intro: "For stitching your own clothes or working with a tailor.",
  },
];

const BASE_ENTRIES: Entry[] = [
  // Sarees and handloom
  { name: "Akashlina", region: "West Bengal", note: "Gamchha sarees, blouses and dresses, Jamdani, and Bandhni on handspun cotton. Sarees mostly ₹1,900 – ₹2,600.", tier: "mid", category: "sarees", url: "https://akashlinaonlinestudio.com" },
  { name: "Tantuja", region: "West Bengal", note: "The state handloom weavers' co-operative, founded in 1954. Jamdani, Tangail and Baluchari sarees, dhotis, lungis and towels.", tier: "budget", category: "sarees", url: "https://tantuja.in" },
  { name: "Biswa Bangla", region: "West Bengal", note: "State-run brand for Bengal crafts and handloom, with showrooms mainly in Kolkata.", tier: "mid", category: "sarees" },
  { name: "Bailou and Byloom", region: "Kolkata", note: "Designer handloom label working closely with Bengal weavers on new textures.", tier: "premium", category: "sarees" },
  { name: "APCO", region: "Andhra Pradesh", note: "State handloom co-operative covering Mangalagiri, Venkatagiri, Uppada, Pochampally and more. Very good value.", tier: "budget", category: "sarees" },
  { name: "Lepakshi", region: "Andhra Pradesh", note: "State handicrafts emporium with handloom sarees and Kalamkari.", tier: "budget", category: "sarees" },
  { name: "TSCO", region: "Telangana", note: "State handloom co-operative for Pochampally ikat, Narayanpet cotton and Gadwal.", tier: "budget", category: "sarees", url: "https://tsco.telangana.gov.in" },
  { name: "Gadwal Weavers Society", region: "Telangana", note: "Gadwal, Pochampally and Narayanpet sarees, weaving since 1986.", tier: "mid", category: "sarees", url: "https://gadwalweaverssociety.in" },
  { name: "Weave Deccan", region: "Narayanpet, Telangana", note: "Label of a women weavers' co-operative, making Narayanpet weaves and shawls.", tier: "mid", category: "sarees" },
  { name: "Co-optex", region: "Tamil Nadu", note: "State handloom co-operative for cotton sarees, dhotis and fabric.", tier: "budget", category: "sarees", url: "https://www.cooptex.com" },
  { name: "Chettinad Thari", region: "Tamil Nadu", note: "Chettinad cotton, silk-cotton and Madurai Sungudi sarees from Tamil Nadu weavers.", tier: "mid", category: "sarees", url: "https://chettinadthari.com" },
  { name: "Weavemaya", region: "Tamil Nadu", note: "Kanchi cotton sarees sourced from South Indian master weavers.", tier: "mid", category: "sarees", url: "https://weavemaya.com" },
  { name: "Rithu Looms", region: "Kerala", note: "Kuthampully and Balaramapuram kasavu set sarees and set mundu.", tier: "budget", category: "sarees", url: "https://rithulooms.com" },
  { name: "Keraloom", region: "Kerala", note: "Kasavu sarees, mundus and Kuthampully handloom.", tier: "budget", category: "sarees", url: "https://keraloom.in" },
  { name: "Mrignayanee and Gurjari", region: "Madhya Pradesh and Gujarat", note: "State emporia for Chanderi, Maheshwari and Gujarat handloom.", tier: "budget", category: "sarees" },
  { name: "Go Swadeshi", region: "Online, pan-India", note: "Handloom sarees bought from weavers, sorted by state.", tier: "mid", category: "sarees", url: "https://goswadeshi.in" },
  { name: "Loomfolks", region: "Online, pan-India", note: "Cotton, linen and Jamdani handloom sarees. Some silk too.", tier: "mid", category: "sarees", url: "https://www.loomfolks.com" },
  { name: "Suta", region: "Mumbai", note: "Cotton and mulmul sarees and dresses.", tier: "mid", category: "sarees", url: "https://www.suta.in" },
  { name: "Anavila", region: "Mumbai", note: "Handwoven linen sarees.", tier: "premium", category: "sarees", url: "https://www.anavila.com" },
  { name: "Raw Mango", region: "Delhi", note: "Designer handloom sarees, mainly silk and cotton.", tier: "premium", category: "sarees", url: "https://www.rawmango.com" },

  // Women's everyday wear
  { name: "Khadi India (KVIC stores)", region: "Pan-India", note: "Handspun cotton and silk at very affordable prices.", tier: "budget", category: "women", url: "https://www.khadiindia.gov.in" },
  { name: "Lokayan", region: "Online", note: "Handwoven and naturally dyed kurtas (indigo, Kalamkari, Ajrakh), often under ₹1,000.", tier: "budget", category: "women", url: "https://lokayan.in" },
  { name: "Okhai", region: "Gujarat", note: "Hand-crafted cotton made by rural women artisans.", tier: "budget", category: "women", url: "https://www.okhai.org" },
  { name: "Bunaai", region: "Jaipur", note: "Hand block-printed cotton kurtas and dresses.", tier: "budget", category: "women", url: "https://www.bunai.com" },
  { name: "Fabindia", region: "Pan-India", note: "The widest range of cotton and linen. A few lines are blended, so check the label.", tier: "mid", category: "women", url: "https://www.fabindia.com" },
  { name: "Anokhi", region: "Jaipur", note: "Hand block-printed cotton clothing. Sold only in its own stores and through stockists, not online in India.", tier: "mid", category: "women", url: "https://www.anokhi.com" },
  { name: "Jaypore", region: "Online", note: "Handloom clothing and textiles from across India.", tier: "mid", category: "women", url: "https://www.jaypore.com" },
  { name: "No Nasties", region: "Goa", note: "Organic, fair-trade cotton basics.", tier: "mid", category: "women", url: "https://www.nonasties.in" },
  { name: "Khara Kapas", region: "Delhi", note: "Over 90% pure cotton (mul, khadi, poplin), with the rest linen, Chanderi and Kota Doria. Made to order.", tier: "mid", category: "women", url: "https://kharakapas.com" },
  { name: "Terra Luna", region: "India", note: "Hand-woven khadi and organic linen clothing.", tier: "mid", category: "women", url: "https://www.terralunaindia.com" },
  { name: "The Summer House", region: "Bengaluru", note: "Natural-fabric everyday wear made in small batches.", tier: "mid", category: "women", url: "https://www.thesummerhouse.in" },
  { name: "B Label by BOHECO", region: "Mumbai", note: "Hemp and hemp-blend clothing.", tier: "mid", category: "women" },
  { name: "Unborn Studio", region: "India", note: "Handwoven organic cotton, much of it undyed.", tier: "mid", category: "women" },
  { name: "Doodlage", region: "Delhi", note: "Upcycled and zero-waste clothing. Check the fibre on each piece.", tier: "mid", category: "women", url: "https://www.doodlage.in" },
  { name: "Nicobar", region: "Delhi", note: "Natural-fibre everyday and resort wear.", tier: "premium", category: "women", url: "https://www.nicobar.com" },
  { name: "Grassroot by Anita Dongre", region: "Mumbai", note: "Handcrafted, artisan-made clothing.", tier: "premium", category: "women" },
  { name: "11.11 / CellDSGN", region: "Delhi", note: "Khadi denim, khadi cotton and kala cotton, traced from seed to stitch.", tier: "premium", category: "women", url: "https://11-11.in" },
  { name: "Karnam", region: "India", note: "Kala cotton, khadi and handloom silk.", tier: "premium", category: "women" },
  { name: "Tula", region: "Chennai", note: "Rain-fed organic desi cotton, handspun, handwoven and naturally dyed. Not-for-profit.", tier: "premium", category: "women" },
  { name: "Péro, Ka-Sha, Bodice", region: "Delhi and Pune", note: "Designer labels built on handloom and natural fabrics.", tier: "premium", category: "women" },

  // Menswear
  { name: "Khadi India (KVIC stores)", region: "Pan-India", note: "Khadi kurtas, shirts and pyjamas at low prices.", tier: "budget", category: "men", url: "https://www.khadiindia.gov.in" },
  { name: "Lokayan", region: "Online", note: "Handwoven indigo and block-printed kurtas, often under ₹1,000.", tier: "budget", category: "men", url: "https://lokayan.in" },
  { name: "Keraloom", region: "Kerala", note: "Handloom kasavu mundus and dhotis.", tier: "budget", category: "men", url: "https://keraloom.in" },
  { name: "Creaco", region: "India", note: "Shirts and trousers in hand-spun, hand-woven khadi cotton.", tier: "mid", category: "men", url: "https://www.creaco.in" },
  { name: "Fabindia", region: "Pan-India", note: "Cotton, linen and khadi shirts, kurtas and trousers.", tier: "mid", category: "men", url: "https://www.fabindia.com" },
  { name: "Earthy Route", region: "India", note: "Shirts in linen, handloom cotton and Tencel.", tier: "mid", category: "men" },
  { name: "Islands of Loom", region: "India", note: "Shirts in hemp, linen and organic cotton.", tier: "mid", category: "men" },
  { name: "Vasudhaa Vastrram", region: "India", note: "Organic cotton and linen with natural-dye block prints. Some bamboo, so check the label.", tier: "mid", category: "men" },
  { name: "Tamaksh", region: "India", note: "Semi-formal menswear in kala cotton and linen.", tier: "mid", category: "men" },
  { name: "Saphed", region: "India", note: "Handwoven linen shirts, shorts and loungewear.", tier: "mid", category: "men" },
  { name: "Loom & Things", region: "India", note: "Basics in khadi and handwoven cotton.", tier: "mid", category: "men" },
  { name: "With N", region: "India", note: "Made-to-order menswear in khadi cotton and mulberry silk.", tier: "premium", category: "men" },
  { name: "11.11 / CellDSGN", region: "Delhi", note: "Khadi denim and handwoven menswear.", tier: "premium", category: "men", url: "https://11-11.in" },

  // Children and babies
  { name: "Bodycare (organic range)", region: "India", note: "GOTS organic cotton vests, camisoles and boyshorts, from about ₹250 for two.", tier: "budget", category: "kids", url: "https://bodycareapparels.com/collections/organic-innerwear" },
  { name: "Tiaki", region: "India", note: "Innerwear for ages two to ten in GOTS organic cotton with natural colours.", tier: "budget", category: "kids", url: "https://www.tiakikids.com" },
  { name: "Greendigo", region: "Mumbai", note: "GOTS organic cotton clothing for children up to 12. Its website could not be reached in December 2026.", tier: "mid", category: "kids" },
  { name: "Mom & Zoey", region: "India", note: "GOTS organic cotton and linen for ages two to six, with azo-free dyes.", tier: "mid", category: "kids", url: "https://www.momandzoey.in" },
  { name: "Kiggle", region: "Kolkata", note: "Organic cotton basics for ages 0 to 6, with azo-free dyes.", tier: "mid", category: "kids" },
  { name: "Nino Bambino", region: "India", note: "Early GOTS-certified organic kidswear and babywear brand in India.", tier: "mid", category: "kids" },
  { name: "Berrytree", region: "India", note: "Organic cotton baby and kids clothing in GOTS-certified fabrics.", tier: "mid", category: "kids" },
  { name: "Keebee", region: "India", note: "GOTS organic cotton for newborns to five years.", tier: "mid", category: "kids", url: "https://www.keebee.in" },

  // Innerwear
  { name: "Inner Sense", region: "India", note: "Organic cotton bras and panties for women. Some pieces include bamboo and a little Lycra, so check each product.", tier: "mid", category: "innerwear", url: "https://innersense.co.in" },
  { name: "Tiaki", region: "India", note: "Children's vests and underwear in GOTS organic cotton.", tier: "budget", category: "innerwear", url: "https://www.tiakikids.com" },
  { name: "Bodycare (organic range)", region: "India", note: "Budget organic cotton vests, camisoles and boyshorts for children.", tier: "budget", category: "innerwear", url: "https://bodycareapparels.com/collections/organic-innerwear" },
  { name: "Khadi and handloom petticoats, slips and vests", region: "Khadi Bhavans and emporia", note: "No-stretch cotton pieces with drawstrings, which avoids elastic entirely.", tier: "budget", category: "innerwear" },

  // Fabric
  { name: "Khadi Gramodyog Bhavans", region: "Pan-India", note: "Usually the cheapest source of pure cotton, khadi and silk by the metre.", tier: "budget", category: "fabric" },
  { name: "Weaver co-operatives (Andhra Pradesh)", region: "Andhra Pradesh", note: "Mangalagiri, Venkatagiri and Uppada fabric bought directly is often cheapest.", tier: "budget", category: "fabric" },
  { name: "Malkha", region: "Telangana", note: "Naturally dyed, handwoven cotton made with a gentler spinning process, plus Ajrakh, Kalamkari and indigo.", tier: "budget", category: "fabric", url: "https://malkha.in" },
  { name: "iTokri", region: "Online, pan-India", note: "Handloom, Ajrakh and Kalamkari fabric from 500+ craft clusters. Ajrakh cotton about ₹580 – ₹1,290 a metre.", tier: "budget", category: "fabric", url: "https://www.itokri.com" },
  { name: "Gaatha", region: "Online", note: "Craft marketplace selling directly from named artisans, including natural-colour Ajrakh.", tier: "budget", category: "fabric", url: "https://shop.gaatha.com" },
  { name: "AvagataSara", region: "Online", note: "Natural-dye Ajrakh in pre-cut lengths and unstitched sets.", tier: "budget", category: "fabric", url: "https://avagatasara.com" },
  { name: "Fabriclore", region: "Online", note: "Large catalogue including cotton, linen and hemp. Use the natural-fibre filter, because it also sells synthetics.", tier: "mid", category: "fabric", url: "https://fabriclore.com" },
  { name: "Jaypore", region: "Online", note: "Handloom fabric by the metre.", tier: "mid", category: "fabric", url: "https://www.jaypore.com" },
  { name: "Linen Club", region: "Pan-India", note: "Pure linen fabric from Aditya Birla.", tier: "mid", category: "fabric", url: "https://www.linenclub.com" },
  { name: "BOHECO and Hemp Fabric Lab", region: "Mumbai", note: "Hemp fabric and yarn. Hemp Fabric Lab mainly serves designers, so ask about small orders.", tier: "mid", category: "fabric", url: "https://www.hempfabriclab.com" },
];

// Small and independent labels, many found through Instagram.
const SMALL_LABELS: Entry[] = [
  // Sarees and handloom
  { name: "Bel Phool by Sayantani", region: "Kolkata and Santiniketan", note: "Kantha, batik, Jamdani and Tangail sarees.", tier: "mid", category: "sarees", ig: "belphool" },
  { name: "Green Bengal Handloom", region: "West Bengal", note: "Cotton handloom and Jamdani sarees and fabric.", tier: "budget", category: "sarees", ig: "greenbengalhandloom" },
  { name: "WoodenTant", region: "West Bengal", note: "Tant and Jamdani sarees from weavers in Fulia, Shantipur and Dhaniakhali.", tier: "budget", category: "sarees", url: "https://www.woodentant.com" },
  { name: "Dheu", region: "Kolkata", note: "Tant, Dhakai Jamdani, Tussar, Baluchari and Kantha.", tier: "mid", category: "sarees", url: "https://www.dheu.in" },
  { name: "Gulmohar Calcutta", region: "Kolkata", note: "Jamdani weaving and Kantha with Bengal artisan clusters, in small batches.", tier: "mid", category: "sarees" },
  { name: "Tarina", region: "West Bengal and Odisha", note: "Run by a younger generation to bring Jamdani weavers to new buyers.", tier: "mid", category: "sarees" },
  { name: "Monri", region: "Kolkata", note: "Handwoven cotton sarees.", tier: "mid", category: "sarees", url: "https://monri.in", ig: "m_o_n_r_i_" },
  { name: "Rangvarsha Sarees", region: "Hyderabad", note: "Cotton and silk handloom sarees.", tier: "budget", category: "sarees", ig: "rangvarshahyd" },
  { name: "Jasmine Cotton Sarees", region: "South India", note: "Handwoven Narayanpet cotton sarees.", tier: "budget", category: "sarees", ig: "jasminecottonsarees" },
  { name: "Nerige", region: "Karnataka", note: "Cotton sarees with zari borders, checks and buttis.", tier: "mid", category: "sarees", url: "https://nerigestory.com", ig: "nerige.story" },
  { name: "Amrapali Boutique", region: "India", note: "Handloom cotton sarees.", tier: "mid", category: "sarees", url: "https://amrapaliboutique.in", ig: "amrapaliboutique" },
  { name: "Phutari", region: "India", note: "Mul cotton sarees in bright, playful prints.", tier: "mid", category: "sarees", url: "https://phutari.co.in", ig: "phutari.india" },
  { name: "Label Mavi", region: "India", note: "Handwoven sarees, blouses and ethnic wear, slowly made.", tier: "mid", category: "sarees", ig: "labelmavi" },
  { name: "Goan Parampara", region: "Goa", note: "Handwoven Kunbi sarees with natural dyes.", tier: "mid", category: "sarees", ig: "goanparampara" },
  { name: "Niram Neela", region: "India", note: "Heirloom handloom sarees and home linen.", tier: "mid", category: "sarees", ig: "niramneela" },
  { name: "Aavaran", region: "Rajasthan", note: "Sarees and clothing in natural-dye Dabu prints.", tier: "mid", category: "sarees" },
  { name: "Go Native, Via East, Yespoho", region: "Online", note: "Handwoven sarees from many regions, including Maheshwari, Mangalagiri, Jamdani and Pochampally.", tier: "mid", category: "sarees" },
  { name: "Label Advaya", region: "India", note: "Kanjeevaram-style sarees woven in khadi, tussar and linen.", tier: "premium", category: "sarees" },
  { name: "Tilfi Banaras", region: "Varanasi", note: "Banarasi handloom sarees.", tier: "premium", category: "sarees" },
  { name: "Ekaya, Swati And Sunaina, Vaishali S", region: "Varanasi and Delhi", note: "Luxury handloom sarees, mostly silk, a natural fibre.", tier: "premium", category: "sarees" },

  // Women's everyday wear
  { name: "DESI", region: "Heggodu, Karnataka", note: "Naturally dyed handwoven clothing made by a rural women's co-operative.", tier: "budget", category: "women", ig: "desi_trust" },
  { name: "SOL", region: "India", note: "Venkatagiri handloom cotton with hand embroidery, in small batches.", tier: "mid", category: "women", ig: "__sol.in" },
  { name: "Kalkal", region: "India", note: "Handwoven kurtas, sarees and dupattas.", tier: "mid", category: "women", ig: "kalkal.co.in" },
  { name: "Cotton Conscious", region: "Himalayan foothills", note: "Handwoven organic cotton, slowly made.", tier: "mid", category: "women", ig: "cottonconscious" },
  { name: "Shyama", region: "Thane, Maharashtra", note: "Handloom clothing with natural dyes.", tier: "mid", category: "women", ig: "shyamashop" },
  { name: "Akané Studio", region: "Mumbai", note: "Small-batch clothing and fabric hand-dyed with madder, flowers and leaves.", tier: "mid", category: "women", ig: "akane.studio" },
  { name: "Ilamra", region: "India", note: "Organic cotton, hand block-printed in indigo and madder.", tier: "mid", category: "women", url: "https://www.ilamra.com" },
  { name: "Maati by Neha Kabra", region: "Udaipur", note: "Handloom khadi, hand block-printing and natural dyes, in small batches.", tier: "mid", category: "women" },
  { name: "Krushnachuda", region: "India", note: "Dresses, sets, shirts and kimonos in handwoven, naturally dyed fabric.", tier: "mid", category: "women" },
  { name: "Adheera", region: "India", note: "Organic fabrics, hand stitching and natural dyes.", tier: "mid", category: "women" },
  { name: "Buna", region: "India", note: "Small-batch textiles, handwoven and naturally dyed, with artisans in Bengal, Rajasthan and Gujarat.", tier: "mid", category: "women" },
  { name: "Chidiyaa", region: "Gurgaon", note: "Handwoven and hand block-printed sarees and clothing with organic dyes.", tier: "mid", category: "women", url: "https://www.chidiyaa.com", ig: "chidiyaaonline" },
  { name: "Dressfolk", region: "India", note: "Chanderi, linen and cotton made with artisan communities.", tier: "mid", category: "women" },
  { name: "Boito", region: "Bengaluru", note: "Slow fashion woven with Odisha weavers.", tier: "mid", category: "women" },
  { name: "Sui", region: "India", note: "Upcycled clothing made with Bagru Textiles in Rajasthan.", tier: "mid", category: "women" },
  { name: "Kaanjj", region: "Online", note: "A curated shop for independent South Asian designers and makers.", tier: "mid", category: "women" },
  { name: "Urnam", region: "India", note: "Hand-embroidered clothing in cotton and cotton-linen, with no polyester. About ₹6,400 – ₹27,000.", tier: "premium", category: "women", url: "https://www.urnam.com" },
  { name: "Oshadi", region: "Tamil Nadu", note: "Grows its own organic cotton and indigo, then hand-spins and dyes it.", tier: "premium", category: "women" },
  { name: "Ekà", region: "Delhi", note: "Handwoven natural fibres with block prints and embroidery.", tier: "premium", category: "women" },
  { name: "Chola The Label", region: "Mumbai", note: "Minimal, limited-run clothing in organic cotton.", tier: "premium", category: "women" },
  { name: "Rouka", region: "Kochi", note: "Minimal clothing in traditional weaves made with artisans.", tier: "premium", category: "women" },
  { name: "Khadi and Co", region: "Designed in Denmark, woven in India", note: "Handwoven khadi clothing.", tier: "premium", category: "women", ig: "khadiandco" },

  // Menswear
  { name: "Harago", region: "India", note: "Menswear in handwoven and vintage textiles, Kantha and Sujni.", tier: "premium", category: "men" },

  // Children
  { name: "Orgaknit", region: "India", note: "Certified 100% organic cotton kidswear.", tier: "mid", category: "kids", ig: "orgaknit" },
  { name: "Mychoice Kids Wear", region: "Bengaluru", note: "100% organic cotton for babies and children up to six.", tier: "mid", category: "kids", ig: "mychoice_kids_wear" },
  { name: "Purecotz", region: "India", note: "GOTS and Fairtrade organic cotton for children, women and men.", tier: "mid", category: "kids", ig: "purecotz" },
];

const SMALL_EXISTING = new Set([
  "Akashlina", "Weave Deccan", "Lokayan", "Khara Kapas", "Terra Luna", "Unborn Studio", "Tula", "Karnam",
  "Creaco", "Islands of Loom", "Vasudhaa Vastrram", "Tamaksh", "Saphed", "Loom & Things", "With N",
  "Tiaki", "Kiggle", "Malkha", "Gaatha", "AvagataSara", "Chettinad Thari", "Bunaai",
]);

// Price levels come only from prices listed on each brand's own website (December 2026).
// Keys are "name" or "name|category". Anything not listed here shows as "Price not checked".
const PRICE_CHECKS: Record<string, { tier: Tier; price: string }> = {
  "Okhai": { tier: "mid", price: "Kurtas and sets ₹2,600 – ₹5,600" },
  "Bunaai": { tier: "mid", price: "Suits, co-ords and dresses ₹2,500 – ₹4,500" },
  "Lokayan|women": { tier: "budget", price: "₹725 – ₹3,500, most around ₹1,000. Silk Kantha sarees up to ₹9,600" },
  "Lokayan|men": { tier: "budget", price: "Kurtas around ₹700 – ₹1,000" },
  "Fabindia|women": { tier: "mid", price: "₹890 – ₹4,000" },
  "No Nasties": { tier: "mid", price: "₹3,200 – ₹9,000, typically about ₹4,500" },
  "Terra Luna": { tier: "mid", price: "₹2,750 for the one piece seen" },
  "The Summer House": { tier: "premium", price: "₹5,400 – ₹11,700, typically about ₹7,500" },
  "Doodlage": { tier: "premium", price: "₹6,650 – ₹15,300 on sale" },
  "11.11 / CellDSGN|women": { tier: "premium", price: "₹18,900 – ₹79,000" },
  "Suta": { tier: "mid", price: "Sarees ₹4,000 – ₹6,900, typically about ₹5,000" },
  "Anavila": { tier: "premium", price: "Sarees ₹14,500 – ₹1,25,000" },
  "Tantuja": { tier: "mid", price: "Sarees ₹1,100 – ₹21,000. Cotton at the lower end, silk at the upper" },
  "Rithu Looms": { tier: "budget", price: "₹1,475 for the one saree seen" },
  "Keraloom|men": { tier: "budget", price: "Mundus ₹650 – ₹3,000" },
  "Gadwal Weavers Society": { tier: "premium", price: "Sarees ₹7,300 – ₹43,000, mostly silk" },
  "Dheu": { tier: "premium", price: "Sarees ₹2,250 – ₹43,000, typically about ₹7,000" },
  "Monri": { tier: "mid", price: "Sarees and blouses ₹2,000 – ₹4,200" },
  "Nerige": { tier: "mid", price: "Sarees ₹3,200 – ₹13,000, typically about ₹4,300" },
  "Amrapali Boutique": { tier: "mid", price: "Sarees ₹3,700 – ₹12,500, typically about ₹5,000" },
  "Phutari": { tier: "mid", price: "Co-ords and dresses ₹2,550 – ₹3,400" },
  "Ilamra": { tier: "premium", price: "Dresses ₹3,250 – ₹7,400, typically about ₹6,000" },
  "Chidiyaa": { tier: "mid", price: "Dresses ₹2,150 – ₹2,950. Sarees ₹3,700 – ₹12,000" },
  "Creaco": { tier: "budget", price: "Shirts ₹1,800 – ₹2,800" },
  "Go Swadeshi": { tier: "premium", price: "Sarees ₹5,100 – ₹18,200. Kurta sets ₹2,000 – ₹2,500" },
  "Loomfolks": { tier: "mid", price: "Sarees ₹1,000 – ₹6,800, typically about ₹2,250" },
  "Akashlina": { tier: "mid", price: "Sarees ₹1,900 – ₹2,600. Blouses ₹1,400 – ₹1,900" },
  "Urnam": { tier: "premium", price: "₹6,400 – ₹27,400" },
  "Keebee": { tier: "budget", price: "₹250 – ₹3,250, typically about ₹1,200" },
  "Tiaki": { tier: "budget", price: "₹550 – ₹3,800 per set or pack" },
  "Inner Sense": { tier: "budget", price: "Bras ₹630 – ₹940 on sale" },
  "Khadi India (KVIC stores)": { tier: "budget", price: "Kurtas and bandis ₹800 – ₹1,800" },
  "Bodycare (organic range)": { tier: "budget", price: "About ₹250 for two vests" },
  "iTokri": { tier: "budget", price: "Ajrakh cotton ₹580 – ₹1,290 a metre" },
  "AvagataSara": { tier: "mid", price: "Unstitched sets ₹4,200 – ₹7,300" },
};

function withPrice(e: Entry): Entry {
  const check = PRICE_CHECKS[`${e.name}|${e.category}`] ?? PRICE_CHECKS[e.name];
  return check ? { ...e, tier: check.tier, price: check.price } : { ...e, tier: "unchecked", price: undefined };
}

const ENTRIES: Entry[] = [
  ...BASE_ENTRIES.map((e) => (SMALL_EXISTING.has(e.name) ? { ...e, small: true } : e)),
  ...SMALL_LABELS.map((e) => ({ ...e, small: true })),
].map(withPrice);

const PLASTIC_FREE_TIPS = [
  "Choose styles that need no stretch: cotton camisoles, slips, petticoats and vests, drawstring or tie-side underwear, and soft non-stretch cotton bralettes.",
  "Ask a tailor to stitch underwear from mulmul or soft cotton with a drawstring, or with natural rubber elastic sewn inside a cotton casing so that it does not touch the skin.",
  "Where some stretch is unavoidable, choose pieces where elastane is under 5% and sits only in the waistband, not in the whole fabric.",
  "For fewer chemicals, look for GOTS certification and azo-free or natural dyes, and wash new clothes once before wearing them.",
];

const LABELS: { mark: string; title: string; text: string }[] = [
  { mark: "Choose", title: "Natural fibres", text: "100% cotton, organic cotton, khadi, linen, hemp, wool, silk, and Tencel or lyocell." },
  { mark: "Be careful", title: "Viscose, rayon and bamboo", text: "Made from plants, so not plastic, but often produced with heavy chemical pollution." },
  { mark: "Avoid", title: "Synthetics", text: "Polyester (including recycled polyester), nylon, acrylic, elastane or spandex blends, poly-cotton and fleece." },
];

const HABITS = [
  "Wash synthetic clothes less often, in cold water, with full loads and short cycles.",
  "Use a Guppyfriend bag or a Cora Ball in the wash, or fit an external filter to the washing machine.",
  "Dry clothes on a line instead of in a tumble dryer.",
  "Mop with a damp cloth, vacuum regularly and keep rooms ventilated. Indoor dust is where most everyday exposure comes from.",
  "Keep the synthetic clothes you already own. Throwing them away wastes them and does not remove the fibres already around you.",
];

const TIER_LABEL: Record<Tier, string> = { budget: "Budget", mid: "Mid-range", premium: "Premium", unchecked: "Price not checked" };

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`text-sm px-3 py-1.5 border transition-colors ${
        active
          ? "bg-black text-white border-black dark:bg-white dark:text-black dark:border-white"
          : "border-black/20 dark:border-white/20 hover:border-black/60 dark:hover:border-white/60"
      }`}
    >
      {children}
    </button>
  );
}

function EntryCard({ entry }: { entry: Entry }) {
  return (
    <div className="p-5 border border-black/20 dark:border-white/20 flex flex-col">
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-medium">{entry.name}</h3>
        <span className="text-[11px] uppercase tracking-wide opacity-50 whitespace-nowrap">{TIER_LABEL[entry.tier]}</span>
      </div>
      <p className="text-xs opacity-50 mt-1">
        {entry.region}
        {entry.small && " · Small label"}
      </p>
      <p className="text-sm opacity-70 mt-2 flex-1">{entry.note}</p>
      {entry.price && <p className="text-xs mt-3 opacity-80">Prices seen: {entry.price}</p>}
      {(entry.url || entry.ig) && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {entry.url && (
            <a
              href={entry.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm underline underline-offset-4 opacity-70 hover:opacity-100 transition-opacity"
            >
              Website <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {entry.ig && (
            <a
              href={`https://www.instagram.com/${entry.ig}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm underline underline-offset-4 opacity-70 hover:opacity-100 transition-opacity"
            >
              @{entry.ig} <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export default function SustainableFashionPage() {
  useTitle("Sustainable Fashion and Fabric in India | Sri Nikitha T");
  const [category, setCategory] = useState<"all" | Category>("all");
  const [tier, setTier] = useState<"all" | Tier>("all");
  const [query, setQuery] = useState("");
  const [smallOnly, setSmallOnly] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENTRIES.filter(
      (e) =>
        (category === "all" || e.category === category) &&
        (tier === "all" || e.tier === tier) &&
        (!smallOnly || e.small) &&
        (!q || `${e.name} ${e.region} ${e.note} ${e.ig ?? ""}`.toLowerCase().includes(q)),
    );
  }, [category, tier, query, smallOnly]);

  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto px-6 py-20">
        <h1 className="text-3xl font-bold mb-2">Sustainable Fashion and Fabric in India</h1>
        <p className="text-sm opacity-60 mb-8">
          Handloom weavers, clothing labels and fabric sellers that work mainly with natural fibres, for women, men and
          children, at every price.
        </p>

        <p className="text-sm leading-relaxed opacity-80 mb-6 max-w-3xl">
          Most microplastic fibres in our homes and water come from synthetic fabrics such as polyester, nylon, acrylic and
          fleece, which shed fibres in the wash and into household dust. Natural fibres shed too, but they break down instead
          of persisting. Many brands that call themselves sustainable use recycled polyester, which reduces waste but still
          sheds microplastics. This list therefore favours brands built on cotton, khadi, linen, hemp, wool and silk.
        </p>
        <p className="text-xs opacity-60 mb-12">
          Price levels are based on the prices each brand listed on its own website in December 2026, mostly for women's
          clothing and sarees, and each card shows the range seen. Labels marked "Price not checked" sell mainly through
          Instagram or had no readable prices online. Check the label on each item, even from these brands.
          Small labels change quickly, so their Instagram pages are the best place to see current stock and prices.
        </p>

        <div className="space-y-4 mb-12">
          <div className="relative max-w-sm">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, state, weave or handle"
              aria-label="Search brands"
              className="w-full bg-transparent border border-black/20 dark:border-white/20 pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-black/60 dark:focus:border-white/60"
            />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <Chip active={category === "all"} onClick={() => setCategory("all")}>All categories</Chip>
            {CATEGORIES.map((c) => (
              <Chip key={c.key} active={category === c.key} onClick={() => setCategory(c.key)}>
                {c.label}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by price">
            <Chip active={tier === "all"} onClick={() => setTier("all")}>All prices</Chip>
            {TIERS.map((t) => (
              <Chip key={t.key} active={tier === t.key} onClick={() => setTier(t.key)}>
                {t.label} <span className="opacity-60">· {t.range}</span>
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by size">
            <Chip active={!smallOnly} onClick={() => setSmallOnly(false)}>All brands</Chip>
            <Chip active={smallOnly} onClick={() => setSmallOnly(true)}>Small and independent labels only</Chip>
          </div>
          <p className="text-xs opacity-60">
            Showing {visible.length} of {ENTRIES.length} listings
          </p>
        </div>

        <div className="space-y-16">
          {CATEGORIES.map((c) => {
            const items = visible.filter((e) => e.category === c.key);
            if (items.length === 0) return null;
            const order: Record<Tier, number> = { budget: 0, mid: 1, premium: 2, unchecked: 3 };
            items.sort((a, b) => order[a.tier] - order[b.tier]);
            return (
              <section key={c.key}>
                <h2 className="text-2xl font-bold">{c.label}</h2>
                <p className="text-sm opacity-60 mt-1 mb-6 max-w-3xl">{c.intro}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((e) => (
                    <EntryCard key={`${e.category}-${e.name}`} entry={e} />
                  ))}
                </div>
                {c.key === "innerwear" && (
                  <div className="mt-8">
                    <h3 className="font-medium mb-4">Getting to Fully Plastic-Free</h3>
                    <ul className="space-y-2 list-disc pl-5 text-sm opacity-80 max-w-3xl">
                      {PLASTIC_FREE_TIPS.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            );
          })}
          {visible.length === 0 && <p className="text-sm opacity-60">Nothing matches these filters.</p>}
        </div>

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
          <ul className="space-y-2 list-disc pl-5 text-sm opacity-80 max-w-3xl">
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
