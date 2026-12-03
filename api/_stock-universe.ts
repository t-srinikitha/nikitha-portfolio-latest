// Companies on the Make in India stock watch. Served only to visitors who
// have entered the password (see api/stock-check.ts).
//
// `impact` and `why` are editorial judgements from public reporting, not
// company disclosures. `tesla` marks the original Tesla supplier list.

export type Impact = "Tailwind" | "Mixed" | "Headwind";

export interface StockEntry {
  symbol: string; // exchange symbol: fetched as <symbol>.NS, or <symbol>.BO when exchange is BSE
  exchange?: "NSE" | "BSE" | "BSE SME" | "Unlisted"; // NSE when left out; Unlisted has no price
  company: string;
  sector: string;
  impact: Impact;
  lever: string; // the policy that touches it
  why: string;
  tesla?: { link: string; exposure: "High" | "Medium" | "Low" | "Negligible" | "None (buyer)" };
  evLayer?: EvLayer; // set for deep-tech companies in the EV supply chain
  ap?: string; // factory or project agreed with the Andhra Pradesh government, from news reports
  // Governance, legal or business problems from news reports. "high" is serious; "watch" is worth tracking.
  // Financial red flags (losses, debt, falling profits) are worked out from the data in stock-check.ts.
  news?: { level: "high" | "watch"; text: string }[];
  debtNote?: string; // context shown with a high-debt flag
}

// Layers of the EV supply chain, from raw materials to software.
export const EV_LAYERS = [
  "Battery materials",
  "Rare-earth magnets",
  "Cells & packs",
  "Motors & drivetrain",
  "Power electronics & chips",
  "Charging & software",
  "EV makers (in-house tech)",
] as const;
export type EvLayer = (typeof EV_LAYERS)[number];

