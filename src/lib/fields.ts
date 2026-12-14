// ---------------------------------------------------------------------------
// ফিল্ড রেজিস্ট্রি — মূল ৮ পেজের রিপোর্ট ফরম্যাটের প্রতিটি ঘরের সংজ্ঞা।
// একটাই উৎস: এন্ট্রি উইজার্ড, রিপোর্ট ভিউ, প্রিন্ট/PDF ও সমষ্টিগত হিসাব —
// সবাই এই রেজিস্ট্রি থেকেই টেবিল আঁকে, তাই কোনো ঘর বাদ পড়া বা বাড়তি হওয়া
// অসম্ভব। কোনো ঘরের লেবেল/গঠন বদলানো যাবে না (REPORT_SPEC.md §৭)।
// ---------------------------------------------------------------------------

export type CellType = "number" | "pair" | "text" | "decimal" | "date" | "auto" | "autoText";

export interface CellDef {
  key: string;
  type: CellType;
  /** auto/autoText ঘরের জন্য: যেসব ঘরের যোগফল থেকে এটি হিসাব হবে। */
  autoOf?: string[];
  /** সমষ্টিগত রিপোর্টে বৃদ্ধি/হার অটো হিসাবের নিয়ম (এন্ট্রিতে ফ্রি-টেক্সট থাকে)। */
  derived?: { kind: "growth" | "rate"; prev?: string; curr?: string; target?: string };
}

export interface RowDef {
  label: string;
  /** দুই-কলাম জোড়া টেবিলে (বিবরণ|মান|বিবরণ|মান) ডানদিকের বিবরণ। */
  label2?: string;
  cells: CellDef[];
  /** এই সারির আগে পূর্ণ-প্রস্থের গ্রুপ শিরোনাম (যেমন তারবিয়াতের উপ-ভাগ)। */
  group?: string;
}

export interface TableDef {
  title?: string;
  note?: string;
  /** লেবেল কলামের পরের কলামগুলোর শিরোনাম। */
  headers: string[];
  rows: RowDef[];
  /** ক্রমিক (ক্র.) কলাম দেখাবে কি না। */
  numbered?: boolean;
  /** সত্য হলে লেবেল কলাম নেই — সারির ঘরগুলো হেডারের সাথে ১:১ মেলে। */
  noLabel?: boolean;
  /** বিগত/বর্তমান কলাম আছে — সমষ্টিগতে বিগত = আগের সময়কালের বর্তমান। */
  prevCurr?: boolean;
}

export interface SectionDef {
  id: string;
  title: string;
  tables: TableDef[];
}

export interface StepDef {
  n: number;
  title: string;
  sections: SectionDef[];
}

// --- ছোট হেল্পার: রেজিস্ট্রি লেখা সংক্ষিপ্ত রাখে ---
const num = (key: string): CellDef => ({ key, type: "number" });
const pair = (key: string): CellDef => ({ key, type: "pair" });
const txt = (key: string): CellDef => ({ key, type: "text" });
const dec = (key: string): CellDef => ({ key, type: "decimal" });
const auto = (key: string, of: string[]): CellDef => ({ key, type: "auto", autoOf: of });
const autoTxt = (key: string, of: string[]): CellDef => ({ key, type: "autoText", autoOf: of });
const growth = (key: string, prev: string, curr: string): CellDef => ({
  key, type: "text", derived: { kind: "growth", prev, curr },
});
const rate = (key: string, curr: string, target: string): CellDef => ({
  key, type: "text", derived: { kind: "rate", curr, target },
});
const row = (label: string, ...cells: CellDef[]): RowDef => ({ label, cells });
/** দুই-কলাম জোড়া সারি: বাম বিবরণ+মান, ডান বিবরণ+মান। */
const row2 = (label: string, label2: string, ...cells: CellDef[]): RowDef => ({ label, label2, cells });
const table = (headers: string[], rows: RowDef[], opts?: Partial<TableDef>): TableDef => ({
  headers, rows, ...opts,
});

// ===========================================================================
// ধাপ ১ — হেডার + ক) দাওয়াত ও তাবলীগ + খ) ১. তালিমুল কুরআন
// ===========================================================================
const STEP_1: StepDef = {
  n: 1,
  title: "দাওয়াত ও তাবলীগ",
  sections: [
    {
      id: "k",
      title: "ক) দাওয়াত ও তাবলীগ",
      tables: [
        table(["বিবরণ", "মোট", "পুরুষ", "মহিলা"], [
          row("কতটি গ্রুপ বের হয়েছে",
            auto("k1_groups_total", ["k1_groups_m", "k1_groups_f"]), num("k1_groups_m"), num("k1_groups_f")),
          row("অংশগ্রহণকারীর সংখ্যা",
            auto("k1_part_total", ["k1_part_m", "k1_part_f"]), num("k1_part_m"), num("k1_part_f")),
          row("কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে",
            auto("k1_reached_total", ["k1_reached_m", "k1_reached_f"]), num("k1_reached_m"), num("k1_reached_f")),
          row("কতজন সহযোগী সদস্য হয়েছেন",
            auto("k1_assoc_total", ["k1_assoc_m", "k1_assoc_f"]), num("k1_assoc_m"), num("k1_assoc_f")),
        ], { title: "১. ইউনিটে নিয়মিত গ্রুপভিত্তিক দাওয়াত" }),
        table(["বিবরণ", "পুরুষ: সদস্য (রুকন)", "পুরুষ: কর্মী", "মহিলা: সদস্য (রুকন)", "মহিলা: কর্মী"], [
          row("মোট জনশক্তি সংখ্যা", num("k2a_man_m_rukn"), num("k2a_man_m_karmi"), num("k2a_man_f_rukn"), num("k2a_man_f_karmi")),
          row("কতজন ব্যক্তিগতভাবে দাওয়াতী কাজ করেছেন", num("k2a_work_m_rukn"), num("k2a_work_m_karmi"), num("k2a_work_f_rukn"), num("k2a_work_f_karmi")),
        ], { title: "২. ব্যক্তিগত ও টার্গেটভিত্তিক দাওয়াত" }),
        table(["বিবরণ", "মোট", "পুরুষ", "মহিলা"], [
          row("কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে",
            auto("k2b_reached_total", ["k2b_reached_m", "k2b_reached_f"]), num("k2b_reached_m"), num("k2b_reached_f")),
          row("কতজন সহযোগী সদস্য হয়েছেন",
            auto("k2b_assoc_total", ["k2b_assoc_m", "k2b_assoc_f"]), num("k2b_assoc_m"), num("k2b_assoc_f")),
        ]),
        table(["বিবরণ", "মোট", "পুরুষ", "মহিলা"], [
          row("কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে",
            auto("k3_reached_total", ["k3_reached_m", "k3_reached_f"]), num("k3_reached_m"), num("k3_reached_f")),
          row("কতজন সহযোগী সদস্য হয়েছেন",
            auto("k3_assoc_total", ["k3_assoc_m", "k3_assoc_f"]), num("k3_assoc_m"), num("k3_assoc_f")),
        ], { title: "৩. সাধারণ সভা/দাওয়াতি সভা ও অন্যান্য কার্যক্রমের মাধ্যমে দাওয়াত" }),
        table(["বিবরণ", "মোট গ্রুপ সংখ্যা", "মোট অংশগ্রহণকারীর সংখ্যা", "মোট কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে", "মোট কতজন সহযোগী সদস্য হয়েছেন"], [
          row("গণসংযোগ দল/পক্ষ (পুরুষ/মহিলা)", pair("k4_dol_groups"), pair("k4_dol_part"), pair("k4_dol_reached"), pair("k4_dol_assoc")),
          row("জেলা/মহা: ঘোষিত গণসংযোগ ও দাও:অভিযান (পু/ম)", pair("k4_dec_groups"), pair("k4_dec_part"), pair("k4_dec_reached"), pair("k4_dec_assoc")),
          row("নির্বাচনী আসনে গণসংযোগ সপ্তাহ (পু/ম)", pair("k4_elec_groups"), pair("k4_elec_part"), pair("k4_elec_reached"), pair("k4_elec_assoc")),
          row("উলামা/পেশাজীবী গণসংযোগ সপ্তাহ", pair("k4_ulama_groups"), pair("k4_ulama_part"), pair("k4_ulama_reached"), pair("k4_ulama_assoc")),
          row("অন্যান্য (সিরাতুন্নবী সা:) (পু/ম)", pair("k4_other_groups"), pair("k4_other_part"), pair("k4_other_reached"), pair("k4_other_assoc")),
        ], {
          title: "৪. গণসংযোগ ও দাওয়াতি অভিযান পালন",
          note: "গণসংযোগ অভিযান পালনের সময় ইউনিট থেকে উপজেলা/থানা পর্যন্ত গ্রুপ সংখ্যা, ব্যক্তিগত ও গ্রুপভিত্তিক সহযোগী সদস্য বৃদ্ধি সংখ্যা শুধুমাত্র এই ছকেই বসাতে হবে।",
        }),
      ],
    },
    {
      id: "kh1",
      title: "খ) বিভাগ ভিত্তিক তথ্য — ১. তালিমুল কুরআনের মাধ্যমে দাওয়াত",
      tables: [
        table(["বিবরণ", "সদস্য (রুকন) (পু/ম)", "কর্মী (পু/ম)", "মোট"], [
          row("কতজন কুরআন শিক্ষা প্রদান করেছেন",
            pair("t1a_taught_rukn"), pair("t1a_taught_karmi"),
            auto("t1a_taught_total", ["t1a_taught_rukn", "t1a_taught_karmi"])),
          row("কতজনকে কুরআন শিক্ষা প্রদান করা হয়েছে",
            pair("t1a_taughtto_rukn"), pair("t1a_taughtto_karmi"),
            auto("t1a_taughtto_total", ["t1a_taughtto_rukn", "t1a_taughtto_karmi"])),
        ], { title: "ব্যক্তিগত উদ্যোগ" }),
        table(["সামষ্টিক উদ্যোগ", "মোট সংখ্যা", "মোট শিক্ষার্থী সংখ্যা"], [
          row("কুরআন শিক্ষার গ্রুপ", num("t1b_group_count"), num("t1b_group_students")),
          row("মক্তব/ফোরকানিয়া মাদ্রাসা", pair("t1b_maktab"), pair("t1b_maktab_students")),
        ]),
        table(["বিবরণ", "সংখ্যা"], [
          row("মোট কতজন সহীহ তেলাওয়াত শিখেছেন", num("t1b_learned")),
          row("মোট কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে (পু/ম)", pair("t1b_reached")),
          row("মোট কতজন সহযোগী সদস্য হয়েছেন (পু/ম)", pair("t1b_assoc")),
        ]),
        table(["সর্বমোট মুয়াল্লিম/মুয়াল্লিমা সংখ্যা", "মোট", "পুরুষ", "মহিলা", "বৃদ্ধির সংখ্যা", "পুরুষ", "মহিলা"], [
          row("সর্বমোট",
            auto("t1c_total", ["t1c_m", "t1c_f"]), num("t1c_m"), num("t1c_f"),
            auto("t1c_growth_total", ["t1c_gm", "t1c_gf"]), num("t1c_gm"), num("t1c_gf")),
        ]),
      ],
    },
  ],
};

