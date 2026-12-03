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
}

export const UNIVERSE: StockEntry[] = [
  // EV and auto components
  { symbol: "SONACOMS", company: "Sona BLW (Sona Comstar)", sector: "EV & auto components", impact: "Tailwind", lever: "PLI Auto, EV push",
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
  { symbol: "UNOMINDA", company: "Uno Minda", sector: "EV & auto components", impact: "Tailwind", lever: "PLI Auto, EV push",
    why: "Switches, lighting and EV components; PLI Auto beneficiary with new EV parts plants." },
  { symbol: "M&M", company: "Mahindra & Mahindra", sector: "EV & auto components", impact: "Tailwind", lever: "PLI Auto (EV), import duty",
    why: "PLI-approved EV maker; high duties on imported cars protect its SUV and EV range." },
  { symbol: "TMPV", company: "Tata Motors Passenger Vehicles", sector: "EV & auto components", impact: "Mixed", lever: "PLI Auto (EV), EV import policy",
    why: "PLI-approved EV leader, but lower duties for foreign EV makers investing in India add competition." },
  { symbol: "OLAELEC", company: "Ola Electric", sector: "EV & auto components", impact: "Mixed", lever: "PLI ACC battery, PLI Auto",
    why: "Holds PLI awards for cells and scooters, but faces execution and demand problems." },
  { symbol: "EXIDEIND", company: "Exide Industries", sector: "Batteries & cells", impact: "Tailwind", lever: "PLI ACC battery",
    why: "Building a lithium-ion cell plant to supply locally made EV batteries." },
  { symbol: "ARE&M", company: "Amara Raja Energy & Mobility", sector: "Batteries & cells", impact: "Tailwind", lever: "PLI ACC battery",
    why: "Investing in a lithium-ion cell gigafactory in Telangana." },

  // Electronics manufacturing
  { symbol: "DIXON", company: "Dixon Technologies", sector: "Electronics manufacturing", impact: "Tailwind", lever: "PLI mobiles, ECMS",
    why: "Largest contract maker of phones and TVs in India; the clearest PLI beneficiary." },
  { symbol: "KAYNES", company: "Kaynes Technology", sector: "Electronics manufacturing", impact: "Tailwind", lever: "ECMS, ISM (OSAT)",
    why: "Electronics manufacturing services and an approved chip assembly (OSAT) plant in Gujarat." },
  { symbol: "SYRMA", company: "Syrma SGS Technology", sector: "Electronics manufacturing", impact: "Tailwind", lever: "ECMS, PLI IT hardware",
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
  { symbol: "CGPOWER", company: "CG Power and Industrial Solutions", sector: "Semiconductors", impact: "Tailwind", lever: "ISM (OSAT)",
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
  { symbol: "SAGARDEF", exchange: "Unlisted", company: "Sagar Defence Engineering", sector: "Defence", impact: "Tailwind", lever: "Defence indigenisation, iDEX",
    why: "Mumbai maker of unmanned boats, drones and autonomous systems for the armed forces. Not listed yet: it has filed for a ₹3,412 crore IPO on NSE and BSE." },
  { symbol: "IDEAFORGE", company: "ideaForge Technology", sector: "Defence", impact: "Mixed", lever: "Drone import ban, PLI drones",
    why: "Drone import ban protects it, but orders have been lumpy and competition is rising." },

  // Solar and renewables
  { symbol: "WAAREEENER", company: "Waaree Energies", sector: "Solar & renewables", impact: "Tailwind", lever: "ALMM, duty on imported modules, PLI solar",
    why: "Largest Indian module maker; local content rules shut out Chinese modules from many projects." },
  { symbol: "PREMIERENE", company: "Premier Energies", sector: "Solar & renewables", impact: "Tailwind", lever: "ALMM cells, PLI solar",
    why: "Integrated cell and module maker; gains as local content rules extend to cells." },
  { symbol: "BORORENEW", company: "Borosil Renewables", sector: "Solar & renewables", impact: "Tailwind", lever: "Anti-dumping duty",
    why: "Only Indian solar glass maker; protected by duties on Chinese and Vietnamese glass." },
  { symbol: "TATAPOWER", company: "Tata Power", sector: "Solar & renewables", impact: "Mixed", lever: "PLI solar, ALMM",
    why: "Own cell and module plant gains, but costlier local modules raise costs for its power projects." },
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
  { symbol: "HFCL", company: "HFCL", sector: "Telecom equipment", impact: "Tailwind", lever: "PLI telecom, trusted sources",
    why: "Optical fibre and 5G gear; trusted-source rules favour Indian vendors." },
  { symbol: "TEJASNET", company: "Tejas Networks", sector: "Telecom equipment", impact: "Tailwind", lever: "PLI telecom, BSNL 4G",
    why: "Supplied radio equipment for BSNL's indigenous 4G network." },

  // Railways
  { symbol: "TITAGARH", company: "Titagarh Rail Systems", sector: "Railways", impact: "Tailwind", lever: "Indigenous rolling stock",
    why: "Wagons, metro coaches and Vande Bharat trains made in India." },
  { symbol: "BEML", company: "BEML", sector: "Railways", impact: "Tailwind", lever: "Indigenous rolling stock, defence",
    why: "Metro cars, Vande Bharat sleeper coaches and defence vehicles." },

  // Chemicals
  { symbol: "SRF", company: "SRF", sector: "Specialty chemicals", impact: "Tailwind", lever: "China+1, anti-dumping duties",
    why: "Fluorochemicals and agrochemical intermediates that replace Chinese supply." },
  { symbol: "DEEPAKNTR", company: "Deepak Nitrite", sector: "Specialty chemicals", impact: "Tailwind", lever: "Import substitution",
    why: "Phenol and acetone made in India instead of imported." },
  { symbol: "NAVINFLUOR", company: "Navin Fluorine", sector: "Specialty chemicals", impact: "Tailwind", lever: "China+1",
    why: "Fluorine chemistry for global pharma and agrochemical clients diversifying from China." },

  // Metals
  { symbol: "TATASTEEL", company: "Tata Steel", sector: "Metals", impact: "Tailwind", lever: "Safeguard duty on steel imports",
    why: "Safeguard duty on cheap imported steel supports domestic prices." },
  { symbol: "JSWSTEEL", company: "JSW Steel", sector: "Metals", impact: "Tailwind", lever: "Safeguard duty on steel imports",
    why: "Safeguard duty on cheap imported steel supports domestic prices." },
  { symbol: "HINDALCO", company: "Hindalco Industries", sector: "Metals", impact: "Mixed", lever: "Import duties on aluminium",
    why: "Domestic aluminium producer; earnings move mostly with global metal prices.",
    tesla: { link: "Aluminium (Bloomberg supplier list)", exposure: "Negligible" } },
];
