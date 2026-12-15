"use client";

import { useState } from "react";

// Last-hours revision: study each question that was asked in the Dec 2026 shifts together
// with its closest "twin" (its opposite or nearest variation), plus a one-line memory peg.
// Built on the user's own revision table, checked and extended with the topics in the
// memory-based papers of 14 Dec (Shifts 1 and 2) and 15 Dec (Shift 1). These are likely
// variations, not confirmed questions.

type Row = { asked: string; twist: string; remember: string };
type Section = { title: string; icon: string; rows: Row[]; pegs?: string[] };

const SECTIONS: Section[] = [
  {
    title: "Research Aptitude",
    icon: "🔬",
    rows: [
      { asked: "Negative skewness", twist: "Positive skewness", remember: "Negative: Mean < Median < Mode (tail left). Positive: Mode < Median < Mean (tail right). The mean is pulled towards the tail." },
      { asked: "Type I error", twist: "Type II error", remember: "Type I (α) = rejecting a TRUE null = false positive. Type II (β) = accepting a FALSE null = false negative." },
      { asked: "Null hypothesis", twist: "Alternative hypothesis", remember: "Null = no effect/difference. Alternative = an effect or difference exists. Both are statements about POPULATION parameters, not sample statistics." },
      { asked: "Snowball sampling", twist: "Stratified / systematic sampling", remember: "Non-probability: snowball, purposive, quota, convenience. Probability: simple random, systematic, stratified, cluster." },
      { asked: "Intrinsic case study", twist: "Instrumental case study", remember: "Intrinsic = the case itself is the interest. Instrumental = the case is a means to understand a broader issue. (Collective = several cases.) — Robert Stake." },
      { asked: "Research question", twist: "Hypothesis", remember: "A question asks; a hypothesis predicts a testable answer (a tentative statement of relationship between variables)." },
      { asked: "Research design", twist: "Research method", remember: "Design = the blueprint/plan for the whole study. Method = the tool for collecting data (survey, interview)." },
      { asked: "Problem → Literature review → Hypothesis", twist: "Data → Analysis → Report", remember: "Problem → Review → Hypothesis → Design → Data → Analysis → Conclusion/Report." },
      { asked: "Levels of measurement (NOIR)", twist: "Coefficient of variation", remember: "Nominal, Ordinal, Interval (no true zero, °C), Ratio (true zero, height). CV = SD ÷ mean × 100, unit-less; lower CV = more consistent." },
    ],
    pegs: ["Type I = punishing an innocent person (false positive).", "Type II = freeing a guilty person (false negative)."],
  },
  {
    title: "Teaching Aptitude",
    icon: "🍎",
    rows: [
      { asked: "Memory level of teaching", twist: "Understanding / Reflective level", remember: "Memory (Herbart) → Understanding (Morrison) → Reflective (Hunt). 'Analytical' is NOT a level — that was the 15 Dec trap." },
      { asked: "Dewey: learning by doing", twist: "Skinner / Piaget / Vygotsky", remember: "Dewey = experience; Skinner = operant conditioning; Piaget = cognitive stages; Vygotsky = ZPD and scaffolding; Bruner = discovery." },
      { asked: "Formative assessment", twist: "Summative assessment", remember: "Formative = during learning, feedback. Summative = end, grading/certification." },
      { asked: "Inquiry-based learning phases", twist: "Herbart's five steps", remember: "Inquiry: Orientation → Conceptualisation → Investigation → Conclusion → Discussion. Herbart: Preparation → Presentation → Association → Generalisation → Application." },
    ],
  },
  {
    title: "Logical Reasoning",
    icon: "🧠",
    rows: [
      { asked: "Nyāya syllogism", twist: "Aristotelian syllogism", remember: "Nyāya: 5 propositions (pratijñā, hetu, udāharaṇa, upanaya, nigamana), 3 terms. Aristotle: 3 propositions, 3 terms." },
      { asked: "Vyāpti", twist: "Pakṣa, hetu, sādhya", remember: "Hill (pakṣa, minor) has fire (sādhya, major) because of smoke (hetu, middle). Vyāpti = invariable concomitance of hetu with sādhya." },
      { asked: "Hasty generalisation", twist: "Fallacy of accident", remember: "Hasty (= converse accident): a few cases → all. Accident: a general rule → applied to an exceptional case." },
      { asked: "Composition", twist: "Division", remember: "Composition: parts → whole ('each brick is light, so the wall is light'). Division: whole → parts." },
      { asked: "Anekāntavāda", twist: "Syādvāda", remember: "Both Jain. Anekānta = reality is many-sided. Syādvāda = 'in some respect' — the sevenfold predication (saptabhaṅgī)." },
      { asked: "Deductive reasoning", twist: "Inductive reasoning", remember: "Deduction: certain, a proof if valid. Induction: at best probable. Validity belongs to arguments; truth to statements." },
      { asked: "Pratyakṣa / anumāna", twist: "Upamāna / anupalabdhi / arthāpatti / śabda", remember: "Perception, inference, comparison, non-apprehension (knowing an absence), postulation, testimony. Nyāya accepts 4; Bhāṭṭa Mīmāṃsā and Advaita accept 6." },
    ],
  },
  {
    title: "Communication",
    icon: "💬",
    rows: [
      { asked: "Shannon–Weaver model", twist: "Berlo's SMCR model", remember: "Shannon–Weaver (1949): linear, adds noise. Berlo (1960): Source, Message, Channel, Receiver — no feedback loop." },
      { asked: "Proxemics (space)", twist: "Kinesics (body movement)", remember: "Proxemics = space; kinesics = body; haptics = touch; chronemics = time; oculesics = eyes; paralanguage = tone/pitch." },
      { asked: "Semantic barrier", twist: "Psychological / physiological / cultural barrier", remember: "Semantic = meaning of words. Psychological = emotions, bias. Physiological = body (dyslexia, hearing). Cultural = language, values, customs." },
      { asked: "Entropy", twist: "Redundancy", remember: "Entropy = uncertainty/unpredictability in a message. Redundancy = predictability/repetition that guards against noise." },
      { asked: "Verbal communication", twist: "Non-verbal communication", remember: "Most meaning in face-to-face talk is carried non-verbally. Intrapersonal = within self; interpersonal = two people." },
    ],
  },
  {
    title: "ICT",
    icon: "💻",
    rows: [
      { asked: "RAM", twist: "ROM", remember: "RAM: volatile, read–write, current work. ROM: non-volatile, stores BIOS/firmware. ROM family: MROM, PROM, EPROM, EEPROM." },
      { asked: "Cache memory", twist: "Registers", remember: "Speed: Registers (inside CPU) > Cache > RAM > SSD/HDD. Cache holds frequently used data for the CPU." },
      { asked: "Volatile memory", twist: "Non-volatile memory", remember: "Volatile: SRAM, DRAM, cache. Non-volatile: ROM family, flash, SSD, HDD, optical." },
      { asked: "Class C IP address", twist: "Class A or B", remember: "A: 1–126, huge networks. B: 128–191, medium. C: 192–223, small (254 hosts). D: 224–239 multicast. E: 240–255 experimental. 127 = loopback." },
      { asked: "F5 (PowerPoint)", twist: "Shift + F5", remember: "F5 = slide show from the beginning. Shift + F5 = from the current slide." },
      { asked: "Ctrl + M (PowerPoint)", twist: "Ctrl + K", remember: "Ctrl + M = new slide. Ctrl + K = insert hyperlink." },
      { asked: "Clock speed", twist: "Multi-core processor", remember: "Clock speed (GHz) = cycles per second per core. Multi-core = several cores working in parallel." },
      { asked: "SMTP / POP3", twist: "IMAP / CC / BCC", remember: "SMTP sends; POP3 downloads; IMAP syncs on the server; CC = visible copy; BCC = hidden copy." },
      { asked: "PAN < LAN", twist: "MAN < WAN", remember: "Person → building → city → country/world." },
    ],
  },
  {
    title: "Maths & Data Interpretation",
    icon: "➗",
    rows: [
      { asked: "Pipes filling together", twist: "Pipes filling and emptying", remember: "Add rates: 1/a + 1/b. Emptying pipe: subtract its rate (1/a − 1/b). From (A+B+C) and (C+A): B = (A+B+C) − (C+A)." },
      { asked: "Finding an average", twist: "Removing or adding numbers", remember: "Always use totals: total = average × count. 15 Dec: 12 × 46 − 72 − 84 = 396; 13 × 48 = 624; added = 228 ÷ 3 = 76." },
      { asked: "Profit percentage", twist: "Discount percentage", remember: "Profit % on cost price; discount % on marked price. SP = MP × (1 − d) = CP × (1 + p)." },
      { asked: "Percentage of total", twist: "Finding the original total", remember: "If 71.42% (= 5/7) is a known number, total = number × 7/5. Learn 1/7 = 14.28%." },
      { asked: "Ratio of boys", twist: "Ratio of girls", remember: "Boys' share = boys ÷ (girls + boys). For 5:4 girls:boys → boys = 4/9, girls = 5/9." },
      { asked: "Speed", twist: "Time or distance", remember: "D = S × T. Speed falls to 3/5 → time becomes 5/3; the extra parts equal the delay." },
      { asked: "Ascending order", twist: "Descending order", remember: "Read the word twice. Compare fractions with 1/2, or by the 'missing piece'." },
      { asked: "Number series 10, 20, 31, ?, 56, 70", twist: "Letter series", remember: "Gaps +10, +11, +12, +13, +14 → 43. Letters: write A=1 … Z=26 on your rough sheet first." },
    ],
  },
  {
    title: "Higher Education",
    icon: "🎓",
    rows: [
      { asked: "National Knowledge Commission (2005–09, Sam Pitroda)", twist: "Yash Pal Committee (2009)", remember: "NKC → IRAHE (Independent Regulatory Authority for Higher Education). Yash Pal → NCHER (National Commission for Higher Education and Research)." },
      { asked: "SWAYAM credit limit", twist: "SWAYAM national coordinators", remember: "Up to 40% of a programme's courses in a semester via SWAYAM (UGC Regulations 2021). Coordinators include AICTE, NPTEL, UGC, CEC, IGNOU, NCERT, NIOS, IIM Bangalore, NITTTR." },
      { asked: "NEP 2020", twist: "NPE 1986 (revised 1992) / NPE 1968", remember: "NPE 1968 followed the Kothari Commission. NPE 1986 under Rajiv Gandhi; Programme of Action 1992. NEP 2020 replaced NPE 1986." },
      { asked: "GER target of 50%", twist: "Target year 2035", remember: "Higher education GER 50% by 2035. School (preschool–secondary) GER 100% by 2030. Don't swap them." },
      { asked: "NEP: three types of HEIs", twist: "Teacher education by 2030", remember: "Research-intensive universities → Teaching-intensive universities → Autonomous degree-granting colleges. Stand-alone teacher-education institutes → multidisciplinary by 2030." },
      { asked: "Nalanda (Kumaragupta I, 5th c.)", twist: "Vikramashila (Dharmapala, Pala, c. 800)", remember: "Takshashila (oldest) → Nalanda → Vikramashila. East to west: Vikramashila (Bhagalpur) → Nalanda → Takshashila (now in Pakistan)." },
      { asked: "UGC (1953; statutory 1956)", twist: "AICTE, NCTE, NAAC", remember: "AICTE 1945 (statutory 1987). NCTE 1973 (statutory 1993). NAAC 1994, Bengaluru (under UGC)." },
      { asked: "Radhakrishnan Commission (1948–49)", twist: "Kothari Commission (1964–66)", remember: "Radhakrishnan: rural universities, UGC-like body, 3-year degree. Kothari: 10+2+3, 6% of national income, three-language formula." },
    ],
  },
  {
    title: "People, Development & Environment",
    icon: "🌍",
    rows: [
      { asked: "World Environment Day (5 June)", twist: "Earth Day / Water Day / Ozone Day", remember: "Earth Day 22 April; World Water Day 22 March; Biodiversity 22 May; Ozone Day 16 Sept; Wildlife Day 3 March." },
      { asked: "Water Act amendment 2024", twist: "Air Act 1981 / Environment Protection Act 1986", remember: "Water Act 1974 set up pollution control boards at the CENTRAL and STATE levels (CPCB, SPCBs); the 2024 amendment decriminalised minor offences (penalties instead of jail)." },
      { asked: "Montreal Protocol (ozone)", twist: "Kyoto / Stockholm (POPs) / Basel / Ramsar", remember: "Montreal 1987 ozone; Kyoto 1997 GHG targets; Stockholm 2001 POPs; Basel 1989 hazardous waste; Ramsar 1971 wetlands." },
      { asked: "Wind energy", twist: "Solar / tidal energy", remember: "Renewable and pollution-free, but intermittent and site-specific; needs complex, high-maintenance machinery." },
    ],
  },
  {
    title: "Political Science Paper 2 (your subject)",
    icon: "🏛️",
    rows: [
      { asked: "Rawls: justice as fairness (1971)", twist: "Nozick: entitlement theory (1974)", remember: "Rawls: veil of ignorance, difference principle. Nozick: minimal state, Anarchy, State, and Utopia." },
      { asked: "Negative liberty", twist: "Positive liberty", remember: "Berlin, 'Two Concepts of Liberty' (1958). Negative = freedom from interference; positive = self-mastery." },
      { asked: "Hobbes", twist: "Locke / Rousseau", remember: "Hobbes: absolute sovereign, life 'nasty, brutish and short'. Locke: limited government, life-liberty-property. Rousseau: general will." },
      { asked: "Classical realism (Morgenthau)", twist: "Neo-realism (Waltz) / Neoliberalism (Keohane)", remember: "Morgenthau: human nature, six principles. Waltz: structure of the system (1979). Keohane: institutions and cooperation (After Hegemony, 1984)." },
      { asked: "Easton: systems approach", twist: "Almond: structural-functional", remember: "Easton: inputs → conversion → outputs → feedback; 'authoritative allocation of values'. Almond & Powell: functions and structures; political culture (with Verba)." },
      { asked: "Kesavananda Bharati (1973)", twist: "Minerva Mills (1980)", remember: "Kesavananda: basic structure. Minerva Mills: balance between Fundamental Rights and DPSP; limited amending power is itself basic structure." },
      { asked: "42nd Amendment (1976)", twist: "44th Amendment (1978)", remember: "42nd: 'mini-constitution', socialist/secular/integrity, Fundamental Duties. 44th: property removed from FRs (now Art. 300A), safeguards on Emergency." },
      { asked: "73rd Amendment (Panchayats)", twist: "74th Amendment (Municipalities)", remember: "73rd: Part IX, 11th Schedule, 29 subjects. 74th: Part IXA, 12th Schedule, 18 subjects. Both 1992, in force 1993." },
      { asked: "Article 356", twist: "S.R. Bommai (1994)", remember: "Bommai: President's Rule is subject to judicial review; majority must be tested on the floor of the House." },
      { asked: "Look East (1991)", twist: "Act East (2014)", remember: "Look East under Narasimha Rao; Act East under Modi (adds the Indo-Pacific, security)." },
      { asked: "Panchsheel (1954)", twist: "Gujral Doctrine (1996)", remember: "Panchsheel: India–China, five principles of peaceful coexistence. Gujral: non-reciprocity towards smaller neighbours (except Pakistan)." },
      { asked: "Weber: legal-rational authority", twist: "Traditional / charismatic authority", remember: "Bureaucracy rests on legal-rational authority. Charisma is routinised over time." },
      { asked: "New Public Administration (Minnowbrook 1968)", twist: "New Public Management (1980s–90s)", remember: "NPA: relevance, values, equity, change. NPM: market methods, efficiency, 'steer not row' (Osborne & Gaebler)." },
      { asked: "Kautilya: Saptanga", twist: "Kautilya: Mandala theory", remember: "Saptanga: seven elements of the state (swamin, amatya, janapada, durga, kosha, danda, mitra). Mandala: circle of states — 'the enemy's enemy is a friend'." },
      { asked: "Gandhi: Hind Swaraj (1909)", twist: "Ambedkar: Annihilation of Caste (1936)", remember: "Hind Swaraj: critique of modern civilisation. Annihilation of Caste: undelivered speech; caste rooted in the shastras." },
    ],
  },
];