// হেডার/সারসংক্ষেপ ঘর (রিপোর্টের কলামে থাকে, ধাপ ১-এর শুরুতে লেখা হয়)
export interface MetaFieldDef { key: string; label: string; type: "text" | "number" | "decimal" | "date" | "month"; placeholder?: string; }
export const HEADER_META_FIELDS: MetaFieldDef[] = [
  { key: "period_label", label: "মাস / সময়কাল", type: "month", placeholder: "যেমন: জানুয়ারি" },
  { key: "year", label: "সন", type: "number", placeholder: "২০২৫" },
  { key: "amir_name", label: "আমীরের নাম", type: "text" },
  { key: "population", label: "মোট জনসংখ্যা", type: "number" },
  { key: "target_annual", label: "টার্গেট: বার্ষিক", type: "number" },
  { key: "target_half_yearly", label: "টার্গেট: ষান্মাসিক", type: "number" },
];
// ক-সারসংক্ষেপের সর্বমোট দাওয়াত ঘর (অটো-চেক: নিচের ১–৪ নং-এর "পৌঁছানো হয়েছে"-র যোগফলের সাথে মিলবে)
export const TOTAL_DAWAT_KEY = "hdr_total_dawat";
export const TOTAL_DAWAT_PARTS = [
  "k1_reached_total", "k2b_reached_total", "k3_reached_total",
  "k4_dol_reached", "k4_dec_reached", "k4_elec_reached", "k4_ulama_reached", "k4_other_reached",
];

// ===========================================================================
// ধাপ ২ — খ) বিভাগ ভিত্তিক তথ্য (২–৮) + গ) দাওয়াত ও প্রকাশনা
// ===========================================================================
const STEP_2: StepDef = {
  n: 2,
  title: "বিভাগ ভিত্তিক তথ্য",
  sections: [
    {
      id: "kh2",
      title: "২. গ্রাম ও মহল্লাভিত্তিক দাওয়াত",
      tables: [
        table(["বিবরণ", "গ্রাম/মহল্লা সংখ্যা", "বৃদ্ধি"], [
          row("সরকারী হিসাবে গ্রাম/মহল্লা সংখ্যা", pair("v2_govt"), txt("v2_govt_g")),
          row("মোট গ্রাম/মহল্লা কমিটি সংখ্যা", pair("v2_comm"), txt("v2_comm_g")),
          row("বিশেষ দাওয়াতের অন্তর্ভুক্ত মোট গ্রাম/মহল্লা সংখ্যা", pair("v2_spec"), txt("v2_spec_g")),
        ], { note: "যেসব গ্রাম/মহল্লা বুঝাবে যেখানে ইউনিট/দাওয়াতি ইউনিট নেই।" }),
        table(["বিবরণ", "মোট সংখ্যা"], [
          row("মোট কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে", num("v2_reached")),
          row("মোট কতজন সহযোগী সদস্য হয়েছেন", num("v2_assoc")),
        ]),
      ],
    },
    {
      id: "kh3",
      title: "৩. যুব সমাজের মাঝে দাওয়াত",
      tables: [
        table(["বিবরণ", "মোট সংখ্যা"], [
          row("কতজন যুবকের মাঝে দাওয়াত পৌঁছানো হয়েছে", num("v3_reached")),
          row("কতজন যুবক সহযোগী সদস্য হয়েছেন", num("v3_assoc")),
        ], { note: "যুব বিভাগের কাজের ক্ষেত্রে ছাত্র সংগঠনের সাবেক জনশক্তি ব্যতীত সাধারণ যুবকগণই যুবক হিসাবে গণ্য হবে।" }),
        table(["বিবরণ", "মোট সংখ্যা", "বৃদ্ধি"], [
          row("যুব কমিটি", num("v3_comm"), txt("v3_comm_g")),
          row("নতুন সমিতি/ক্লাব প্রতিষ্ঠা করা হয়েছে", num("v3_newclub"), txt("v3_newclub_g")),
          row("প্রতিষ্ঠিত সমিতি/ক্লাবে দাওয়াত পৌঁছানো হয়েছে", num("v3_clubreached"), txt("v3_clubreached_g")),
        ]),
      ],
    },
    {
      id: "kh4",
      title: "৪. বিভিন্ন শ্রেণি-পেশার মানুষের মাঝে দাওয়াত",
      tables: [
        table(["শ্রেণি/পেশার বিবরণ", "মোট কতজনের মাঝে দাওয়াত পৌঁছানো হয়েছে", "মোট কতজন সহযোগী সদস্য হয়েছেন", "টার্গেট", "বাস্তবায়নের হার"], [
          row("রাজনৈতিক ও বিশিষ্ট ব্যক্তিবর্গ (পু/ম)", pair("v4_pol_reached"), pair("v4_pol_assoc"), num("v4_pol_target"), txt("v4_pol_rate")),
          row("পেশাজীবী (পু/ম)", pair("v4_prof_reached"), pair("v4_prof_assoc"), num("v4_prof_target"), txt("v4_prof_rate")),
          row("উলামা-মাশায়েখ", pair("v4_ulama_reached"), pair("v4_ulama_assoc"), num("v4_ulama_target"), txt("v4_ulama_rate")),
          row("মিডিয়া কর্মী", pair("v4_media_reached"), pair("v4_media_assoc"), num("v4_media_target"), txt("v4_media_rate")),
          row("শ্রমজীবী (পু/ম)", pair("v4_labour_reached"), pair("v4_labour_assoc"), num("v4_labour_target"), txt("v4_labour_rate")),
          row("কর্মজীবী মহিলা", pair("v4_wwomen_reached"), pair("v4_wwomen_assoc"), num("v4_wwomen_target"), txt("v4_wwomen_rate")),
          row("প্রান্তিক জনগোষ্ঠী", pair("v4_marginal_reached"), pair("v4_marginal_assoc"), num("v4_marginal_target"), txt("v4_marginal_rate")),
          row("ভিন্নধর্মাবলম্বী", pair("v4_other_reached"), pair("v4_other_assoc"), num("v4_other_target"), txt("v4_other_rate")),
        ]),
      ],
    },
    {
      id: "kh5",
      title: "৫. পরিবারভিত্তিক দাওয়াত",
      tables: [
        table(["বিবরণ", "সংখ্যা", "বিবরণ", "সংখ্যা"], [
          row2("দাওয়াতি কাজে অংশগ্রহণকারী মোট পরিবার", "মোট কতটি নতুন পরিবারে দাওয়াত পৌঁছানো হয়েছে",
            num("v5_families"), num("v5_new_families")),
        ]),
      ],
    },
    {
      id: "kh6",
      title: "৬. মসজিদ/দাওয়াহ সেন্টার/তথ্যসেবা কেন্দ্রভিত্তিক দাওয়াত",
      tables: [
        table(["বিবরণ", "মোট সংখ্যা", "বৃদ্ধি"], [
          row("মসজিদ", num("v6_masjid"), txt("v6_masjid_g")),
          row("দাওয়াতের আওতাভুক্ত মসজিদ", num("v6_covered"), txt("v6_covered_g")),
          row("মসজিদভিত্তিক দাওয়াহ সেন্টার", num("v6_center"), txt("v6_center_g")),
        ], { note: "প্রশিক্ষিত দা'ঈ বলতে কেন্দ্রীয় মডিউলের আলোকে দাওয়াহ মাস্টার ট্রেইনার দ্বারা প্রশিক্ষিত দা'ঈদের বুঝানো হয়েছে।" }),
        table(["বিবরণ", "মোট সংখ্যা", "বৃদ্ধি"], [
          row("সাধারণ দাওয়াহ সেন্টার", num("v6_dcenter"), txt("v6_dcenter_g")),
          row("তথ্যসেবা কেন্দ্র (মসজিদভিত্তিক/সাধারণ)", pair("v6_info"), txt("v6_info_g")),
          row("নিয়োজিত প্রশিক্ষিত দা'ঈ", num("v6_dai"), txt("v6_dai_g")),
        ]),
      ],
    },
    {
      id: "kh7",
      title: "৭. তথ্যপ্রযুক্তির মাধ্যমে দাওয়াত",
      tables: [
        table(["বিবরণ", "পুরুষ/মহিলা"], [
          row("মোট উপযুক্ত জনশক্তি সংখ্যা", pair("v7_suitable")),
          row("মোট অংশগ্রহণকারীর সংখ্যা", pair("v7_participants")),
        ]),
      ],
    },
    {
      id: "kh8",
      title: "৮. সাংস্কৃতিক কাজের মাধ্যমে দাওয়াত",
      tables: [
        table(["বিবরণ", "সংখ্যা"], [
          row("প্রফেশনাল সাংস্কৃতিক টিম সংখ্যা", num("v8_team")),
          row("মোট দাওয়াতি সাংস্কৃতিক প্রোগ্রাম সংখ্যা", num("v8_programs")),
          row("মোট কতজনের নিকট দাওয়াত পৌঁছানো হয়েছে", num("v8_reached")),
        ]),
      ],
    },
    {
      id: "g",
      title: "গ) দাওয়াত ও প্রকাশনা",
      tables: [
        table(["বিবরণ", "মোট সংখ্যা", "বৃদ্ধি"], [
          row("পাঠাগার/অনলাইন লাইব্রেরি", num("pub_lib"), txt("pub_lib_g")),
          row("পাঠাগার/অনলাইন লাইব্রেরীতে বই", num("pub_libbooks"), txt("pub_libbooks_g")),
          row("বই বিলি", num("pub_bookdist"), txt("pub_bookdist_g")),
          row("ইউনিটে বই বিক্রয় কেন্দ্র", num("pub_ubcenter"), txt("pub_ubcenter_g")),
          row("ইউনিটে বই বিলি", num("pub_ubdist"), txt("pub_ubdist_g")),
          row("ওয়ার্ডে বই বিক্রয় কেন্দ্র", num("pub_wbcenter"), txt("pub_wbcenter_g")),
        ], { note: "সংগঠন অনুমোদিত।" }),
        table(["বিবরণ", "মোট সংখ্যা", "বৃদ্ধি"], [
          row("ওয়ার্ডে বই বিক্রয়", num("pub_wbsales"), txt("pub_wbsales_g")),
          row("বইয়ের সফট কপি বিলি", num("pub_soft"), txt("pub_soft_g")),
          row("দাওয়াতি লিফলেট বিতরণ", num("pub_leaflet"), txt("pub_leaflet_g")),
          row("সোনার বাংলা/সংগ্রাম/পৃথিবী কত কপি চলে", txt("pub_papers"), txt("pub_papers_g")),
          row("অন্যান্য - রমজান ক্যালেন্ডার", num("pub_ramadan"), txt("pub_ramadan_g")),
        ]),
      ],
    },
  ],
};