export const UNIVERSE: StockEntry[] = [
  // EV and auto components
  { symbol: "SONACOMS", news: [{ level: "watch", text: "Family dispute over control since chairman Sunjay Kapur died in June 2025; his will and the family trust that controls the company are contested in court." }], evLayer: "Motors & drivetrain", company: "Sona BLW (Sona Comstar)", sector: "EV & auto components", impact: "Tailwind", lever: "PLI Auto, EV push",
    why: "Driveline and EV motor maker approved under PLI Auto; called the largest Indian supplier to Tesla.",
    tesla: { link: "Differentials, driveline forgings", exposure: "High" } },
  { symbol: "VARROC", company: "Varroc Engineering", sector: "EV & auto components", impact: "Tailwind", lever: "PLI Auto, localisation",
    why: "Lighting and electronics supplier gaining from OEM localisation.",
    tesla: { link: "Small lamp for Model Y", exposure: "Medium" } },
  { symbol: "SANDHAR", company: "Sandhar Technologies", sector: "EV & auto components", impact: "Tailwind", lever: "Localisation",
    why: "Locks, mirrors and wiper systems; benefits as OEMs source more parts locally.",
    tesla: { link: "Wiper systems for Tesla's Mexico plant", exposure: "Medium" } },
  { symbol: "SUPRAJIT", company: "Suprajit Engineering", sector: "EV & auto components", impact: "Tailwind", lever: "Localisation, export",
    why: "Control cables; global supplier using India as a low-cost base.",
    tesla: { link: "Cables and control systems", exposure: "Low" } },
  { symbol: "MOTHERSON", company: "Samvardhana Motherson", sector: "EV & auto components", impact: "Tailwind", lever: "PLI Auto, localisation",
    why: "Largest Indian auto parts group; gains from wiring, mirrors and modules made locally.",
    tesla: { link: "Components via international arm since 2018", exposure: "Low" } },
  { symbol: "CIEINDIA", company: "CIE Automotive India", sector: "EV & auto components", impact: "Tailwind", lever: "Localisation, export",
    why: "Forgings and castings for domestic and export OEMs.",
    tesla: { link: "Named among exporters to Tesla", exposure: "Low" } },
  { symbol: "BOSCHLTD", company: "Bosch Ltd", sector: "EV & auto components", impact: "Mixed", lever: "PLI Auto",
    why: "Local manufacturing gains offset by its exposure to imported electronics and the shift away from diesel.",
    tesla: { link: "Listed in Bloomberg supplier database", exposure: "Negligible" } },
  { symbol: "UNOMINDA", evLayer: "Motors & drivetrain", company: "Uno Minda", sector: "EV & auto components", impact: "Tailwind", lever: "PLI Auto, EV push",
    why: "Switches, lighting and EV components; PLI Auto beneficiary with new EV parts plants." },
  { symbol: "M&M", debtNote: "mostly the borrowing of its lending arm, Mahindra Finance, which is normal for that business", company: "Mahindra & Mahindra", sector: "EV & auto components", impact: "Tailwind", lever: "PLI Auto (EV), import duty",
    why: "PLI-approved EV maker; high duties on imported cars protect its SUV and EV range." },
  { symbol: "TMPV", company: "Tata Motors Passenger Vehicles", sector: "EV & auto components", impact: "Mixed", lever: "PLI Auto (EV), EV import policy",
    why: "PLI-approved EV leader, but lower duties for foreign EV makers investing in India add competition." },
  { symbol: "OLAELEC", news: [{ level: "high", text: "Electric scooter market share fell from 22% (Apr 2025) to about 5% (Mar 2026); FY26 revenue halved." }, { level: "high", text: "Suppliers have filed insolvency petitions over unpaid dues; the company is contesting them." }, { level: "high", text: "Settled with SEBI over an April 2026 notice about its earlier disclosures." }, { level: "watch", text: "Downgraded by ICRA and Goldman Sachs, which say it may need to raise money within 12–18 months." }], evLayer: "Cells & packs", company: "Ola Electric", sector: "EV & auto components", impact: "Mixed", lever: "PLI ACC battery, PLI Auto",
    why: "Holds PLI awards for cells and scooters, but faces execution and demand problems." },
  { symbol: "ATHERENERG", evLayer: "EV makers (in-house tech)", company: "Ather Energy", sector: "EV & auto components", impact: "Tailwind", lever: "PM E-DRIVE, PLI Auto",
    why: "Electric scooter maker that designs its own battery packs, motor controllers and software in India." },
  { symbol: "EXICOM", evLayer: "Charging & software", company: "Exicom Tele-Systems", sector: "EV & auto components", impact: "Tailwind", lever: "PM E-DRIVE charging, localisation",
    why: "Makes EV chargers and battery systems in India; public charging subsidies favour local equipment." },
  { symbol: "KPITTECH", evLayer: "Charging & software", company: "KPIT Technologies", sector: "Engineering & IT services", impact: "Mixed", lever: "EV and software-defined vehicles",
    why: "Software for EV powertrains, battery management and vehicle electronics, mostly for global carmakers." },

  // EV battery materials
  { symbol: "NEOGEN", evLayer: "Battery materials", company: "Neogen Chemicals", sector: "Battery materials", impact: "Tailwind", lever: "PLI ACC battery, import substitution",
    why: "Building India's first large plant for lithium salts and electrolyte used in battery cells, now imported from China." },
  { symbol: "FLUOROCHEM", evLayer: "Battery materials", company: "Gujarat Fluorochemicals", sector: "Battery materials", impact: "Tailwind", lever: "PLI ACC battery, China+1",
    why: "Making battery chemicals (electrolyte salts, binders and LFP cathode material) through its EV arm." },
  { symbol: "HSCL", evLayer: "Battery materials", company: "Himadri Speciality Chemical", sector: "Battery materials", impact: "Tailwind", lever: "PLI ACC battery, import substitution",
    why: "Setting up LFP cathode and anode material plants for battery cells, a step now done almost entirely in China." },

  // Rare earths and magnets (EV motors use rare-earth permanent magnets, mostly imported from China)
  { symbol: "REMAGNET", exchange: "BSE", evLayer: "Rare-earth magnets", company: "Midwest Energy", sector: "Rare earths & magnets", impact: "Tailwind", lever: "Rare earth permanent magnet scheme (₹7,280 crore)",
    why: "Runs a ₹250 crore rare-earth magnet plant in Hyderabad; one of four companies chosen in 2026 under the government's magnet scheme." },
  { symbol: "GMDCLTD", company: "Gujarat Mineral Development Corp", sector: "Rare earths & magnets", impact: "Tailwind", lever: "Critical minerals mission",
    why: "State miner developing a rare-earth deposit at Ambadungar, Gujarat, to cut import dependence." },
  { symbol: "COALINDIA", company: "Coal India", sector: "Rare earths & magnets", impact: "Mixed", lever: "Rare earth permanent magnet scheme",
    why: "Chosen under the magnet scheme and expanding into critical minerals, but the magnet plant is tiny next to its coal business." },

  { symbol: "EXIDEIND", evLayer: "Cells & packs", company: "Exide Industries", sector: "Batteries & cells", impact: "Tailwind", lever: "PLI ACC battery",
    why: "Building a lithium-ion cell plant to supply locally made EV batteries." },
  { symbol: "ARE&M", evLayer: "Cells & packs", company: "Amara Raja Energy & Mobility", sector: "Batteries & cells", impact: "Tailwind", lever: "PLI ACC battery",
    why: "Investing in a lithium-ion cell gigafactory in Telangana." },

  // Electronics manufacturing
  { symbol: "DIXON", ap: "AIL Dixon Technologies signed a ₹450 crore investment at the CII Partnership Summit, Nov 2026.", company: "Dixon Technologies", sector: "Electronics manufacturing", impact: "Tailwind", lever: "PLI mobiles, ECMS",
    why: "Largest contract maker of phones and TVs in India; the clearest PLI beneficiary." },
  { symbol: "KAYNES", news: [{ level: "high", text: "Dec 2025: a Kotak report flagged gaps in its disclosure of deals with group companies; the stock fell 27% in six days." }, { level: "high", text: "Nov 2026: the auditor reportedly qualified its review of the latest results, and the stock fell 20% (single report, not confirmed in filings)." }], evLayer: "Power electronics & chips", company: "Kaynes Technology", sector: "Electronics manufacturing", impact: "Tailwind", lever: "ECMS, ISM (OSAT)",
    why: "Electronics manufacturing services and an approved chip assembly (OSAT) plant in Gujarat." },
  { symbol: "SYRMA", ap: "Plans a ₹1,800 crore printed circuit board and laminate plant at Naidupeta, Tirupati district.", company: "Syrma SGS Technology", sector: "Electronics manufacturing", impact: "Tailwind", lever: "ECMS, PLI IT hardware",
    why: "Contract electronics maker expanding into components under the component scheme." },
  { symbol: "AVALON", company: "Avalon Technologies", sector: "Electronics manufacturing", impact: "Tailwind", lever: "ECMS, China+1",
    why: "Box-build and cable assemblies for US and Indian clients moving supply out of China." },
  { symbol: "HIGHNESS", exchange: "BSE SME", company: "Highness Microelectronics", sector: "Electronics manufacturing", impact: "Tailwind", lever: "Electronics manufacturing push",
    why: "Small maker of digital imaging systems and PCB assemblies; listed on BSE SME in April 2026 at ₹120 a share." },
  { symbol: "CYIENTDLM", company: "Cyient DLM", sector: "Electronics manufacturing", impact: "Tailwind", lever: "Defence and aerospace electronics",
    why: "Builds electronics for aerospace and defence customers under offset and localisation rules." },
  { symbol: "AMBER", company: "Amber Enterprises", sector: "Electronics manufacturing", impact: "Tailwind", lever: "PLI white goods",
    why: "Contract maker of air conditioners and their parts; PLI white goods beneficiary." },
  { symbol: "PGEL", company: "PG Electroplast", sector: "Electronics manufacturing", impact: "Tailwind", lever: "PLI white goods",
    why: "Makes room ACs and washing machines for brands shifting to local production." },
  { symbol: "REDINGTON", company: "Redington", sector: "Electronics manufacturing", impact: "Headwind", lever: "Import substitution",
    why: "Distributes imported IT and phone hardware; local manufacturing shrinks the import channel." },

  // Semiconductors
  { symbol: "CGPOWER", evLayer: "Power electronics & chips", company: "CG Power and Industrial Solutions", sector: "Semiconductors", impact: "Tailwind", lever: "ISM (OSAT)",
    why: "Building a chip assembly and test plant in Sanand with Renesas under the India Semiconductor Mission." },
  { symbol: "MOSCHIP", company: "MosChip Technologies", sector: "Semiconductors", impact: "Tailwind", lever: "Design Linked Incentive",
    why: "Indian chip design house positioned for the design incentive scheme." },
  { symbol: "TATATECH", company: "Tata Technologies", sector: "Engineering & IT services", impact: "Mixed", lever: "Localisation",
    why: "Engineering services for auto OEMs; indirect exposure to domestic EV programmes.",
    tesla: { link: "Engineering services", exposure: "Low" } },
  { symbol: "TCS", company: "Tata Consultancy Services", sector: "Engineering & IT services", impact: "Mixed", lever: "Indirect",
    why: "Little direct link; on the list as a reported Tesla services vendor.",
    tesla: { link: "IT and engineering services", exposure: "Negligible" } },

  // Defence
  { symbol: "HAL", company: "Hindustan Aeronautics", sector: "Defence", impact: "Tailwind", lever: "Positive indigenisation lists",
    why: "Fighter jets and helicopters ordered from domestic makers instead of imports." },
  { symbol: "BEL", company: "Bharat Electronics", sector: "Defence", impact: "Tailwind", lever: "Positive indigenisation lists",
    why: "Radars, electronic warfare and communications systems reserved for Indian suppliers." },
  { symbol: "BDL", company: "Bharat Dynamics", sector: "Defence", impact: "Tailwind", lever: "Positive indigenisation lists",
    why: "Missile maker; domestic missile orders replace imports." },
  { symbol: "MAZDOCK", company: "Mazagon Dock Shipbuilders", sector: "Defence", impact: "Tailwind", lever: "Indigenous shipbuilding",
    why: "Builds submarines and destroyers for the Navy in India." },
  { symbol: "COCHINSHIP", company: "Cochin Shipyard", sector: "Defence", impact: "Tailwind", lever: "Indigenous shipbuilding",
    why: "Built the indigenous aircraft carrier; gains from shipbuilding support policies." },
  { symbol: "BHARATFORG", company: "Bharat Forge", sector: "Defence", impact: "Tailwind", lever: "Defence indigenisation, auto export",
    why: "Artillery and defence forgings plus auto parts exports.",
    tesla: { link: "Forged components", exposure: "Low" } },
  { symbol: "DATAPATTNS", company: "Data Patterns", sector: "Defence", impact: "Tailwind", lever: "Positive indigenisation lists",
    why: "Defence electronics and radar subsystems designed in India." },
  { symbol: "PARAS", company: "Paras Defence and Space", sector: "Defence", impact: "Tailwind", lever: "Positive indigenisation lists",
    why: "Optics, drones and anti-drone systems for domestic forces." },
  { symbol: "SOLARINDS", company: "Solar Industries", sector: "Defence", impact: "Tailwind", lever: "Defence indigenisation",
    why: "Explosives and munitions; domestic ammunition orders and exports." },
  { symbol: "ZENTEC", company: "Zen Technologies", sector: "Defence", impact: "Tailwind", lever: "Defence indigenisation",
    why: "Simulators and anti-drone systems developed in India." },
  { symbol: "SAGARDEF", ap: "Signed an MoU for a manufacturing facility at Juvvaladinne fishing harbour, Nellore district.", exchange: "Unlisted", company: "Sagar Defence Engineering", sector: "Defence", impact: "Tailwind", lever: "Defence indigenisation, iDEX",
    why: "Mumbai maker of unmanned boats, drones and autonomous systems for the armed forces. Not listed yet: it has filed for a ₹3,412 crore IPO on NSE and BSE." },
  { symbol: "IDEAFORGE", company: "ideaForge Technology", sector: "Defence", impact: "Mixed", lever: "Drone import ban, PLI drones",
    why: "Drone import ban protects it, but orders have been lumpy and competition is rising." },

  // Solar and renewables
  { symbol: "WAAREEENER", news: [{ level: "high", text: "June 2026: US customs ruled it evaded US anti-dumping duties by labelling cells from Vietnam and Malaysia as Indian; duty deposits up to 271% on affected products. Waaree is contesting it." }], ap: "Signed for a ₹10,000 crore investment (about 1,000 jobs) at the CII Partnership Summit, Visakhapatnam, Nov 2026.", company: "Waaree Energies", sector: "Solar & renewables", impact: "Tailwind", lever: "ALMM, duty on imported modules, PLI solar",
    why: "Largest Indian module maker; local content rules shut out Chinese modules from many projects." },
  { symbol: "PREMIERENE", company: "Premier Energies", sector: "Solar & renewables", impact: "Tailwind", lever: "ALMM cells, PLI solar",
    why: "Integrated cell and module maker; gains as local content rules extend to cells." },
  { symbol: "BORORENEW", company: "Borosil Renewables", sector: "Solar & renewables", impact: "Tailwind", lever: "Anti-dumping duty",
    why: "Only Indian solar glass maker; protected by duties on Chinese and Vietnamese glass." },
  { symbol: "TATAPOWER", company: "Tata Power", sector: "Solar & renewables", impact: "Mixed", lever: "PLI solar, ALMM",
    why: "Own cell and module plant gains, but costlier local modules raise costs for its power projects." },
  { symbol: "EMMVEE", company: "Emmvee Photovoltaic Power", sector: "Solar & renewables", impact: "Tailwind", lever: "ALMM List-II (cells), PLI solar",
    why: "Makes solar cells and modules in Karnataka; among the first cell makers on the government's approved list from June 2026." },
  { symbol: "VIKRAMSOLR", company: "Vikram Solar", sector: "Solar & renewables", impact: "Tailwind", lever: "ALMM, PLI solar",
    why: "Large module maker expanding into solar cells to meet the local cell rule." },
  { symbol: "WEBELSOLAR", company: "Websol Energy System", sector: "Solar & renewables", impact: "Tailwind", lever: "ALMM List-II (cells)",
    why: "Small solar cell and module maker in West Bengal, one of the few long-running Indian cell makers." },
  { symbol: "SUZLON", company: "Suzlon Energy", sector: "Solar & renewables", impact: "Tailwind", lever: "Local content in wind",
    why: "Wind turbine maker; local manufacturing rules favour domestic turbines." },
  { symbol: "INOXWIND", company: "Inox Wind", sector: "Solar & renewables", impact: "Tailwind", lever: "Local content in wind",
    why: "Wind turbine maker with locally made components." },
  { symbol: "INOXINDIA", company: "INOX India", sector: "Industrial equipment", impact: "Tailwind", lever: "Import substitution",
    why: "Cryogenic tanks and LNG equipment that replace imports. Kept from the original list as a watch item.",
    tesla: { link: "Not a supplier: Inox Group exec Siddharth Jain bought a Tesla", exposure: "None (buyer)" } },

  // Pharma
  { symbol: "DIVISLAB", company: "Divi's Laboratories", sector: "Pharma APIs", impact: "Tailwind", lever: "PLI bulk drugs, China+1",
    why: "Large API maker; buyers diversifying away from Chinese ingredients." },
  { symbol: "LAURUSLABS", company: "Laurus Labs", sector: "Pharma APIs", impact: "Tailwind", lever: "PLI bulk drugs",
    why: "API and contract manufacturing; PLI scheme for key starting materials." },
  { symbol: "AARTIDRUGS", company: "Aarti Drugs", sector: "Pharma APIs", impact: "Tailwind", lever: "PLI bulk drugs",
    why: "PLI-approved for key starting materials previously imported from China." },

  // Telecom
  { symbol: "HFCL", ap: "State investment board cleared a 1,000-acre defence facility in Andhra Pradesh (Sept 2025).", company: "HFCL", sector: "Telecom equipment", impact: "Tailwind", lever: "PLI telecom, trusted sources",
    why: "Optical fibre and 5G gear; trusted-source rules favour Indian vendors." },
  { symbol: "TEJASNET", company: "Tejas Networks", sector: "Telecom equipment", impact: "Tailwind", lever: "PLI telecom, BSNL 4G",
    why: "Supplied radio equipment for BSNL's indigenous 4G network." },

  // Railways
  { symbol: "TITAGARH", company: "Titagarh Rail Systems", sector: "Railways", impact: "Tailwind", lever: "Indigenous rolling stock",
    why: "Wagons, metro coaches and Vande Bharat trains made in India." },
  { symbol: "BEML", company: "BEML", sector: "Railways", impact: "Tailwind", lever: "Indigenous rolling stock, TBM import substitution",
    why: "Metro cars and high-speed trains: won a ₹5,400 crore order in Sept 2026 for Mumbai–Ahmedabad bullet train rolling stock. Also plans India's first indigenous tunnel boring machines after China curbed their export." },

  // Chemicals
  { symbol: "SRF", company: "SRF", sector: "Specialty chemicals", impact: "Tailwind", lever: "China+1, anti-dumping duties",
    why: "Fluorochemicals and agrochemical intermediates that replace Chinese supply." },
  { symbol: "DEEPAKNTR", company: "Deepak Nitrite", sector: "Specialty chemicals", impact: "Tailwind", lever: "Import substitution",
    why: "Phenol and acetone made in India instead of imported. Bought Trinseo's polycarbonate technology and German plant equipment ($52.5M) for a ₹5,000 crore polycarbonate plant at Dahej, due FY28." },
  { symbol: "NAVINFLUOR", company: "Navin Fluorine", sector: "Specialty chemicals", impact: "Tailwind", lever: "China+1",
    why: "Fluorine chemistry for global pharma and agrochemical clients diversifying from China." },

  // Metals
  // Large groups with Andhra Pradesh projects
  { symbol: "RELIANCE", company: "Reliance Industries", sector: "Conglomerates", impact: "Tailwind", lever: "PLI ACC battery, PLI solar",
    why: "Building solar module, cell and battery gigafactories under PLI, plus AI data centres.",
    ap: "₹1.08 lakh crore data centre in Visakhapatnam and a ₹51,000 crore solar and battery project in Sri Sathya Sai district (SIPB, May 2026); about ₹2.73 lakh crore committed in East Godavari at the CII summit, Nov 2026." },
  { symbol: "ADANIENT", news: [{ level: "watch", text: "US bribery case: settled with the SEC for $18M in May 2026 without admitting wrongdoing; the criminal case was dropped." }], company: "Adani Enterprises", sector: "Conglomerates", impact: "Mixed", lever: "PLI solar, data centres",
    why: "Owns Mundra Solar, India's largest approved solar cell capacity, inside a wider conglomerate.",
    ap: "Partner in the Google AI data centre in Visakhapatnam through AdaniConneX; named among large investors at the state board's Nov 2026 meeting." },
  { symbol: "LGEINDIA", company: "LG Electronics India", sector: "Electronics manufacturing", impact: "Tailwind", lever: "PLI white goods, localisation",
    why: "Consumer electronics maker deepening local production of ACs and components.",
    ap: "Investing ₹5,001 crore in a plant at Sri City; AC production due to start Dec 2026." },
  { symbol: "APOLLOTYRE", company: "Apollo Tyres", sector: "EV & auto components", impact: "Tailwind", lever: "Anti-dumping duty on Chinese tyres",
    why: "Tyre maker protected by duties on imported Chinese tyres.",
    ap: "₹6,100 crore expansion at Sri City approved by the state investment board, May 2026." },
  { symbol: "EICHERMOT", company: "Eicher Motors (Royal Enfield)", sector: "EV & auto components", impact: "Mixed", lever: "Localisation, exports",
    why: "Royal Enfield motorcycles; its EV brand and exports grow from an Indian base.",
    ap: "₹2,508 crore Royal Enfield plant in Tirupati district, about 9 lakh motorcycles a year (approved May 2026)." },
  { symbol: "CLEANMAX", company: "CleanMax Enviro Energy", sector: "Solar & renewables", impact: "Tailwind", lever: "Renewable energy for industry",
    why: "Supplies solar and wind power directly to companies and data centres.",
    ap: "Named among the major investors signing MoUs on day one of the CII summit, Nov 2026." },

  // Optics and precision plastics
  { symbol: "SHAILY", company: "Shaily Engineering Plastics", sector: "Optics & precision plastics", impact: "Tailwind", lever: "China+1, export manufacturing",
    why: "Precision injection-moulded plastic parts for global consumer, pharma and electronics brands moving supply out of China." },
  { symbol: "FIEMIND", company: "Fiem Industries", sector: "Optics & precision plastics", impact: "Tailwind", lever: "PLI Auto, localisation",
    why: "Automotive LED lamps and lighting; moulds its own plastic lenses and reflectors, mostly for two-wheelers." },
  { symbol: "LUMAXIND", company: "Lumax Industries", sector: "Optics & precision plastics", impact: "Tailwind", lever: "PLI Auto, localisation",
    why: "Car and two-wheeler headlamps and tail lamps, including the plastic optics inside them, made in India." },
  { symbol: "STLTECH", company: "Sterlite Technologies", sector: "Telecom equipment", impact: "Tailwind", lever: "PLI telecom, trusted sources",
    why: "Optical fibre and cable maker; demand from data centres and fibre networks, with Indian-made fibre favoured." },

  // Toys
  { symbol: "KVTOYS", exchange: "BSE", company: "K. V. Toys India", sector: "Toys", impact: "Tailwind", lever: "Toy quality control order, 70% import duty",
    why: "Contract maker of plastic and metal toys; quality rules and high duties since 2021 shut out cheap Chinese toys." },
  { symbol: "DOMS", company: "DOMS Industries", sector: "Toys", impact: "Tailwind", lever: "Toy quality control order, import duties",
    why: "Stationery and art supplies maker that also owns 30% of toy company ClapJoy; mostly a stationery business." },

  { symbol: "TATASTEEL", company: "Tata Steel", sector: "Metals", impact: "Tailwind", lever: "Safeguard duty on steel imports",
    why: "Safeguard duty on cheap imported steel supports domestic prices." },
  { symbol: "JSWSTEEL", company: "JSW Steel", sector: "Metals", impact: "Tailwind", lever: "Safeguard duty on steel imports",
    why: "Safeguard duty on cheap imported steel supports domestic prices." },
  { symbol: "HINDALCO", ap: "State order issued for an ₹880 crore expansion at the CII Partnership Summit, Nov 2026.", company: "Hindalco Industries", sector: "Metals", impact: "Mixed", lever: "Import duties on aluminium",
    why: "Domestic aluminium producer; earnings move mostly with global metal prices.",
    tesla: { link: "Aluminium (Bloomberg supplier list)", exposure: "Negligible" } },
];