export default function TwinsPage() {
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <main className="min-h-screen bg-slate-950 text-white p-4 md:p-10">
      <h1 className="text-3xl md:text-4xl font-bold mb-2">⚡ Question Twins: last-hours revision</h1>
      <p className="text-slate-400 mb-4 max-w-3xl">
        Don&apos;t study chapters now. For every question the Dec 2026 shifts asked (14 Dec Shifts 1–2, 15 Dec Shift 1),
        learn its twin — the opposite or the closest variation the setter can flip to — and one line to remember.
        These are likely variations, not confirmed questions.
      </p>

      <div className="sticky z-40 mb-6 flex flex-nowrap overflow-x-auto [scrollbar-width:none] gap-2 rounded-2xl border border-slate-700 bg-slate-900/95 backdrop-blur p-3" style={{ top: "calc(env(safe-area-inset-top) + 58px)" }}>
        <button
          type="button"
          onClick={() => setHide((h) => !h)}
          className={`shrink-0 whitespace-nowrap rounded-xl px-4 py-2 font-semibold ${hide ? "bg-fuchsia-600" : "bg-slate-700"}`}
        >
          {hide ? "🙈 Self-test ON" : "🙈 Self-test"}
        </button>
        {SECTIONS.map((s) => (
          <a key={s.title} href={`#${s.title.replace(/\W+/g, "-")}`} className="shrink-0 whitespace-nowrap rounded-full bg-slate-800 px-3 py-2 text-sm hover:bg-slate-700">
            {s.icon} {s.title.split(" (")[0]}
          </a>
        ))}
      </div>

      <div className="space-y-8 max-w-5xl">
        {SECTIONS.map((s) => (
          <section key={s.title} id={s.title.replace(/\W+/g, "-")} className="scroll-mt-44">
            <h2 className="text-2xl font-bold text-amber-200 mb-3">
              {s.icon} {s.title}
            </h2>
            <div className="hidden md:grid grid-cols-[1fr_1fr_2fr] gap-px rounded-t-xl overflow-hidden bg-slate-700 text-sm font-semibold">
              <div className="bg-slate-800 px-3 py-2">Previous question</div>
              <div className="bg-slate-800 px-3 py-2">Possible variation</div>
              <div className="bg-slate-800 px-3 py-2">Remember</div>
            </div>
            <div className="space-y-2 md:space-y-0 md:gap-px md:bg-slate-700 md:rounded-b-xl md:overflow-hidden md:grid">
              {s.rows.map((r) => {
                const key = s.title + r.asked;
                const shown = !hide || open === key;
                return (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setOpen(open === key ? null : key)}
                    className="w-full text-left rounded-xl md:rounded-none border border-slate-800 md:border-0 bg-slate-900 md:grid md:grid-cols-[1fr_1fr_2fr]"
                  >
                    <div className="px-3 pt-3 md:py-3">
                      <span className="md:hidden text-xs text-slate-500">Asked: </span>
                      <span className="font-semibold">{r.asked}</span>
                    </div>
                    <div className="px-3 md:py-3">
                      <span className="md:hidden text-xs text-slate-500">Twin: </span>
                      <span className="text-fuchsia-300 font-semibold">⇄ {r.twist}</span>
                    </div>
                    <div className="px-3 pb-3 pt-1 md:py-3 text-slate-200 leading-relaxed">
                      {shown ? r.remember : <span className="text-slate-500 italic">tap to reveal</span>}
                    </div>
                  </button>
                );
              })}
            </div>
            {s.pegs && (
              <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-100">
                {s.pegs.map((p) => (
                  <p key={p}>• {p}</p>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      <p className="mt-10 max-w-3xl text-slate-400 text-sm">
        In the hall: no negative marking — answer all 150. Do Paper 1 comprehension and DI first if maths makes you nervous;
        they are the surest marks. Best of luck. 🍀
      </p>
    </main>
  );
}