// ===========================================================================
// ধাপ ৩ — ঘ) কর্মসূচী বাস্তবায়ন + সংগঠন (১. জনশক্তি, ২. সহযোগী সদস্য,
//         ৩. বিভাগভিত্তিক জনশক্তি)
// ===========================================================================
const PROG_ROWS: [string, string][] = [
  ["prog_01", "ইউনিটে মাসিক সাধারণ সভা"],
  ["prog_02", "আলোচনা সভা/সুধী সমাবেশ"],
  ["prog_03", "সীরাতুন্নবী (সা:) মাহফিল"],
  ["prog_04", "সেমিনার"],
  ["prog_05", "ঈদ পুনর্মিলনী"],
  ["prog_06", "দারস/তাফসীর/দাওয়াতি জনসভা ও ইসলামী মাহফিল"],
  ["prog_07", "ইফতার মাহফিল (ব্যক্তিগত/সাংগঠনিক)"],
  ["prog_08", "চা চক্র/সামষ্টিক খাওয়া/শিক্ষা সফর"],
  ["prog_09", "কিরাত/হামদ নাত প্রতিযোগিতা"],
  ["prog_10", "অন্যান্য-কুইজ প্রতিযোগিতা, বড় দিবস, ইত্যাদি"],
];

const ORG3_DEPTS: [string, string, boolean][] = [
  ["mohila", "মহিলা", true],
  ["srom", "শ্রম", true],
  ["ulama", "উলামা", true],
  ["peshajibi", "পেশাজীবী", true],
  ["jubo", "যুব", true],
  ["sahitya", "সাহিত্য ও সংস্কৃতি", true],
  ["media", "মিডিয়া", true],
  ["vinno", "ভিন্নধর্মাবলম্বী", false], // শুধু কর্মী ও সহযোগী সদস্য
];

function org3Rows(): RowDef[] {
  const rows: RowDef[] = [];
  for (const [dept, label, hasRukn] of ORG3_DEPTS) {
    const types: [string, string][] = hasRukn
      ? [["rukn", "সদস্য (রুকন)"], ["karmi", "কর্মী"], ["assoc", "সহযোগী সদস্য"]]
      : [["karmi", "কর্মী"], ["assoc", "সহযোগী সদস্য"]];
    for (const [t, tLabel] of types) {
      const p = `org3_${dept}_${t}`;
      rows.push({
        label: tLabel,
        cells: [num(`${p}_prev`), num(`${p}_curr`), growth(`${p}_growth`, `${p}_prev`, `${p}_curr`), txt(`${p}_deficit`), num(`${p}_target`), rate(`${p}_rate`, `${p}_curr`, `${p}_target`)],
        group: label,
      });
    }
  }
  return rows;
}

const STEP_3: StepDef = {
  n: 3,
  title: "কর্মসূচী ও সংগঠন",
  sections: [
    {
      id: "gha",
      title: "ঘ) কর্মসূচী বাস্তবায়ন",
      tables: [
        table(["ক্র.", "কর্মসূচীর বিবরণ", "মোট সংখ্যা", "টার্গেট", "গড় উপস্থিতি"],
          PROG_ROWS.map(([k, label]) => row(label, txt(`${k}_total`), txt(`${k}_target`), txt(`${k}_avg`))),
          { numbered: true }),
      ],
    },
    {
      id: "org1",
      title: "সংগঠন — ১. জনশক্তি",
      tables: [
        table(["জনশক্তির ধরন", "বিগত সময়ের সংখ্যা", "বর্তমান সংখ্যা", "বৃদ্ধি", "ঘাটতি", "টার্গেট", "বাস্তবায়নের হার"], [
          row("সর্বমোট সদস্য (রুকন)",
            num("org1_rukn_prev"), num("org1_rukn_curr"),
            growth("org1_rukn_growth", "org1_rukn_prev", "org1_rukn_curr"),
            txt("org1_rukn_deficit"), num("org1_rukn_target"),
            rate("org1_rukn_rate", "org1_rukn_curr", "org1_rukn_target")),
          row("সর্বমোট কর্মী",
            num("org1_karmi_prev"), num("org1_karmi_curr"),
            growth("org1_karmi_growth", "org1_karmi_prev", "org1_karmi_curr"),
            txt("org1_karmi_deficit"), num("org1_karmi_target"),
            rate("org1_karmi_rate", "org1_karmi_curr", "org1_karmi_target")),
        ], { prevCurr: true }),
      ],
    },
    {
      id: "org2",
      title: "সংগঠন — ২. সহযোগী সদস্য",
      tables: [
        table(["সহযোগী", "বিগত সময়ের সংখ্যা", "বর্তমান সংখ্যা", "বৃদ্ধি", "টার্গেট", "বাস্তবায়নের হার"], [
          row("মোট সহযোগী সদস্য (পুরুষ)",
            num("org2_m_prev"), num("org2_m_curr"),
            growth("org2_m_growth", "org2_m_prev", "org2_m_curr"),
            num("org2_m_target"), rate("org2_m_rate", "org2_m_curr", "org2_m_target")),
          row("মোট সহযোগী সদস্য (মহিলা)",
            num("org2_f_prev"), num("org2_f_curr"),
            growth("org2_f_growth", "org2_f_prev", "org2_f_curr"),
            num("org2_f_target"), rate("org2_f_rate", "org2_f_curr", "org2_f_target")),
          row("সর্বমোট সহযোগী সদস্য",
            auto("org2_total_prev", ["org2_m_prev", "org2_f_prev"]),
            auto("org2_total_curr", ["org2_m_curr", "org2_f_curr"]),
            growth("org2_total_growth", "org2_total_prev", "org2_total_curr"),
            num("org2_total_target"),
            rate("org2_total_rate", "org2_total_curr", "org2_total_target")),
        ], {
          prevCurr: true,
          note: "সদস্য (রুকন) ঘাটতির ক্ষেত্রে স্থানান্তর, ইন্তেকাল, বহিষ্কার, ইস্তফা ও বিদেশ গমন সংখ্যার হিসাব আলাদাভাবে সংরক্ষণ করে মোট সংখ্যাটি এ ঘরে বসাতে হবে এবং এতদসংক্রান্ত তালিকা ঊর্ধ্বতন সংগঠনে জমা দিতে হবে। দাওয়াত ও তাবলীগের \"ক\" এর অধীনে উল্লেখিত সকল সহযোগী সদস্যের সংখ্যা সংগঠনের জনশক্তির এ ছকে সর্বমোট সহযোগী সদস্যের ঘরে বসাতে হবে।",
        }),
      ],
    },
    {
      id: "org3",
      title: "সংগঠন — ৩. বিভাগভিত্তিক জনশক্তির তথ্য",
      tables: [
        table(["ধরন", "বিগত সংখ্যা", "বর্তমান সংখ্যা", "বৃদ্ধি (মানো/আগত)", "ঘাটতি (স্থানান্তর/মৃত)", "টার্গেট", "বাস্তবায়নের হার"],
          org3Rows(), { prevCurr: true, note: "শ্রমিক কল্যাণের রিপোর্ট অনুযায়ী হবে।" }),
      ],
    },
  ],
};

// ===========================================================================
// ধাপ ৪ — সংগঠন (৪. সাংগঠনিক কাঠামো, ৫. দাওয়াতি ও পারিবারিক ইউনিট,
//         ৬. এমারত কায়েম, ৭. বিদায়ী ছাত্র-ছাত্রী যোগদান, ৮. সহযোগী ও পার্শ্ব সংগঠন)
// ===========================================================================
const ORG4_ROWS: [string, string][] = [
  ["admin_upazila", "প্রশাসনিক উপজেলা/থানা"],
  ["org_upazila", "সংগঠিত উপজেলা/থানা"],
  ["org_upazila_m", "মোট সাংগঠনিক উপজেলা/থানা (পুরুষ)"],
  ["org_upazila_f", "মোট সাংগঠনিক উপজেলা/থানা (মহিলা)"],
  ["pouroshova", "পৌরসভা"],
  ["org_pouroshova", "সংগঠিত পৌরসভা"],
  ["union", "ইউনিয়ন"],
  ["org_union", "সংগঠিত ইউনিয়ন"],
  ["org_union_m", "সাংগঠনিক ইউনিয়ন (পুরুষ)"],
  ["org_union_f", "সাংগঠনিক ইউনিয়ন (মহিলা)"],
  ["union_no_rukn", "কতটি ইউনিয়নে সদস্য (রুকন) নেই"],
  ["city_ward_admin", "সিটি কর্পোরেশনের মোট প্রশাসনিক ওয়ার্ড"],
  ["city_ward_org", "সিটি কর্পোরেশনের মোট সংগঠিত ওয়ার্ড"],
  ["city_ward_m", "সিটি কর্পোরেশনের মোট সাংগঠনিক ওয়ার্ড (পু:)"],
  ["city_ward_f", "সিটি কর্পোরেশনের মোট সাংগঠনিক ওয়ার্ড (ম:)"],
  ["pu_ward_admin", "পৌরসভা/ইউনিয়নের মোট প্রশাসনিক ওয়ার্ড"],
  ["pu_ward_org", "পৌরসভা/ইউনিয়নের মোট সংগঠিত ওয়ার্ড"],
  ["pu_ward_m", "পৌরসভা/ইউনিয়নের মোট সাংগঠনিক ওয়ার্ড (পু:)"],
  ["pu_ward_f", "পৌরসভা/ইউনিয়নের মোট সাংগঠনিক ওয়ার্ড (ম:)"],
  ["other_ward", "অন্যান্য সাংগঠনিক ওয়ার্ড"],
  ["ward_ulama", "সাংগঠনিক ওয়ার্ড (উলামা)"],
  ["ward_peshajibi", "সাংগঠনিক ওয়ার্ড (পেশাজীবী)"],
  ["ward_jubo", "সাংগঠনিক ওয়ার্ড (যুব)"],
  ["ward_srom", "সাংগঠনিক ওয়ার্ড (শ্রম)"],
  ["ward_media", "সাংগঠনিক ওয়ার্ড (মিডিয়া)"],
  ["ward_sahitya", "সাংগঠনিক ওয়ার্ড (সাহিত্য ও সংস্কৃতি)"],
];
const ORG4_UNIT_ROWS: [string, string][] = [
  ["general_m", "সাধারণ ইউনিট (পুরুষ)"],
  ["general_f", "সাধারণ ইউনিট (মহিলা)"],
  ["ulama_unit", "উলামা ইউনিট"],
  ["peshajibi_m", "পেশাজীবী ইউনিট (পুরুষ)"],
  ["peshajibi_f", "পেশাজীবী ইউনিট (মহিলা)"],
  ["kormojibi_f", "কর্মজীবী ইউনিট (মহিলা)"],
  ["jubo_unit", "যুব ইউনিট"],
  ["srom_m", "শ্রম ইউনিট (পুরুষ)"],
  ["srom_f", "শ্রম ইউনিট (মহিলা)"],
  ["media_unit", "মিডিয়া ইউনিট"],
  ["sahitya_unit", "সাহিত্য ও সংস্কৃতি ইউনিট"],
];
const ORG4_HEADERS = ["সংগঠনের ধরন", "বিগত সময়ের সংখ্যা", "বর্তমান সংখ্যা", "বৃদ্ধি", "ঘাটতি", "টার্গেট", "বাস্তবায়নের হার"];

function org4Row(key: string, label: string): RowDef {
  const p = `org4_${key}`;
  return row(label, txt(`${p}_prev`), txt(`${p}_curr`), txt(`${p}_growth`), txt(`${p}_deficit`), txt(`${p}_target`), txt(`${p}_rate`));
}

const STEP_4: StepDef = {
  n: 4,
  title: "সাংগঠনিক কাঠামো",
  sections: [
    {
      id: "org4",
      title: "৪. সাংগঠনিক কাঠামো",
      tables: [
        table(ORG4_HEADERS, ORG4_ROWS.map(([k, l]) => org4Row(k, l)), {
          prevCurr: true,
          note: "সংগঠনের কাজের সুবিধার্থে বিভিন্ন স্তরের প্রশাসনিক কাঠামোকে এক বা একাধিক ভাগে বিভক্ত করে কাঠামো পুনর্বিন্যাসকে সাংগঠনিক উপজেলা/থানা, পৌরসভা, ইউনিয়ন ও ওয়ার্ড বুঝাবে।",
        }),
        table(ORG4_HEADERS, [
          ...ORG4_UNIT_ROWS.map(([k, l]) => org4Row(`unit_${k}`, l)),
          row("সর্বমোট ইউনিট",
            autoTxt("org4_unit_total_prev", ORG4_UNIT_ROWS.map(([k]) => `org4_unit_${k}_prev`)),
            autoTxt("org4_unit_total_curr", ORG4_UNIT_ROWS.map(([k]) => `org4_unit_${k}_curr`)),
            txt("org4_unit_total_growth"), txt("org4_unit_total_deficit"), txt("org4_unit_total_target"), txt("org4_unit_total_rate")),
        ], { title: "ইউনিট সংগঠন", prevCurr: true }),
      ],
    },
    {
      id: "org5",
      title: "৫. দাওয়াতি ও পারিবারিক ইউনিট",
      tables: [
        table(["ইউনিটের ধরন", "বিগত সময়ের সংখ্যা", "বর্তমান সংখ্যা", "বৃদ্ধি", "ঘাটতি", "টার্গেট"], [
          row("মোট দাওয়াতি ইউনিট",
            num("org5_dawat_prev"), num("org5_dawat_curr"),
            growth("org5_dawat_growth", "org5_dawat_prev", "org5_dawat_curr"),
            txt("org5_dawat_deficit"), num("org5_dawat_target")),
          row("মোট পারিবারিক ইউনিট",
            num("org5_family_prev"), num("org5_family_curr"),
            growth("org5_family_growth", "org5_family_prev", "org5_family_curr"),
            txt("org5_family_deficit"), num("org5_family_target")),
        ], { prevCurr: true, note: "দাওয়াতি ইউনিট ও পারিবারিক ইউনিটের সংখ্যা মোট সাংগঠনিক ইউনিটে অন্তর্ভুক্ত হবে না।" }),
      ],
    },
    {
      id: "org6",
      title: "৬. এমারত কায়েম",
      tables: [
        table(["সংগঠন", "বিগত সময়ের সংখ্যা", "বর্তমান সংখ্যা", "বৃদ্ধি", "ঘাটতি", "টার্গেট"], [
          row("উপজেলা/থানা", txt("org6_upazila_prev"), txt("org6_upazila_curr"), txt("org6_upazila_growth"), txt("org6_upazila_deficit"), txt("org6_upazila_target")),
          row("পৌরসভা/ইউনিয়ন", txt("org6_pu_prev"), txt("org6_pu_curr"), txt("org6_pu_growth"), txt("org6_pu_deficit"), txt("org6_pu_target")),
          row("ওয়ার্ড (সিটি/পৌর/ইউনিয়ন)", txt("org6_ward_prev"), txt("org6_ward_curr"), txt("org6_ward_growth"), txt("org6_ward_deficit"), txt("org6_ward_target")),
        ], { prevCurr: true }),
      ],
    },
    {
      id: "org7",
      title: "৭. বিদায়ী ছাত্র-ছাত্রী জনশক্তির সংগঠনে যোগদান",
      tables: [
        table(["বিবরণ", "সদস্য/সদস্যা", "সাথী/অগ্রসর কর্মী", "কর্মী"], [
          row("মোট যোগদানকৃত ছাত্র-ছাত্রী সংখ্যা", pair("org7_rukn"), pair("org7_sathi"), pair("org7_karmi")),
        ]),
      ],
    },
    {
      id: "org8",
      title: "৮. সহযোগী ও পার্শ্ব সংগঠন বিভাগ",
      tables: [
        table(["বিবরণ", "সংখ্যা", "বিবরণ", "সংখ্যা"], [
          row2("মোট ট্রেড ইউনিয়ন সংখ্যা", "মোট ট্রাস্ট, ফাউন্ডেশন ও সোসাইটি সংখ্যা",
            num("org8_trade"), num("org8_trust")),
          row2("মোট ট্রেড ইউনিয়ন বৃদ্ধি/ঘাটতি সংখ্যা", "ট্রাস্ট, ফাউন্ডেশন ও সোসাইটি বৃদ্ধি/ঘাটতি সংখ্যা",
            txt("org8_trade_g"), txt("org8_trust_g")),
        ]),
      ],
    },
  ],
};

// ===========================================================================
// ধাপ ৫ — সংগঠন (৯. সফর, ১০. সাংগঠনিক সভা-সম্মেলন) + প্রশিক্ষণ ক) তারবিয়াত (১–১৫)
// ===========================================================================
const ORG10_ROWS: [string, string][] = [
  ["org10_01", "মজলিসে শূরা বৈঠক (জেলা-মহা:/উপ:থানা/পৌর:/ইউ:)"],
  ["org10_02", "কর্মপরিষদ/টিম বৈঠক (জেলা-মহা:/উপ:থানা/পৌর:/ইউ:)"],
  ["org10_03", "পরিকল্পনা ওরিয়েন্টেশন"],
  ["org10_04", "জেলা/মহানগরীতে জোন বৈঠক (পুরুষ/মহিলা)"],
  ["org10_05", "জেলা/মহানগরী বৈঠক (পুরুষ/মহিলা)"],
  ["org10_06", "জেলা/মহানগরীর বিভাগীয় কমিটিসমূহের বৈঠক"],
  ["org10_07", "মাসিক সদস্য (রুকন) বৈঠক (পুরুষ/মহিলা)"],
  ["org10_08", "ইউনিটে মোট কর্মী বৈঠক (পুরুষ/মহিলা)"],
  ["org10_09", "উলামা দায়িত্বশীলদের সাথে বৈঠক"],
  ["org10_10", "পেশাজীবী দায়িত্বশীলদের সাথে বৈঠক"],
  ["org10_11", "শ্রমিক দায়িত্বশীলদের সাথে বৈঠক"],
  ["org10_12", "যুব দায়িত্বশীলদের সাথে বৈঠক"],
  ["org10_13", "ছাত্র/ছাত্রী সংগঠনের দায়িত্বশীলদের সাথে বৈঠক"],
  ["org10_14", "জেলা/মহানগরীভিত্তিক সদস্য (রুকন) সম্মেলন"],
  ["org10_15", "জেলা/মহানগরী উপজেলা/থানা পর্যায়ে কর্মী সম্মেলন"],
  ["org10_16", "উপজেলা/থানা/পৌরসভা/ইউনিয়ন/ওয়ার্ড পর্যায়ে কর্মী সম্মেলন"],
  ["org10_17", "থানা আমীর ও সেক্রেটারী সম্মেলন"],
  ["org10_18", "জেলা ভিত্তিক পৌরসভা ও ইউনিয়ন সভাপতি সম্মেলন"],
  ["org10_19", "মহানগরী ভিত্তিক ওয়ার্ড সভাপতি সম্মেলন"],
  ["org10_20", "উপজেলা/থানা ভিত্তিক ওয়ার্ড সভাপতি সম্মেলন"],
  ["org10_21", "ইউনিট সভাপতি ও সেক্রেটারী সম্মেলন"],
  ["org10_22", "সহযোগী সমাবেশ/সম্মেলন"],
  ["org10_23", "অন্যান্য শিক্ষক সমাবেশ, যুব সম্মেলন ইত্যাদি"],
];

// তারবিয়াত সারি ১–১৫: ১–৩ নম্বর সাধারণ সংখ্যা, ৪–১৫ নম্বর "১/০" আকারের জোড়া মান (টেক্সট)।
const TRB_ROWS_1_15: [string, string, string?][] = [
  ["trb_01", "ইউনিটে মোট তারবিয়াতি বৈঠক"],
  ["trb_02", "গণশিক্ষা বৈঠক"],
  ["trb_03", "গণ নফল ইবাদত"],
  ["trb_04", "সদস্য (রুকন) শিক্ষাশিবির/শিক্ষা বৈঠক", "জেলা/মহানগরীভিত্তিক শিক্ষাশিবির/শিক্ষা বৈঠক"],
  ["trb_05", "ইউনিট সভাপতি শিক্ষাশিবির/শিক্ষা বৈঠক"],
  ["trb_06", "বাছাইকৃত কর্মীদের শিক্ষাশিবির/শিক্ষা বৈঠক"],
  ["trb_07", "উপজেলা/থানা কর্মপরিষদ ও শূরা সদস্যদের শিক্ষাশিবির/শিক্ষা বৈঠক"],
  ["trb_08", "ছাত্র/ছাত্রী সংগঠনের সাবেক দায়িত্বশীলদের শিক্ষাশিবির/শিক্ষা বৈঠক"],
  ["trb_09", "পৌরসভা/ইউনিয়ন/ওয়ার্ড আমীর/শিক্ষাশিবির/শিক্ষা বৈঠক"],
  ["trb_10", "উপজেলা/থানাভিত্তিক শিক্ষাশিবির/শিক্ষা বৈঠক", "উপজেলা/থানাভিত্তিক শিক্ষাশিবির/শিক্ষা বৈঠক"],
  ["trb_11", "সদস্য (রুকন) শিক্ষাশিবির/শিক্ষা বৈঠক"],
  ["trb_12", "বাছাইকৃত কর্মীদের শিক্ষাশিবির/শিক্ষা বৈঠক/কর্মশালা"],
  ["trb_13", "কর্মীদের শিক্ষাশিবির/শিক্ষা বৈঠক"],
  ["trb_14", "সাবেক ছাত্র/ছাত্রী কর্মীদের প্রশিক্ষণ প্রোগ্রাম"],
  ["trb_15", "পৌরসভা/ইউনিয়ন/ওয়ার্ডভিত্তিক কর্মীদের শিক্ষা বৈঠক"],
];

function trbRow(key: string, label: string, group?: string): RowDef {
  const n = Number(key.slice(4));
  const r: RowDef = { label, cells: [], group };
  if (n <= 3) {
    r.cells = [num(`${key}_m`), num(`${key}_f`), num(`${key}_target`), num(`${key}_avgm`), num(`${key}_avgf`)];
  } else {
    r.cells = [txt(`${key}_m`), txt(`${key}_f`), txt(`${key}_target`), txt(`${key}_avgm`), txt(`${key}_avgf`)];
  }
  return r;
}

const TRB_HEADERS = ["ক্র.", "প্রোগ্রামের ধরন (পুরুষ ও মহিলা)", "মোট সংখ্যা: পুরুষ", "মোট সংখ্যা: মহিলা", "টার্গেট", "গড় উপস্থিতি: পুরুষ", "গড় উপস্থিতি: মহিলা"];

const STEP_5: StepDef = {
  n: 5,
  title: "সভা-সম্মেলন ও প্রশিক্ষণ",
  sections: [
    {
      id: "org9",
      title: "৯. সফর",
      tables: [
        table(["বিবরণ", "মোট সফর সংখ্যা"], [
          row("আমীরে জামায়াতের মোট সফর সংখ্যা", num("org9_amir")),
          row("কেন্দ্রীয় দায়িত্বশীলদের মোট সফর সংখ্যা", num("org9_central")),
          row("অঞ্চল টিম সদস্যদের মোট সফর সংখ্যা", num("org9_zone")),
          row("মহিলা বিভাগীয় কেন্দ্রীয়/অঞ্চল দায়িত্বশীলদের মোট সফর সংখ্যা", pair("org9_women")),
          row("জেলা/মহানগরী আমীরের মোট সফর সংখ্যা", num("org9_district_amir")),
          row("জেলা/মহানগরী কর্মপরিষদ সদস্যদের মোট সফর সংখ্যা", num("org9_district_council")),
          row("জেলা/মহানগরী মহিলা বিভাগীয় সেক্রেটারির মোট সফর সংখ্যা", num("org9_women_sec")),
          row("জেলা/মহানগরী মহিলা বিভাগীয় কর্মপরিষদ সদস্যদের মোট সফর সংখ্যা", num("org9_women_council")),
          row("উপজেলা/থানা আমীরদের মোট সফর সংখ্যা", num("org9_thana_amir")),
        ]),
      ],
    },
    {
      id: "org10",
      title: "১০. সাংগঠনিক সভা-সম্মেলন",
      tables: [
        table(["ক্র.", "কর্মসূচির বিবরণ (পুরুষ ও মহিলা)", "মোট সংখ্যা", "টার্গেট", "গড় উপস্থিতি"],
          ORG10_ROWS.map(([k, label]) => row(label, txt(`${k}_total`), txt(`${k}_target`), txt(`${k}_avg`))),
          { numbered: true }),
      ],
    },
    {
      id: "trb",
      title: "প্রশিক্ষণ — ক) তারবিয়াত (নৈতিক শিক্ষা ও সাংগঠনিক প্রশিক্ষণ)",
      tables: [
        table(TRB_HEADERS, TRB_ROWS_1_15.map(([k, l, g]) => trbRow(k, l, g)), { numbered: true }),
      ],
    },
  ],
};

// ===========================================================================
// ধাপ ৬ — প্রশিক্ষণ ক) তারবিয়াত (১৬–১৯) + খ) মানবসম্পদ উন্নয়ন +
//         সমাজ সংস্কার ও সমাজসেবা (১–৪)
// ===========================================================================
const TRB_ROWS_16_19: [string, string][] = [
  ["trb_16", "সদস্য (রুকন) পাঠচক্র"],
  ["trb_17", "কর্মী পাঠ চক্র/আলোচনা চক্র"],
  ["trb_18", "কুরআন স্টাডি সার্কেল"],
  ["trb_19", "দারস/সহীহ কুরআন তেলাওয়াত অনুশীলন"],
];

const HR2_ROWS: [string, string][] = [
  ["hr2_01", "দাওয়াত"],
  ["hr2_02", "সমাজকর্ম"],
  ["hr2_03", "মিডিয়া"],
  ["hr2_04", "আইসিটি"],
  ["hr2_05", "অফিস/ফিন্যান্সিয়াল ম্যানেজমেন্ট"],
  ["hr2_06", "ইংরেজি ভাষা"],
  ["hr2_07", "আরবী ভাষা"],
  ["hr2_08", "ট্রেডভিত্তিক কারিগরি প্রশিক্ষণ"],
];

// সমাজ-৩-এর ২৪টি কাজ (বাম/ডান জোড়া)
const SOC3_ITEMS: [string, string][] = [
  ["soc3_dev", "ছোট-ছোট উন্নয়নমূলক কাজ"],
  ["soc3_edu", "শিক্ষা সহায়তা প্রদান (মোট কতজনকে)"],
  ["soc3_event", "সামাজিক অনুষ্ঠানে অংশগ্রহণ/সহায়তা প্রদান (মোট সংখ্যা/কতজনকে)"],
  ["soc3_tech", "টেকনিক্যাল সেবা প্রদান (মোট কতজন/কতজনকে)"],
  ["soc3_dispute", "সামাজিক বিরোধ মীমাংসা"],
  ["soc3_online", "অনলাইনের মাধ্যমে সেবা প্রদান (মোট কতজনকে)"],
  ["soc3_human", "মানবিক সহায়তা প্রদান (মোট কতজনকে)"],
  ["soc3_tree", "বৃক্ষরোপন (মোট কতটি)"],
  ["soc3_loan", "কর্জে হাসানা প্রদান (মোট কতজনকে)"],
  ["soc3_aware", "জনসচেতনতামূলক প্রোগ্রাম (মোট কতটি)"],
  ["soc3_clean", "পরিষ্কার-পরিচ্ছন্নতা/মশক নিধন অভিযান (মোট কতটি/সংখ্যা)"],
  ["soc3_disaster", "দুর্যোগকালীন সহায়তা প্রদান (মোট কতজনকে)"],
  ["soc3_patient", "রোগীর পরিচর্যা/চিকিৎসা সহায়তা প্রদান (মোট কতজনকে)"],
  ["soc3_relief", "ত্রাণ বিতরণ (মোট কতজনকে)"],
  ["soc3_blood", "স্বেচ্ছায় রক্ত দান (মোট কতজন/কতজনকে)"],
  ["soc3_otherfaith", "ভিন্নধর্মাবলম্বীদের সেবা প্রদান (মোট কতজন/কতজনকে)"],
  ["soc3_maternal", "মাতৃত্বকালীন সময়ে সেবা প্রদান (মোট কতজনকে)"],
  ["soc3_ghusl", "মাইয়্যেতের গোসল (কতজনকে)"],
  ["soc3_newborn", "নবজাতক গিফট প্রদান (মোট কতজনকে)"],
  ["soc3_janaza", "জানাযায় অংশগ্রহণ (মোট কতটি)"],
  ["soc3_camp", "মেডিক্যাল ক্যাম্প (মোট কতটি)"],
  ["soc3_job", "স্বল্প পুঁজিতে কর্মসংস্থানের সহায়তা (কতজনকে)"],
  ["soc3_mosque", "জামে মসজিদ/মক্তব চালু"],
  ["soc3_other", "অন্যান্য"],
];

function soc3Rows(): RowDef[] {
  const rows: RowDef[] = [];
  for (let i = 0; i < SOC3_ITEMS.length; i += 2) {
    const [lk, ll] = SOC3_ITEMS[i];
    const [rk, rl] = SOC3_ITEMS[i + 1];
    rows.push(row2(ll, rl, txt(lk), txt(rk)));
  }
  return rows;
}

const STEP_6: StepDef = {
  n: 6,
  title: "মানবসম্পদ ও সমাজসেবা",
  sections: [
    {
      id: "trb2",
      title: "প্রশিক্ষণ — ক) তারবিয়াত (১৬–১৯)",
      tables: [
        table(["ক্র.", "প্রোগ্রামের ধরন", "মোট গ্রুপ সংখ্যা (পুরুষ/মহিলা)", "মোট অধিবেশন সংখ্যা (পুরুষ/মহিলা)", "গড় উপস্থিতি (পুরুষ/মহিলা)"],
          TRB_ROWS_16_19.map(([k, l]) => row(l, pair(`${k}_groups`), pair(`${k}_sessions`), pair(`${k}_avg`))),
          { numbered: true }),
      ],
    },
    {
      id: "hr1",
      title: "খ) মানবসম্পদ উন্নয়ন — ১. সাংগঠনিক কার্যক্রম",
      tables: [
        table(["বিবরণ", "সংখ্যা"], [
          row("মানবসম্পদ বিভাগীয় কমিটির বৈঠক সংখ্যা", num("hr1_meetings")),
          row("উপজেলা/থানা মানবসম্পদ কমিটি সংখ্যা/বৈঠক সংখ্যা", pair("hr1_thana")),
          row("জনশক্তির ক্যারিয়ার মোটিভেশন প্রোগ্রাম সংখ্যা", num("hr1_motivation")),
        ]),
      ],
    },
    {
      id: "hr2",
      title: "২. প্রশিক্ষণ কোর্স",
      tables: [
        table(["ক্রমিক", "প্রশিক্ষণ কোর্সের নাম", "পরিচালিত কোর্স সংখ্যা", "কোর্স সম্পন্নকারী সংখ্যা", "অন্য প্রতিষ্ঠান হতে কোর্স সম্পন্নকারী সংখ্যা", "মোট কতজন"],
          HR2_ROWS.map(([k, l]) => row(l, txt(`${k}_courses`), txt(`${k}_completed`), txt(`${k}_other`), txt(`${k}_total`))),
          {
            numbered: true,
            note: "ট্রেডভিত্তিক কারিগরি প্রশিক্ষণ কোর্সের আওতায় ফার্মিং (পোল্ট্রি, ফিসারিজ, ডেইরি), সেলাই/এমব্রয়ডারি মেশিন অপারেটর, ড্রাইভিং কম অটোমেকানিক, রন্ধন শিল্প, হস্তশিল্প/ন্যাপকিন, তাঁত শিল্প/বুটিকস, হস্ত শিল্প, ইলেকট্রিক্যাল এন্ড ইলেকট্রনিক্স সার্ভিসিং, সিভিল কনস্ট্রাকশন/প্লাম্বিং, আইসিটি ইত্যাদি কোর্সসমূহের বাস্তবায়ন রিপোর্টের যোগফল এখানে বসাতে হবে।",
          }),
      ],
    },
    {
      id: "soc1",
      title: "সমাজ সংস্কার ও সমাজসেবা — ১. প্রশিক্ষিত সমাজকর্মী তৈরি",
      tables: [
        table(["মোট প্রশিক্ষিত সমাজকর্মীর সংখ্যা", "এ বছর কয়টি প্রশিক্ষণ কোর্স হয়েছে", "টার্গেট", "এ বছর কতজন প্রশিক্ষণ কোর্স সম্পন্ন করেছে", "টার্গেট"], [
          row("", num("soc1_trained"), num("soc1_courses"), num("soc1_target1"), num("soc1_completed"), num("soc1_target2")),
        ], { noLabel: true, note: "প্রশিক্ষিত সমাজকর্মী বলতে কেন্দ্রীয় মডিউলের আলোকে সমাজকর্ম মাস্টার ট্রেইনার দ্বারা প্রশিক্ষণপ্রাপ্ত জনশক্তিকেই বুঝানো হয়েছে।" }),
      ],
    },
    {
      id: "soc2",
      title: "২. ব্যক্তিগত উদ্যোগে সামাজিক কাজ",
      tables: [
        table(["বিবরণ", "সংখ্যা", "বিবরণ", "সংখ্যা"], [
          row2("মোট কতজন জনশক্তি ব্যক্তিগত উদ্যোগে সামাজিক কাজ করেছেন", "মোট সেবাপ্রাপ্ত সংখ্যা",
            num("soc2_workers"), num("soc2_beneficiaries")),
        ]),
      ],
    },
    {
      id: "soc3",
      title: "৩. সামষ্টিক/সেবা টিমের মাধ্যমে সামাজিক কাজ",
      tables: [
        table(["বিবরণ", "সংখ্যা"], [
          row("সাধারণ সেবা টিম সংখ্যা", num("soc3_general")),
          row("টেকনিক্যাল সেবা টিম সংখ্যা", num("soc3_technical")),
          row("স্বেচ্ছাসেবক টিম সংখ্যা", num("soc3_volunteer")),
        ]),
        table(["বিবরণ", "সংখ্যা", "বিবরণ", "সংখ্যা"], soc3Rows()),
      ],
    },
    {
      id: "soc4",
      title: "৪. প্রাতিষ্ঠানিক উদ্যোগে সামাজিক কাজ",
      tables: [
        table(["বিবরণ", "মোট সংখ্যা", "কতটি সাংগঠনিক থানায়", "কতটি সাংগঠনিক ওয়ার্ডে"], [
          row("সামাজিক প্রতিষ্ঠান রয়েছে", num("soc4_inst"), num("soc4_inst_thana"), num("soc4_inst_ward")),
          row("প্রতিষ্ঠানভিত্তিক সামাজিক কাজ হয়েছে", num("soc4_works"), num("soc4_works_thana"), num("soc4_works_ward")),
          row("নতুন সামাজিক প্রতিষ্ঠান চালু করা হয়েছে", num("soc4_new"), num("soc4_new_thana"), num("soc4_new_ward")),
        ]),
      ],
    },
  ],
};

// ===========================================================================
// ধাপ ৭ — সমাজ সংস্কার (৫–৭) + রাষ্ট্রীয় সংস্কার ও সংশোধন (১–৫)
// ===========================================================================
const STEP_7: StepDef = {
  n: 7,
  title: "স্বাস্থ্য-শিক্ষা ও রাষ্ট্রীয় সংস্কার",
  sections: [
    {
      id: "soc5",
      title: "৫. স্বাস্থ্য ও পরিবার কল্যাণমূলক কাজ",
      tables: [
        table(["বিবরণ", "সংখ্যা", "বিবরণ", "সংখ্যা"], [
          row2("বিশেষজ্ঞ ডাক্তার তৈরীতে সহযোগিতা (কতজনকে)", "স্বাস্থ্য শিক্ষা ট্রেনিং সেন্টার প্রতিষ্ঠা সংখ্যা",
            num("soc5_doctor"), num("soc5_training_center")),
          row2("স্বাস্থ্যকর্মী তৈরী সংখ্যা", "স্বাস্থ্য শিক্ষামূলক প্রশিক্ষণ প্রোগ্রাম সংখ্যা",
            num("soc5_healthworker"), num("soc5_health_prog")),
          row2("নার্স তৈরী সংখ্যা", "মোট অংশগ্রহণকারীর সংখ্যা",
            num("soc5_nurse"), num("soc5_participants")),
          row2("ধাত্রী তৈরী সংখ্যা", "মোট কতজন স্বাস্থ্যসেবা কাজে অংশগ্রহণ করেছেন",
            num("soc5_midwife"), num("soc5_health_workers")),
          row2("প্যারামেডিক প্রশিক্ষণ প্রোগ্রাম সংখ্যা", "মোট সেবাপ্রাপ্ত সংখ্যা",
            num("soc5_paramedic"), num("soc5_beneficiaries")),
          row("অন্যান্য (স্বাস্থ্য বিষয়ক সেমিনার, হেলথ ক্যাম্প)", num("soc5_other")),
        ]),
      ],
    },
    {
      id: "soc6",
      title: "৬. শিক্ষা ও গবেষণামূলক কার্যক্রম",
      tables: [
        table(["বিবরণ", "সংখ্যা", "টার্গেট", "বিবরণ", "সংখ্যা", "টার্গেট"], [
          row2("আদর্শ শিক্ষক তৈরী", "গবেষক তৈরী", num("soc6_teacher"), num("soc6_teacher_t"), num("soc6_researcher"), num("soc6_researcher_t")),
          row2("আদর্শ শিক্ষা প্রতিষ্ঠান প্রতিষ্ঠাকরণ", "গবেষণা প্রতিষ্ঠান প্রতিষ্ঠাকরণ", num("soc6_inst"), num("soc6_inst_t"), num("soc6_res_inst"), num("soc6_res_inst_t")),
          row2("শিক্ষা সেমিনার", "আলোচনা সভা", num("soc6_seminar"), num("soc6_seminar_t"), num("soc6_discussion"), num("soc6_discussion_t")),
        ]),
      ],
    },
    {
      id: "soc7",
      title: "৭. সামাজিক কাজের জন্য মোট আয়ের কত শতাংশ ব্যয় হয়েছে",
      tables: [
        table(["বিবরণ", "শতাংশ (%)"], [
          row("সামাজিক কাজের জন্য মোট আয়ের কত শতাংশ ব্যয় হয়েছে", dec("soc7_pct")),
        ]),
      ],
    },
    {
      id: "st1",
      title: "রাষ্ট্রীয় সংস্কার ও সংশোধন — ১. রাজনৈতিক ও প্রশাসনিক যোগাযোগ",
      tables: [
        table(["যোগাযোগের ধরন", "মোট কতজন যোগাযোগ করেছেন", "মোট কতজনের সাথে যোগাযোগ হয়েছে"], [
          row("রাজনৈতিক ব্যক্তিবর্গ", num("st1_political_by"), num("st1_political_with")),
          row("প্রশাসনিক ব্যক্তিবর্গ", num("st1_admin_by"), num("st1_admin_with")),
        ]),
      ],
    },
    {
      id: "st2",
      title: "২. কর্মসূচী বাস্তবায়ন",
      tables: [
        table(["কর্মসূচির বিবরণ", "মোট সংখ্যা", "গড় উপস্থিতি"], [
          row("কেন্দ্র ঘোষিত রাজনৈতিক কর্মসূচী পালন", txt("st2_central_total"), txt("st2_central_avg")),
          row("স্থানীয়ভাবে ঘোষিত কর্মসূচী: জনসভা/সমাবেশ/মিছিল", txt("st2_local_total"), txt("st2_local_avg")),
          row("সেমিনার/সিম্পোজিয়াম/আলোচনা সভা", txt("st2_seminar_total"), txt("st2_seminar_avg")),
          row("গোলটেবিল বৈঠক/মতবিনিময়", txt("st2_round_total"), txt("st2_round_avg")),
          row("আন্তর্জাতিক ইস্যু", txt("st2_intl_total"), txt("st2_intl_avg")),
          row("পোস্টার/লিফলেট/বুকলেট/স্মারকলিপি বিতরণ", txt("st2_dist_total"), txt("st2_dist_avg")),
        ]),
      ],
    },
    {
      id: "st3",
      title: "৩. জাতীয় ও আন্তর্জাতিক দিবস পালন",
      tables: [
        table(["দিবসসমূহ", "মোট প্রোগ্রাম সংখ্যা", "গড় উপস্থিতি", "দিবসসমূহ", "মোট প্রোগ্রাম সংখ্যা", "গড় উপস্থিতি"], [
          row2("স্বাধীনতা ও জাতীয় দিবস", "আন্তর্জাতিক মাতৃভাষা দিবস",
            num("st3_independence"), txt("st3_independence_avg"), num("st3_mother_lang"), txt("st3_mother_lang_avg")),
          row2("বিজয় দিবস", "আন্তর্জাতিক নারী দিবস",
            num("st3_victory"), txt("st3_victory_avg"), num("st3_women"), txt("st3_women_avg")),
          row2("শহীদ বুদ্ধিজীবী দিবস", "মে দিবস",
            num("st3_intellectual"), txt("st3_intellectual_avg"), num("st3_mayday"), txt("st3_mayday_avg")),
          row("অন্যান্য- আন্তর্জাতিক যুব দিবস, ঈদ ইত্যাদি",
            num("st3_other"), txt("st3_other_avg")),
        ]),
      ],
    },
    {
      id: "st4",
      title: "৪. জাতীয় ও স্থানীয় নির্বাচনভিত্তিক কার্যক্রম",
      tables: [
        table(["নির্বাচনের ধরন", "মোট সংখ্যা", "মোট নমিনী/প্রার্থী সংখ্যা", "অংশগ্রহণ সংখ্যা", "নির্বাচিত সংখ্যা: এমপি/মেয়র", "চেয়ারম্যান", "ভাইস-চেয়ারম্যান (পু/ম)", "কাউন্সিলর/মেম্বার (পু/ম)", "দ্বিতীয় অবস্থান (পু/ম)"], [
          row("সংসদীয় আসন", txt("st4a_parl_total"), num("st4a_parl_nom"), num("st4a_parl_part"), num("st4a_parl_mp"), num("st4a_parl_chair"), pair("st4a_parl_vice"), pair("st4a_parl_coun"), pair("st4a_parl_second")),
          row("সিটি কর্পো:/পৌরসভা", txt("st4a_city_total"), num("st4a_city_nom"), num("st4a_city_part"), num("st4a_city_mp"), num("st4a_city_chair"), pair("st4a_city_vice"), pair("st4a_city_coun"), pair("st4a_city_second")),
          row("উপজেলা পরিষদ", txt("st4a_upazila_total"), num("st4a_upazila_nom"), num("st4a_upazila_part"), num("st4a_upazila_mp"), num("st4a_upazila_chair"), pair("st4a_upazila_vice"), pair("st4a_upazila_coun"), pair("st4a_upazila_second")),
          row("ইউনিয়ন পরিষদ", txt("st4a_union_total"), num("st4a_union_nom"), num("st4a_union_part"), num("st4a_union_mp"), num("st4a_union_chair"), pair("st4a_union_vice"), pair("st4a_union_coun"), pair("st4a_union_second")),
        ]),
        table(["প্রস্তুতিমূলক কার্যক্রমের ধরন", "মোট সংখ্যা", "বৃদ্ধি", "টার্গেট"], [
          row("ভোট কেন্দ্র (জাতীয়/স্থানীয়) সিটি/উপজেলা", txt("st4b_center_total"), txt("st4b_center_g"), txt("st4b_center_t")),
          row("ভোট কেন্দ্র কমিটি", txt("st4b_committee_total"), txt("st4b_committee_g"), txt("st4b_committee_t")),
          row("কেন্দ্র/বুথভিত্তিক ইউনিট", txt("st4b_booth_total"), txt("st4b_booth_g"), txt("st4b_booth_t")),
          row("জেলা-মহানগরী/উপজেলা/থানা/পৌরসভা/ইউনিয়ন/ওয়ার্ডভিত্তিক নির্বাচন পরিচালনা কমিটির বৈঠক সংখ্যা", txt("st4b_meeting_total"), txt("st4b_meeting_g"), txt("st4b_meeting_t")),
        ]),
      ],
    },
    {
      id: "st5",
      title: "৫. প্রচার ও মিডিয়া",
      tables: [
        table(["নির্বাচন সংখ্যা", "মোট পদ সংখ্যা", "অংশগ্রহণকৃত পদ সংখ্যা", "নির্বাচিত পদ সংখ্যা"], [
          row("", num("st5a_elections"), num("st5a_posts"), num("st5a_participated"), num("st5a_elected")),
        ], { noLabel: true }),
        table(["বিবরণ", "সংখ্যা", "বিবরণ", "সংখ্যা"], [
          row2("প্রেস বিজ্ঞপ্তি/বিবৃতি প্রদান সংখ্যা", "সামাজিক যোগাযোগ মাধ্যমে পোস্ট/লাইভ প্রোগ্রাম সংখ্যা",
            pair("st5b_press"), pair("st5b_social")),
          row2("প্রতিবাদ লিপি প্রেরণ সংখ্যা", "টিভি/রেডিও/অনলাইনে ইন্টারভিউ প্রদান সংখ্যা",
            num("st5b_protest"), num("st5b_interview")),
        ]),
      ],
    },
  ],
};

// ===========================================================================
// ধাপ ৮ — রাষ্ট্রীয় সংস্কার (৬–১০) + আমীরের মন্তব্য + স্বাক্ষর
// ===========================================================================
const STEP_8: StepDef = {
  n: 8,
  title: "আইন-মানবাধিকার ও মন্তব্য",
  sections: [
    {
      id: "st6",
      title: "৬. আইন ও বিচার",
      tables: [
        table(["নির্বাচন সংখ্যা", "মোট পদ সংখ্যা", "অংশগ্রহণকৃত পদ সংখ্যা", "নির্বাচিত পদ সংখ্যা"], [
          row("", num("st6a_elections"), num("st6a_posts"), num("st6a_participated"), num("st6a_elected")),
        ], { noLabel: true }),
        table(["বিবরণ", "সংখ্যা", "বিবরণ", "সংখ্যা"], [
          row2("আইন বিষয়ক কমিটি/সেল গঠন সংখ্যা", "আইনজীবী জনশক্তি সংখ্যা",
            num("st6b_committee"), num("st6b_lawyers")),
          row2("আইনি সহায়তা প্রদান সংখ্যা", "নতুন আইনজীবী তৈরী সংখ্যা",
            num("st6b_aid"), num("st6b_new")),
        ]),
      ],
    },
    {
      id: "st7",
      title: "৭. মানবাধিকার",
      tables: [
        table(["বিবরণ", "সংখ্যা", "বিবরণ", "সংখ্যা"], [
          row2("মানবাধিকার সংগঠন প্রতিষ্ঠার সংখ্যা", "জাতীয় ও আন্তর্জাতিক মানবাধিকার সংস্থার শাখা চালুকরণ সংখ্যা",
            num("st7_org"), num("st7_branch")),
        ]),
        table(["বিবরণ", "সংখ্যা", "বৃদ্ধি", "টার্গেট"], [
          row("মানবাধিকার কর্মী তৈরী", num("st7_workers"), txt("st7_workers_g"), num("st7_workers_t")),
        ]),
      ],
    },
    {
      id: "st8",
      title: "৮. শিল্প ও বাণিজ্য",
      tables: [
        table(["নির্বাচনের ধরন", "নির্বাচন সংখ্যা", "মোট পদ সংখ্যা", "অংশগ্রহণকৃত পদ সংখ্যা", "নির্বাচিত পদ সংখ্যা"], [
          row("চেম্বার অব কমার্স", num("st8a_chamber_e"), num("st8a_chamber_posts"), num("st8a_chamber_part"), num("st8a_chamber_elected")),
          row("ব্যবসায়ী সমিতি/বাজার কমিটি", num("st8a_traders_e"), num("st8a_traders_posts"), num("st8a_traders_part"), num("st8a_traders_elected")),
          row("অন্যান্য", num("st8a_other_e"), num("st8a_other_posts"), num("st8a_other_part"), num("st8a_other_elected")),
        ]),
        table(["বিবরণ", "সংখ্যা"], [
          row("শিল্প ও ব্যবসা বিষয়ক সভা/সেমিনার সংখ্যা", txt("st8b_meetings")),
        ]),
      ],
    },
    {
      id: "st9",
      title: "৯. উদ্যোক্তা ও বিশেষজ্ঞ তৈরী",
      tables: [
        table(["বিবরণ", "সংখ্যা", "বৃদ্ধি", "টার্গেট", "বিবরণ", "সংখ্যা", "বৃদ্ধি", "টার্গেট"], [
          row2("আইটি উদ্যোক্তা তৈরী", "অর্থনীতিবিদ",
            num("st9_it"), txt("st9_it_g"), num("st9_it_t"), num("st9_economist"), txt("st9_economist_g"), num("st9_economist_t")),
          row2("কৃষি উদ্যোক্তা তৈরী", "বিশেষজ্ঞ প্রকৌশলী তৈরী",
            num("st9_agri"), txt("st9_agri_g"), num("st9_agri_t"), num("st9_engineer"), txt("st9_engineer_g"), num("st9_engineer_t")),
          row2("উদ্যোক্তা তৈরী (সেবা ও ব্যবসা-বাণিজ্য)", "আইটি বিশেষজ্ঞ তৈরী",
            num("st9_service"), txt("st9_service_g"), num("st9_service_t"), num("st9_it_expert"), txt("st9_it_expert_g"), num("st9_it_expert_t")),
          row2("শিল্পোদ্যোক্তা তৈরী", "কৃষি বিশেষজ্ঞ তৈরী",
            num("st9_industrial"), txt("st9_industrial_g"), num("st9_industrial_t"), num("st9_agri_expert"), txt("st9_agri_expert_g"), num("st9_agri_expert_t")),
          row("অন্যান্য (নারী উদ্যোক্তা)", num("st9_other"), txt("st9_other_g"), num("st9_other_t")),
        ]),
      ],
    },
    {
      id: "st10",
      title: "১০. অন্যান্য কর্মসূচী",
      tables: [
        table(["বিবরণ", "সংখ্যা", "বিবরণ", "সংখ্যা"], [
          row2("বিজ্ঞান ও তথ্যপ্রযুক্তি বিষয়ক ক্যাম্পেইন সংখ্যা", "অন্যান্য (সমাবেশ- ১)",
            num("st10_science"), num("st10_other")),
        ]),
      ],
    },
  ],
};

export const STEPS: StepDef[] = [STEP_1, STEP_2, STEP_3, STEP_4, STEP_5, STEP_6, STEP_7, STEP_8];

// --- রেজিস্ট্রি থেকে তৈরি সূচি ---
export interface FlatCell extends CellDef { step: number; section: string; table: string | undefined; label: string; }
export const ALL_CELLS: FlatCell[] = [];
for (const step of STEPS) {
  for (const sec of step.sections) {
    for (const t of sec.tables) {
      for (const r of t.rows) {
        for (const c of r.cells) ALL_CELLS.push({ ...c, step: step.n, section: sec.title, table: t.title, label: r.label });
      }
    }
  }
}
export const CELL_MAP: Record<string, FlatCell> = Object.fromEntries(ALL_CELLS.map((c) => [c.key, c]));
export const INPUT_CELLS = ALL_CELLS.filter((c) => c.type !== "auto" && c.type !== "autoText");
export const AUTO_CELLS = ALL_CELLS.filter((c) => c.type === "auto" || c.type === "autoText");

/** মন্তব্য/স্বাক্ষরের মেটা ঘর (রিপোর্টের কলামে থাকে, ধাপ ৮-এর শেষে লেখা হয়)। */
export const COMMENT_META_FIELDS: MetaFieldDef[] = [
  { key: "amir_comment", label: "জেলা/মহানগরী আমীরের মন্তব্য", type: "text" },
  { key: "signature_name", label: "স্বাক্ষর (নাম)", type: "text" },
  { key: "signature_date", label: "তারিখ", type: "date" },
];
