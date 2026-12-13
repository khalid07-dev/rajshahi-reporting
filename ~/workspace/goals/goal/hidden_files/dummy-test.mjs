// ../goals/goal/hidden_files/dummy-test.ts
import { readFileSync } from "node:fs";

// src/lib/fields.ts
var num = (key) => ({ key, type: "number" });
var pair = (key) => ({ key, type: "pair" });
var txt = (key) => ({ key, type: "text" });
var dec = (key) => ({ key, type: "decimal" });
var auto = (key, of) => ({ key, type: "auto", autoOf: of });
var autoTxt = (key, of) => ({ key, type: "autoText", autoOf: of });
var growth = (key, prev, curr) => ({
  key,
  type: "text",
  derived: { kind: "growth", prev, curr }
});
var rate = (key, curr, target) => ({
  key,
  type: "text",
  derived: { kind: "rate", curr, target }
});
var row = (label, ...cells) => ({ label, cells });
var row2 = (label, label2, ...cells) => ({ label, label2, cells });
var table = (headers, rows, opts) => ({
  headers,
  rows,
  ...opts
});
var STEP_1 = {
  n: 1,
  title: "\u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u0993 \u09A4\u09BE\u09AC\u09B2\u09C0\u0997",
  sections: [
    {
      id: "k",
      title: "\u0995) \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u0993 \u09A4\u09BE\u09AC\u09B2\u09C0\u0997",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F", "\u09AA\u09C1\u09B0\u09C1\u09B7", "\u09AE\u09B9\u09BF\u09B2\u09BE"], [
          row(
            "\u0995\u09A4\u099F\u09BF \u0997\u09CD\u09B0\u09C1\u09AA \u09AC\u09C7\u09B0 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
            auto("k1_groups_total", ["k1_groups_m", "k1_groups_f"]),
            num("k1_groups_m"),
            num("k1_groups_f")
          ),
          row(
            "\u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3\u0995\u09BE\u09B0\u09C0\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            auto("k1_part_total", ["k1_part_m", "k1_part_f"]),
            num("k1_part_m"),
            num("k1_part_f")
          ),
          row(
            "\u0995\u09A4\u099C\u09A8\u09C7\u09B0 \u09A8\u09BF\u0995\u099F \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
            auto("k1_reached_total", ["k1_reached_m", "k1_reached_f"]),
            num("k1_reached_m"),
            num("k1_reached_f")
          ),
          row(
            "\u0995\u09A4\u099C\u09A8 \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u09A8",
            auto("k1_assoc_total", ["k1_assoc_m", "k1_assoc_f"]),
            num("k1_assoc_m"),
            num("k1_assoc_f")
          )
        ], { title: "\u09E7. \u0987\u0989\u09A8\u09BF\u099F\u09C7 \u09A8\u09BF\u09AF\u09BC\u09AE\u09BF\u09A4 \u0997\u09CD\u09B0\u09C1\u09AA\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4" }),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AA\u09C1\u09B0\u09C1\u09B7: \u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8)", "\u09AA\u09C1\u09B0\u09C1\u09B7: \u0995\u09B0\u09CD\u09AE\u09C0", "\u09AE\u09B9\u09BF\u09B2\u09BE: \u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8)", "\u09AE\u09B9\u09BF\u09B2\u09BE: \u0995\u09B0\u09CD\u09AE\u09C0"], [
          row("\u09AE\u09CB\u099F \u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("k2a_man_m_rukn"), num("k2a_man_m_karmi"), num("k2a_man_f_rukn"), num("k2a_man_f_karmi")),
          row("\u0995\u09A4\u099C\u09A8 \u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u0997\u09A4\u09AD\u09BE\u09AC\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09C0 \u0995\u09BE\u099C \u0995\u09B0\u09C7\u099B\u09C7\u09A8", num("k2a_work_m_rukn"), num("k2a_work_m_karmi"), num("k2a_work_f_rukn"), num("k2a_work_f_karmi"))
        ], { title: "\u09E8. \u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u0997\u09A4 \u0993 \u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4" }),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F", "\u09AA\u09C1\u09B0\u09C1\u09B7", "\u09AE\u09B9\u09BF\u09B2\u09BE"], [
          row(
            "\u0995\u09A4\u099C\u09A8\u09C7\u09B0 \u09A8\u09BF\u0995\u099F \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
            auto("k2b_reached_total", ["k2b_reached_m", "k2b_reached_f"]),
            num("k2b_reached_m"),
            num("k2b_reached_f")
          ),
          row(
            "\u0995\u09A4\u099C\u09A8 \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u09A8",
            auto("k2b_assoc_total", ["k2b_assoc_m", "k2b_assoc_f"]),
            num("k2b_assoc_m"),
            num("k2b_assoc_f")
          )
        ]),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F", "\u09AA\u09C1\u09B0\u09C1\u09B7", "\u09AE\u09B9\u09BF\u09B2\u09BE"], [
          row(
            "\u0995\u09A4\u099C\u09A8\u09C7\u09B0 \u09A8\u09BF\u0995\u099F \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
            auto("k3_reached_total", ["k3_reached_m", "k3_reached_f"]),
            num("k3_reached_m"),
            num("k3_reached_f")
          ),
          row(
            "\u0995\u09A4\u099C\u09A8 \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u09A8",
            auto("k3_assoc_total", ["k3_assoc_m", "k3_assoc_f"]),
            num("k3_assoc_m"),
            num("k3_assoc_f")
          )
        ], { title: "\u09E9. \u09B8\u09BE\u09A7\u09BE\u09B0\u09A3 \u09B8\u09AD\u09BE/\u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09BF \u09B8\u09AD\u09BE \u0993 \u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF \u0995\u09BE\u09B0\u09CD\u09AF\u0995\u09CD\u09B0\u09AE\u09C7\u09B0 \u09AE\u09BE\u09A7\u09CD\u09AF\u09AE\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4" }),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u0997\u09CD\u09B0\u09C1\u09AA \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AE\u09CB\u099F \u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3\u0995\u09BE\u09B0\u09C0\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u09C7\u09B0 \u09A8\u09BF\u0995\u099F \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", "\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8 \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u09A8"], [
          row("\u0997\u09A3\u09B8\u0982\u09AF\u09CB\u0997 \u09A6\u09B2/\u09AA\u0995\u09CD\u09B7 (\u09AA\u09C1\u09B0\u09C1\u09B7/\u09AE\u09B9\u09BF\u09B2\u09BE)", pair("k4_dol_groups"), pair("k4_dol_part"), pair("k4_dol_reached"), pair("k4_dol_assoc")),
          row("\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE: \u0998\u09CB\u09B7\u09BF\u09A4 \u0997\u09A3\u09B8\u0982\u09AF\u09CB\u0997 \u0993 \u09A6\u09BE\u0993:\u0985\u09AD\u09BF\u09AF\u09BE\u09A8 (\u09AA\u09C1/\u09AE)", pair("k4_dec_groups"), pair("k4_dec_part"), pair("k4_dec_reached"), pair("k4_dec_assoc")),
          row("\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8\u09C0 \u0986\u09B8\u09A8\u09C7 \u0997\u09A3\u09B8\u0982\u09AF\u09CB\u0997 \u09B8\u09AA\u09CD\u09A4\u09BE\u09B9 (\u09AA\u09C1/\u09AE)", pair("k4_elec_groups"), pair("k4_elec_part"), pair("k4_elec_reached"), pair("k4_elec_assoc")),
          row("\u0989\u09B2\u09BE\u09AE\u09BE/\u09AA\u09C7\u09B6\u09BE\u099C\u09C0\u09AC\u09C0 \u0997\u09A3\u09B8\u0982\u09AF\u09CB\u0997 \u09B8\u09AA\u09CD\u09A4\u09BE\u09B9", pair("k4_ulama_groups"), pair("k4_ulama_part"), pair("k4_ulama_reached"), pair("k4_ulama_assoc")),
          row("\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF (\u09B8\u09BF\u09B0\u09BE\u09A4\u09C1\u09A8\u09CD\u09A8\u09AC\u09C0 \u09B8\u09BE:) (\u09AA\u09C1/\u09AE)", pair("k4_other_groups"), pair("k4_other_part"), pair("k4_other_reached"), pair("k4_other_assoc"))
        ], {
          title: "\u09EA. \u0997\u09A3\u09B8\u0982\u09AF\u09CB\u0997 \u0993 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09BF \u0985\u09AD\u09BF\u09AF\u09BE\u09A8 \u09AA\u09BE\u09B2\u09A8",
          note: "\u0997\u09A3\u09B8\u0982\u09AF\u09CB\u0997 \u0985\u09AD\u09BF\u09AF\u09BE\u09A8 \u09AA\u09BE\u09B2\u09A8\u09C7\u09B0 \u09B8\u09AE\u09AF\u09BC \u0987\u0989\u09A8\u09BF\u099F \u09A5\u09C7\u0995\u09C7 \u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE \u09AA\u09B0\u09CD\u09AF\u09A8\u09CD\u09A4 \u0997\u09CD\u09B0\u09C1\u09AA \u09B8\u0982\u0996\u09CD\u09AF\u09BE, \u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u0997\u09A4 \u0993 \u0997\u09CD\u09B0\u09C1\u09AA\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF \u09AC\u09C3\u09A6\u09CD\u09A7\u09BF \u09B8\u0982\u0996\u09CD\u09AF\u09BE \u09B6\u09C1\u09A7\u09C1\u09AE\u09BE\u09A4\u09CD\u09B0 \u098F\u0987 \u099B\u0995\u09C7\u0987 \u09AC\u09B8\u09BE\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964"
        })
      ]
    },
    {
      id: "kh1",
      title: "\u0996) \u09AC\u09BF\u09AD\u09BE\u0997 \u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09A4\u09A5\u09CD\u09AF \u2014 \u09E7. \u09A4\u09BE\u09B2\u09BF\u09AE\u09C1\u09B2 \u0995\u09C1\u09B0\u0986\u09A8\u09C7\u09B0 \u09AE\u09BE\u09A7\u09CD\u09AF\u09AE\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8) (\u09AA\u09C1/\u09AE)", "\u0995\u09B0\u09CD\u09AE\u09C0 (\u09AA\u09C1/\u09AE)", "\u09AE\u09CB\u099F"], [
          row(
            "\u0995\u09A4\u099C\u09A8 \u0995\u09C1\u09B0\u0986\u09A8 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 \u0995\u09B0\u09C7\u099B\u09C7\u09A8",
            pair("t1a_taught_rukn"),
            pair("t1a_taught_karmi"),
            auto("t1a_taught_total", ["t1a_taught_rukn", "t1a_taught_karmi"])
          ),
          row(
            "\u0995\u09A4\u099C\u09A8\u0995\u09C7 \u0995\u09C1\u09B0\u0986\u09A8 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 \u0995\u09B0\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
            pair("t1a_taughtto_rukn"),
            pair("t1a_taughtto_karmi"),
            auto("t1a_taughtto_total", ["t1a_taughtto_rukn", "t1a_taughtto_karmi"])
          )
        ], { title: "\u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u0997\u09A4 \u0989\u09A6\u09CD\u09AF\u09CB\u0997" }),
        table(["\u09B8\u09BE\u09AE\u09B7\u09CD\u099F\u09BF\u0995 \u0989\u09A6\u09CD\u09AF\u09CB\u0997", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AE\u09CB\u099F \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("\u0995\u09C1\u09B0\u0986\u09A8 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0 \u0997\u09CD\u09B0\u09C1\u09AA", num("t1b_group_count"), num("t1b_group_students")),
          row("\u09AE\u0995\u09CD\u09A4\u09AC/\u09AB\u09CB\u09B0\u0995\u09BE\u09A8\u09BF\u09AF\u09BC\u09BE \u09AE\u09BE\u09A6\u09CD\u09B0\u09BE\u09B8\u09BE", pair("t1b_maktab"), pair("t1b_maktab_students"))
        ]),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8 \u09B8\u09B9\u09C0\u09B9 \u09A4\u09C7\u09B2\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09B6\u09BF\u0996\u09C7\u099B\u09C7\u09A8", num("t1b_learned")),
          row("\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u09C7\u09B0 \u09A8\u09BF\u0995\u099F \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7 (\u09AA\u09C1/\u09AE)", pair("t1b_reached")),
          row("\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8 \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u09A8 (\u09AA\u09C1/\u09AE)", pair("t1b_assoc"))
        ]),
        table(["\u09B8\u09B0\u09CD\u09AC\u09AE\u09CB\u099F \u09AE\u09C1\u09AF\u09BC\u09BE\u09B2\u09CD\u09B2\u09BF\u09AE/\u09AE\u09C1\u09AF\u09BC\u09BE\u09B2\u09CD\u09B2\u09BF\u09AE\u09BE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AE\u09CB\u099F", "\u09AA\u09C1\u09B0\u09C1\u09B7", "\u09AE\u09B9\u09BF\u09B2\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AA\u09C1\u09B0\u09C1\u09B7", "\u09AE\u09B9\u09BF\u09B2\u09BE"], [
          row(
            "\u09B8\u09B0\u09CD\u09AC\u09AE\u09CB\u099F",
            auto("t1c_total", ["t1c_m", "t1c_f"]),
            num("t1c_m"),
            num("t1c_f"),
            auto("t1c_growth_total", ["t1c_gm", "t1c_gf"]),
            num("t1c_gm"),
            num("t1c_gf")
          )
        ])
      ]
    }
  ]
};
var TOTAL_DAWAT_KEY = "hdr_total_dawat";
var TOTAL_DAWAT_PARTS = [
  "k1_reached_total",
  "k2b_reached_total",
  "k3_reached_total",
  "k4_dol_reached",
  "k4_dec_reached",
  "k4_elec_reached",
  "k4_ulama_reached",
  "k4_other_reached"
];
var STEP_2 = {
  n: 2,
  title: "\u09AC\u09BF\u09AD\u09BE\u0997 \u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09A4\u09A5\u09CD\u09AF",
  sections: [
    {
      id: "kh2",
      title: "\u09E8. \u0997\u09CD\u09B0\u09BE\u09AE \u0993 \u09AE\u09B9\u09B2\u09CD\u09B2\u09BE\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u0997\u09CD\u09B0\u09BE\u09AE/\u09AE\u09B9\u09B2\u09CD\u09B2\u09BE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF"], [
          row("\u09B8\u09B0\u0995\u09BE\u09B0\u09C0 \u09B9\u09BF\u09B8\u09BE\u09AC\u09C7 \u0997\u09CD\u09B0\u09BE\u09AE/\u09AE\u09B9\u09B2\u09CD\u09B2\u09BE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", pair("v2_govt"), txt("v2_govt_g")),
          row("\u09AE\u09CB\u099F \u0997\u09CD\u09B0\u09BE\u09AE/\u09AE\u09B9\u09B2\u09CD\u09B2\u09BE \u0995\u09AE\u09BF\u099F\u09BF \u09B8\u0982\u0996\u09CD\u09AF\u09BE", pair("v2_comm"), txt("v2_comm_g")),
          row("\u09AC\u09BF\u09B6\u09C7\u09B7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09C7\u09B0 \u0985\u09A8\u09CD\u09A4\u09B0\u09CD\u09AD\u09C1\u0995\u09CD\u09A4 \u09AE\u09CB\u099F \u0997\u09CD\u09B0\u09BE\u09AE/\u09AE\u09B9\u09B2\u09CD\u09B2\u09BE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", pair("v2_spec"), txt("v2_spec_g"))
        ], { note: "\u09AF\u09C7\u09B8\u09AC \u0997\u09CD\u09B0\u09BE\u09AE/\u09AE\u09B9\u09B2\u09CD\u09B2\u09BE \u09AC\u09C1\u099D\u09BE\u09AC\u09C7 \u09AF\u09C7\u0996\u09BE\u09A8\u09C7 \u0987\u0989\u09A8\u09BF\u099F/\u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09BF \u0987\u0989\u09A8\u09BF\u099F \u09A8\u09C7\u0987\u0964" }),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u09C7\u09B0 \u09A8\u09BF\u0995\u099F \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", num("v2_reached")),
          row("\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8 \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u09A8", num("v2_assoc"))
        ])
      ]
    },
    {
      id: "kh3",
      title: "\u09E9. \u09AF\u09C1\u09AC \u09B8\u09AE\u09BE\u099C\u09C7\u09B0 \u09AE\u09BE\u099D\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("\u0995\u09A4\u099C\u09A8 \u09AF\u09C1\u09AC\u0995\u09C7\u09B0 \u09AE\u09BE\u099D\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", num("v3_reached")),
          row("\u0995\u09A4\u099C\u09A8 \u09AF\u09C1\u09AC\u0995 \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u09A8", num("v3_assoc"))
        ], { note: "\u09AF\u09C1\u09AC \u09AC\u09BF\u09AD\u09BE\u0997\u09C7\u09B0 \u0995\u09BE\u099C\u09C7\u09B0 \u0995\u09CD\u09B7\u09C7\u09A4\u09CD\u09B0\u09C7 \u099B\u09BE\u09A4\u09CD\u09B0 \u09B8\u0982\u0997\u09A0\u09A8\u09C7\u09B0 \u09B8\u09BE\u09AC\u09C7\u0995 \u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF \u09AC\u09CD\u09AF\u09A4\u09C0\u09A4 \u09B8\u09BE\u09A7\u09BE\u09B0\u09A3 \u09AF\u09C1\u09AC\u0995\u0997\u09A3\u0987 \u09AF\u09C1\u09AC\u0995 \u09B9\u09BF\u09B8\u09BE\u09AC\u09C7 \u0997\u09A3\u09CD\u09AF \u09B9\u09AC\u09C7\u0964" }),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF"], [
          row("\u09AF\u09C1\u09AC \u0995\u09AE\u09BF\u099F\u09BF", num("v3_comm"), txt("v3_comm_g")),
          row("\u09A8\u09A4\u09C1\u09A8 \u09B8\u09AE\u09BF\u09A4\u09BF/\u0995\u09CD\u09B2\u09BE\u09AC \u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE \u0995\u09B0\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", num("v3_newclub"), txt("v3_newclub_g")),
          row("\u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BF\u09A4 \u09B8\u09AE\u09BF\u09A4\u09BF/\u0995\u09CD\u09B2\u09BE\u09AC\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", num("v3_clubreached"), txt("v3_clubreached_g"))
        ])
      ]
    },
    {
      id: "kh4",
      title: "\u09EA. \u09AC\u09BF\u09AD\u09BF\u09A8\u09CD\u09A8 \u09B6\u09CD\u09B0\u09C7\u09A3\u09BF-\u09AA\u09C7\u09B6\u09BE\u09B0 \u09AE\u09BE\u09A8\u09C1\u09B7\u09C7\u09B0 \u09AE\u09BE\u099D\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4",
      tables: [
        table(["\u09B6\u09CD\u09B0\u09C7\u09A3\u09BF/\u09AA\u09C7\u09B6\u09BE\u09B0 \u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u09C7\u09B0 \u09AE\u09BE\u099D\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", "\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8 \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u09A8", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u09AC\u09BE\u09B8\u09CD\u09A4\u09AC\u09BE\u09AF\u09BC\u09A8\u09C7\u09B0 \u09B9\u09BE\u09B0"], [
          row("\u09B0\u09BE\u099C\u09A8\u09C8\u09A4\u09BF\u0995 \u0993 \u09AC\u09BF\u09B6\u09BF\u09B7\u09CD\u099F \u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u09AC\u09B0\u09CD\u0997 (\u09AA\u09C1/\u09AE)", pair("v4_pol_reached"), pair("v4_pol_assoc"), num("v4_pol_target"), txt("v4_pol_rate")),
          row("\u09AA\u09C7\u09B6\u09BE\u099C\u09C0\u09AC\u09C0 (\u09AA\u09C1/\u09AE)", pair("v4_prof_reached"), pair("v4_prof_assoc"), num("v4_prof_target"), txt("v4_prof_rate")),
          row("\u0989\u09B2\u09BE\u09AE\u09BE-\u09AE\u09BE\u09B6\u09BE\u09AF\u09BC\u09C7\u0996", pair("v4_ulama_reached"), pair("v4_ulama_assoc"), num("v4_ulama_target"), txt("v4_ulama_rate")),
          row("\u09AE\u09BF\u09A1\u09BF\u09AF\u09BC\u09BE \u0995\u09B0\u09CD\u09AE\u09C0", pair("v4_media_reached"), pair("v4_media_assoc"), num("v4_media_target"), txt("v4_media_rate")),
          row("\u09B6\u09CD\u09B0\u09AE\u099C\u09C0\u09AC\u09C0 (\u09AA\u09C1/\u09AE)", pair("v4_labour_reached"), pair("v4_labour_assoc"), num("v4_labour_target"), txt("v4_labour_rate")),
          row("\u0995\u09B0\u09CD\u09AE\u099C\u09C0\u09AC\u09C0 \u09AE\u09B9\u09BF\u09B2\u09BE", pair("v4_wwomen_reached"), pair("v4_wwomen_assoc"), num("v4_wwomen_target"), txt("v4_wwomen_rate")),
          row("\u09AA\u09CD\u09B0\u09BE\u09A8\u09CD\u09A4\u09BF\u0995 \u099C\u09A8\u0997\u09CB\u09B7\u09CD\u09A0\u09C0", pair("v4_marginal_reached"), pair("v4_marginal_assoc"), num("v4_marginal_target"), txt("v4_marginal_rate")),
          row("\u09AD\u09BF\u09A8\u09CD\u09A8\u09A7\u09B0\u09CD\u09AE\u09BE\u09AC\u09B2\u09AE\u09CD\u09AC\u09C0", pair("v4_other_reached"), pair("v4_other_assoc"), num("v4_other_target"), txt("v4_other_rate"))
        ])
      ]
    },
    {
      id: "kh5",
      title: "\u09EB. \u09AA\u09B0\u09BF\u09AC\u09BE\u09B0\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row2(
            "\u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09BF \u0995\u09BE\u099C\u09C7 \u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3\u0995\u09BE\u09B0\u09C0 \u09AE\u09CB\u099F \u09AA\u09B0\u09BF\u09AC\u09BE\u09B0",
            "\u09AE\u09CB\u099F \u0995\u09A4\u099F\u09BF \u09A8\u09A4\u09C1\u09A8 \u09AA\u09B0\u09BF\u09AC\u09BE\u09B0\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
            num("v5_families"),
            num("v5_new_families")
          )
        ])
      ]
    },
    {
      id: "kh6",
      title: "\u09EC. \u09AE\u09B8\u099C\u09BF\u09A6/\u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09B9 \u09B8\u09C7\u09A8\u09CD\u099F\u09BE\u09B0/\u09A4\u09A5\u09CD\u09AF\u09B8\u09C7\u09AC\u09BE \u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF"], [
          row("\u09AE\u09B8\u099C\u09BF\u09A6", num("v6_masjid"), txt("v6_masjid_g")),
          row("\u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09C7\u09B0 \u0986\u0993\u09A4\u09BE\u09AD\u09C1\u0995\u09CD\u09A4 \u09AE\u09B8\u099C\u09BF\u09A6", num("v6_covered"), txt("v6_covered_g")),
          row("\u09AE\u09B8\u099C\u09BF\u09A6\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09B9 \u09B8\u09C7\u09A8\u09CD\u099F\u09BE\u09B0", num("v6_center"), txt("v6_center_g"))
        ], { note: "\u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09BF\u09A4 \u09A6\u09BE'\u0988 \u09AC\u09B2\u09A4\u09C7 \u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0\u09C0\u09AF\u09BC \u09AE\u09A1\u09BF\u0989\u09B2\u09C7\u09B0 \u0986\u09B2\u09CB\u0995\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09B9 \u09AE\u09BE\u09B8\u09CD\u099F\u09BE\u09B0 \u099F\u09CD\u09B0\u09C7\u0987\u09A8\u09BE\u09B0 \u09A6\u09CD\u09AC\u09BE\u09B0\u09BE \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09BF\u09A4 \u09A6\u09BE'\u0988\u09A6\u09C7\u09B0 \u09AC\u09C1\u099D\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" }),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF"], [
          row("\u09B8\u09BE\u09A7\u09BE\u09B0\u09A3 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09B9 \u09B8\u09C7\u09A8\u09CD\u099F\u09BE\u09B0", num("v6_dcenter"), txt("v6_dcenter_g")),
          row("\u09A4\u09A5\u09CD\u09AF\u09B8\u09C7\u09AC\u09BE \u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0 (\u09AE\u09B8\u099C\u09BF\u09A6\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995/\u09B8\u09BE\u09A7\u09BE\u09B0\u09A3)", pair("v6_info"), txt("v6_info_g")),
          row("\u09A8\u09BF\u09AF\u09BC\u09CB\u099C\u09BF\u09A4 \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09BF\u09A4 \u09A6\u09BE'\u0988", num("v6_dai"), txt("v6_dai_g"))
        ])
      ]
    },
    {
      id: "kh7",
      title: "\u09ED. \u09A4\u09A5\u09CD\u09AF\u09AA\u09CD\u09B0\u09AF\u09C1\u0995\u09CD\u09A4\u09BF\u09B0 \u09AE\u09BE\u09A7\u09CD\u09AF\u09AE\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AA\u09C1\u09B0\u09C1\u09B7/\u09AE\u09B9\u09BF\u09B2\u09BE"], [
          row("\u09AE\u09CB\u099F \u0989\u09AA\u09AF\u09C1\u0995\u09CD\u09A4 \u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF \u09B8\u0982\u0996\u09CD\u09AF\u09BE", pair("v7_suitable")),
          row("\u09AE\u09CB\u099F \u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3\u0995\u09BE\u09B0\u09C0\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", pair("v7_participants"))
        ])
      ]
    },
    {
      id: "kh8",
      title: "\u09EE. \u09B8\u09BE\u0982\u09B8\u09CD\u0995\u09C3\u09A4\u09BF\u0995 \u0995\u09BE\u099C\u09C7\u09B0 \u09AE\u09BE\u09A7\u09CD\u09AF\u09AE\u09C7 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("\u09AA\u09CD\u09B0\u09AB\u09C7\u09B6\u09A8\u09BE\u09B2 \u09B8\u09BE\u0982\u09B8\u09CD\u0995\u09C3\u09A4\u09BF\u0995 \u099F\u09BF\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("v8_team")),
          row("\u09AE\u09CB\u099F \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09BF \u09B8\u09BE\u0982\u09B8\u09CD\u0995\u09C3\u09A4\u09BF\u0995 \u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("v8_programs")),
          row("\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u09C7\u09B0 \u09A8\u09BF\u0995\u099F \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u09AA\u09CC\u0981\u099B\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", num("v8_reached"))
        ])
      ]
    },
    {
      id: "g",
      title: "\u0997) \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u0993 \u09AA\u09CD\u09B0\u0995\u09BE\u09B6\u09A8\u09BE",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF"], [
          row("\u09AA\u09BE\u09A0\u09BE\u0997\u09BE\u09B0/\u0985\u09A8\u09B2\u09BE\u0987\u09A8 \u09B2\u09BE\u0987\u09AC\u09CD\u09B0\u09C7\u09B0\u09BF", num("pub_lib"), txt("pub_lib_g")),
          row("\u09AA\u09BE\u09A0\u09BE\u0997\u09BE\u09B0/\u0985\u09A8\u09B2\u09BE\u0987\u09A8 \u09B2\u09BE\u0987\u09AC\u09CD\u09B0\u09C7\u09B0\u09C0\u09A4\u09C7 \u09AC\u0987", num("pub_libbooks"), txt("pub_libbooks_g")),
          row("\u09AC\u0987 \u09AC\u09BF\u09B2\u09BF", num("pub_bookdist"), txt("pub_bookdist_g")),
          row("\u0987\u0989\u09A8\u09BF\u099F\u09C7 \u09AC\u0987 \u09AC\u09BF\u0995\u09CD\u09B0\u09AF\u09BC \u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0", num("pub_ubcenter"), txt("pub_ubcenter_g")),
          row("\u0987\u0989\u09A8\u09BF\u099F\u09C7 \u09AC\u0987 \u09AC\u09BF\u09B2\u09BF", num("pub_ubdist"), txt("pub_ubdist_g")),
          row("\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1\u09C7 \u09AC\u0987 \u09AC\u09BF\u0995\u09CD\u09B0\u09AF\u09BC \u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0", num("pub_wbcenter"), txt("pub_wbcenter_g"))
        ], { note: "\u09B8\u0982\u0997\u09A0\u09A8 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09BF\u09A4\u0964" }),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF"], [
          row("\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1\u09C7 \u09AC\u0987 \u09AC\u09BF\u0995\u09CD\u09B0\u09AF\u09BC", num("pub_wbsales"), txt("pub_wbsales_g")),
          row("\u09AC\u0987\u09AF\u09BC\u09C7\u09B0 \u09B8\u09AB\u099F \u0995\u09AA\u09BF \u09AC\u09BF\u09B2\u09BF", num("pub_soft"), txt("pub_soft_g")),
          row("\u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09BF \u09B2\u09BF\u09AB\u09B2\u09C7\u099F \u09AC\u09BF\u09A4\u09B0\u09A3", num("pub_leaflet"), txt("pub_leaflet_g")),
          row("\u09B8\u09CB\u09A8\u09BE\u09B0 \u09AC\u09BE\u0982\u09B2\u09BE/\u09B8\u0982\u0997\u09CD\u09B0\u09BE\u09AE/\u09AA\u09C3\u09A5\u09BF\u09AC\u09C0 \u0995\u09A4 \u0995\u09AA\u09BF \u099A\u09B2\u09C7", txt("pub_papers"), txt("pub_papers_g")),
          row("\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF - \u09B0\u09AE\u099C\u09BE\u09A8 \u0995\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09A1\u09BE\u09B0", num("pub_ramadan"), txt("pub_ramadan_g"))
        ])
      ]
    }
  ]
};
var PROG_ROWS = [
  ["prog_01", "\u0987\u0989\u09A8\u09BF\u099F\u09C7 \u09AE\u09BE\u09B8\u09BF\u0995 \u09B8\u09BE\u09A7\u09BE\u09B0\u09A3 \u09B8\u09AD\u09BE"],
  ["prog_02", "\u0986\u09B2\u09CB\u099A\u09A8\u09BE \u09B8\u09AD\u09BE/\u09B8\u09C1\u09A7\u09C0 \u09B8\u09AE\u09BE\u09AC\u09C7\u09B6"],
  ["prog_03", "\u09B8\u09C0\u09B0\u09BE\u09A4\u09C1\u09A8\u09CD\u09A8\u09AC\u09C0 (\u09B8\u09BE:) \u09AE\u09BE\u09B9\u09AB\u09BF\u09B2"],
  ["prog_04", "\u09B8\u09C7\u09AE\u09BF\u09A8\u09BE\u09B0"],
  ["prog_05", "\u0988\u09A6 \u09AA\u09C1\u09A8\u09B0\u09CD\u09AE\u09BF\u09B2\u09A8\u09C0"],
  ["prog_06", "\u09A6\u09BE\u09B0\u09B8/\u09A4\u09BE\u09AB\u09B8\u09C0\u09B0/\u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09BF \u099C\u09A8\u09B8\u09AD\u09BE \u0993 \u0987\u09B8\u09B2\u09BE\u09AE\u09C0 \u09AE\u09BE\u09B9\u09AB\u09BF\u09B2"],
  ["prog_07", "\u0987\u09AB\u09A4\u09BE\u09B0 \u09AE\u09BE\u09B9\u09AB\u09BF\u09B2 (\u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u0997\u09A4/\u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995)"],
  ["prog_08", "\u099A\u09BE \u099A\u0995\u09CD\u09B0/\u09B8\u09BE\u09AE\u09B7\u09CD\u099F\u09BF\u0995 \u0996\u09BE\u0993\u09AF\u09BC\u09BE/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09B8\u09AB\u09B0"],
  ["prog_09", "\u0995\u09BF\u09B0\u09BE\u09A4/\u09B9\u09BE\u09AE\u09A6 \u09A8\u09BE\u09A4 \u09AA\u09CD\u09B0\u09A4\u09BF\u09AF\u09CB\u0997\u09BF\u09A4\u09BE"],
  ["prog_10", "\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF-\u0995\u09C1\u0987\u099C \u09AA\u09CD\u09B0\u09A4\u09BF\u09AF\u09CB\u0997\u09BF\u09A4\u09BE, \u09AC\u09A1\u09BC \u09A6\u09BF\u09AC\u09B8, \u0987\u09A4\u09CD\u09AF\u09BE\u09A6\u09BF"]
];
var ORG3_DEPTS = [
  ["mohila", "\u09AE\u09B9\u09BF\u09B2\u09BE", true],
  ["srom", "\u09B6\u09CD\u09B0\u09AE", true],
  ["ulama", "\u0989\u09B2\u09BE\u09AE\u09BE", true],
  ["peshajibi", "\u09AA\u09C7\u09B6\u09BE\u099C\u09C0\u09AC\u09C0", true],
  ["jubo", "\u09AF\u09C1\u09AC", true],
  ["sahitya", "\u09B8\u09BE\u09B9\u09BF\u09A4\u09CD\u09AF \u0993 \u09B8\u0982\u09B8\u09CD\u0995\u09C3\u09A4\u09BF", true],
  ["media", "\u09AE\u09BF\u09A1\u09BF\u09AF\u09BC\u09BE", true],
  ["vinno", "\u09AD\u09BF\u09A8\u09CD\u09A8\u09A7\u09B0\u09CD\u09AE\u09BE\u09AC\u09B2\u09AE\u09CD\u09AC\u09C0", false]
  // শুধু কর্মী ও সহযোগী সদস্য
];
function org3Rows() {
  const rows = [];
  for (const [dept, label, hasRukn] of ORG3_DEPTS) {
    const types = hasRukn ? [["rukn", "\u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8)"], ["karmi", "\u0995\u09B0\u09CD\u09AE\u09C0"], ["assoc", "\u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF"]] : [["karmi", "\u0995\u09B0\u09CD\u09AE\u09C0"], ["assoc", "\u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF"]];
    for (const [t, tLabel] of types) {
      const p = `org3_${dept}_${t}`;
      rows.push({
        label: tLabel,
        cells: [num(`${p}_prev`), num(`${p}_curr`), txt(`${p}_growth`), txt(`${p}_deficit`), num(`${p}_target`), txt(`${p}_rate`)],
        group: label
      });
    }
  }
  return rows;
}
var STEP_3 = {
  n: 3,
  title: "\u0995\u09B0\u09CD\u09AE\u09B8\u09C2\u099A\u09C0 \u0993 \u09B8\u0982\u0997\u09A0\u09A8",
  sections: [
    {
      id: "gha",
      title: "\u0998) \u0995\u09B0\u09CD\u09AE\u09B8\u09C2\u099A\u09C0 \u09AC\u09BE\u09B8\u09CD\u09A4\u09AC\u09BE\u09AF\u09BC\u09A8",
      tables: [
        table(
          ["\u0995\u09CD\u09B0.", "\u0995\u09B0\u09CD\u09AE\u09B8\u09C2\u099A\u09C0\u09B0 \u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u0997\u09A1\u09BC \u0989\u09AA\u09B8\u09CD\u09A5\u09BF\u09A4\u09BF"],
          PROG_ROWS.map(([k, label]) => row(label, txt(`${k}_total`), txt(`${k}_target`), txt(`${k}_avg`))),
          { numbered: true }
        )
      ]
    },
    {
      id: "org1",
      title: "\u09B8\u0982\u0997\u09A0\u09A8 \u2014 \u09E7. \u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF",
      tables: [
        table(["\u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF\u09B0 \u09A7\u09B0\u09A8", "\u09AC\u09BF\u0997\u09A4 \u09B8\u09AE\u09AF\u09BC\u09C7\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF", "\u0998\u09BE\u099F\u09A4\u09BF", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u09AC\u09BE\u09B8\u09CD\u09A4\u09AC\u09BE\u09AF\u09BC\u09A8\u09C7\u09B0 \u09B9\u09BE\u09B0"], [
          row(
            "\u09B8\u09B0\u09CD\u09AC\u09AE\u09CB\u099F \u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8)",
            num("org1_rukn_prev"),
            num("org1_rukn_curr"),
            growth("org1_rukn_growth", "org1_rukn_prev", "org1_rukn_curr"),
            txt("org1_rukn_deficit"),
            num("org1_rukn_target"),
            rate("org1_rukn_rate", "org1_rukn_curr", "org1_rukn_target")
          ),
          row(
            "\u09B8\u09B0\u09CD\u09AC\u09AE\u09CB\u099F \u0995\u09B0\u09CD\u09AE\u09C0",
            num("org1_karmi_prev"),
            num("org1_karmi_curr"),
            growth("org1_karmi_growth", "org1_karmi_prev", "org1_karmi_curr"),
            txt("org1_karmi_deficit"),
            num("org1_karmi_target"),
            rate("org1_karmi_rate", "org1_karmi_curr", "org1_karmi_target")
          )
        ], { prevCurr: true })
      ]
    },
    {
      id: "org2",
      title: "\u09B8\u0982\u0997\u09A0\u09A8 \u2014 \u09E8. \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF",
      tables: [
        table(["\u09B8\u09B9\u09AF\u09CB\u0997\u09C0", "\u09AC\u09BF\u0997\u09A4 \u09B8\u09AE\u09AF\u09BC\u09C7\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u09AC\u09BE\u09B8\u09CD\u09A4\u09AC\u09BE\u09AF\u09BC\u09A8\u09C7\u09B0 \u09B9\u09BE\u09B0"], [
          row(
            "\u09AE\u09CB\u099F \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF (\u09AA\u09C1\u09B0\u09C1\u09B7)",
            num("org2_m_prev"),
            num("org2_m_curr"),
            growth("org2_m_growth", "org2_m_prev", "org2_m_curr"),
            num("org2_m_target"),
            rate("org2_m_rate", "org2_m_curr", "org2_m_target")
          ),
          row(
            "\u09AE\u09CB\u099F \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF (\u09AE\u09B9\u09BF\u09B2\u09BE)",
            num("org2_f_prev"),
            num("org2_f_curr"),
            growth("org2_f_growth", "org2_f_prev", "org2_f_curr"),
            num("org2_f_target"),
            rate("org2_f_rate", "org2_f_curr", "org2_f_target")
          ),
          row(
            "\u09B8\u09B0\u09CD\u09AC\u09AE\u09CB\u099F \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF",
            auto("org2_total_prev", ["org2_m_prev", "org2_f_prev"]),
            auto("org2_total_curr", ["org2_m_curr", "org2_f_curr"]),
            growth("org2_total_growth", "org2_total_prev", "org2_total_curr"),
            num("org2_total_target"),
            rate("org2_total_rate", "org2_total_curr", "org2_total_target")
          )
        ], {
          prevCurr: true,
          note: '\u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8) \u0998\u09BE\u099F\u09A4\u09BF\u09B0 \u0995\u09CD\u09B7\u09C7\u09A4\u09CD\u09B0\u09C7 \u09B8\u09CD\u09A5\u09BE\u09A8\u09BE\u09A8\u09CD\u09A4\u09B0, \u0987\u09A8\u09CD\u09A4\u09C7\u0995\u09BE\u09B2, \u09AC\u09B9\u09BF\u09B7\u09CD\u0995\u09BE\u09B0, \u0987\u09B8\u09CD\u09A4\u09AB\u09BE \u0993 \u09AC\u09BF\u09A6\u09C7\u09B6 \u0997\u09AE\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE\u09B0 \u09B9\u09BF\u09B8\u09BE\u09AC \u0986\u09B2\u09BE\u09A6\u09BE\u09AD\u09BE\u09AC\u09C7 \u09B8\u0982\u09B0\u0995\u09CD\u09B7\u09A3 \u0995\u09B0\u09C7 \u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE\u099F\u09BF \u098F \u0998\u09B0\u09C7 \u09AC\u09B8\u09BE\u09A4\u09C7 \u09B9\u09AC\u09C7 \u098F\u09AC\u0982 \u098F\u09A4\u09A6\u09B8\u0982\u0995\u09CD\u09B0\u09BE\u09A8\u09CD\u09A4 \u09A4\u09BE\u09B2\u09BF\u0995\u09BE \u098A\u09B0\u09CD\u09A7\u09CD\u09AC\u09A4\u09A8 \u09B8\u0982\u0997\u09A0\u09A8\u09C7 \u099C\u09AE\u09BE \u09A6\u09BF\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964 \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u0993 \u09A4\u09BE\u09AC\u09B2\u09C0\u0997\u09C7\u09B0 "\u0995" \u098F\u09B0 \u0985\u09A7\u09C0\u09A8\u09C7 \u0989\u09B2\u09CD\u09B2\u09C7\u0996\u09BF\u09A4 \u09B8\u0995\u09B2 \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF\u09C7\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE \u09B8\u0982\u0997\u09A0\u09A8\u09C7\u09B0 \u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF\u09B0 \u098F \u099B\u0995\u09C7 \u09B8\u09B0\u09CD\u09AC\u09AE\u09CB\u099F \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09A6\u09B8\u09CD\u09AF\u09C7\u09B0 \u0998\u09B0\u09C7 \u09AC\u09B8\u09BE\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964'
        })
      ]
    },
    {
      id: "org3",
      title: "\u09B8\u0982\u0997\u09A0\u09A8 \u2014 \u09E9. \u09AC\u09BF\u09AD\u09BE\u0997\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF\u09B0 \u09A4\u09A5\u09CD\u09AF",
      tables: [
        table(
          ["\u09A7\u09B0\u09A8", "\u09AC\u09BF\u0997\u09A4 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF (\u09AE\u09BE\u09A8\u09CB/\u0986\u0997\u09A4)", "\u0998\u09BE\u099F\u09A4\u09BF (\u09B8\u09CD\u09A5\u09BE\u09A8\u09BE\u09A8\u09CD\u09A4\u09B0/\u09AE\u09C3\u09A4)", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u09AC\u09BE\u09B8\u09CD\u09A4\u09AC\u09BE\u09AF\u09BC\u09A8\u09C7\u09B0 \u09B9\u09BE\u09B0"],
          org3Rows(),
          { prevCurr: true, note: "\u09B6\u09CD\u09B0\u09AE\u09BF\u0995 \u0995\u09B2\u09CD\u09AF\u09BE\u09A3\u09C7\u09B0 \u09B0\u09BF\u09AA\u09CB\u09B0\u09CD\u099F \u0985\u09A8\u09C1\u09AF\u09BE\u09AF\u09BC\u09C0 \u09B9\u09AC\u09C7\u0964" }
        )
      ]
    }
  ]
};
var ORG4_ROWS = [
  ["admin_upazila", "\u09AA\u09CD\u09B0\u09B6\u09BE\u09B8\u09A8\u09BF\u0995 \u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE"],
  ["org_upazila", "\u09B8\u0982\u0997\u09A0\u09BF\u09A4 \u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE"],
  ["org_upazila_m", "\u09AE\u09CB\u099F \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE (\u09AA\u09C1\u09B0\u09C1\u09B7)"],
  ["org_upazila_f", "\u09AE\u09CB\u099F \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE (\u09AE\u09B9\u09BF\u09B2\u09BE)"],
  ["pouroshova", "\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE"],
  ["org_pouroshova", "\u09B8\u0982\u0997\u09A0\u09BF\u09A4 \u09AA\u09CC\u09B0\u09B8\u09AD\u09BE"],
  ["union", "\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8"],
  ["org_union", "\u09B8\u0982\u0997\u09A0\u09BF\u09A4 \u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8"],
  ["org_union_m", "\u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8 (\u09AA\u09C1\u09B0\u09C1\u09B7)"],
  ["org_union_f", "\u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8 (\u09AE\u09B9\u09BF\u09B2\u09BE)"],
  ["union_no_rukn", "\u0995\u09A4\u099F\u09BF \u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8\u09C7 \u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8) \u09A8\u09C7\u0987"],
  ["city_ward_admin", "\u09B8\u09BF\u099F\u09BF \u0995\u09B0\u09CD\u09AA\u09CB\u09B0\u09C7\u09B6\u09A8\u09C7\u09B0 \u09AE\u09CB\u099F \u09AA\u09CD\u09B0\u09B6\u09BE\u09B8\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1"],
  ["city_ward_org", "\u09B8\u09BF\u099F\u09BF \u0995\u09B0\u09CD\u09AA\u09CB\u09B0\u09C7\u09B6\u09A8\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u0982\u0997\u09A0\u09BF\u09A4 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1"],
  ["city_ward_m", "\u09B8\u09BF\u099F\u09BF \u0995\u09B0\u09CD\u09AA\u09CB\u09B0\u09C7\u09B6\u09A8\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u09AA\u09C1:)"],
  ["city_ward_f", "\u09B8\u09BF\u099F\u09BF \u0995\u09B0\u09CD\u09AA\u09CB\u09B0\u09C7\u09B6\u09A8\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u09AE:)"],
  ["pu_ward_admin", "\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE/\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8\u09C7\u09B0 \u09AE\u09CB\u099F \u09AA\u09CD\u09B0\u09B6\u09BE\u09B8\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1"],
  ["pu_ward_org", "\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE/\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u0982\u0997\u09A0\u09BF\u09A4 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1"],
  ["pu_ward_m", "\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE/\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u09AA\u09C1:)"],
  ["pu_ward_f", "\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE/\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u09AE:)"],
  ["other_ward", "\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1"],
  ["ward_ulama", "\u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u0989\u09B2\u09BE\u09AE\u09BE)"],
  ["ward_peshajibi", "\u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u09AA\u09C7\u09B6\u09BE\u099C\u09C0\u09AC\u09C0)"],
  ["ward_jubo", "\u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u09AF\u09C1\u09AC)"],
  ["ward_srom", "\u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u09B6\u09CD\u09B0\u09AE)"],
  ["ward_media", "\u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u09AE\u09BF\u09A1\u09BF\u09AF\u09BC\u09BE)"],
  ["ward_sahitya", "\u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u09B8\u09BE\u09B9\u09BF\u09A4\u09CD\u09AF \u0993 \u09B8\u0982\u09B8\u09CD\u0995\u09C3\u09A4\u09BF)"]
];
var ORG4_UNIT_ROWS = [
  ["general_m", "\u09B8\u09BE\u09A7\u09BE\u09B0\u09A3 \u0987\u0989\u09A8\u09BF\u099F (\u09AA\u09C1\u09B0\u09C1\u09B7)"],
  ["general_f", "\u09B8\u09BE\u09A7\u09BE\u09B0\u09A3 \u0987\u0989\u09A8\u09BF\u099F (\u09AE\u09B9\u09BF\u09B2\u09BE)"],
  ["ulama_unit", "\u0989\u09B2\u09BE\u09AE\u09BE \u0987\u0989\u09A8\u09BF\u099F"],
  ["peshajibi_m", "\u09AA\u09C7\u09B6\u09BE\u099C\u09C0\u09AC\u09C0 \u0987\u0989\u09A8\u09BF\u099F (\u09AA\u09C1\u09B0\u09C1\u09B7)"],
  ["peshajibi_f", "\u09AA\u09C7\u09B6\u09BE\u099C\u09C0\u09AC\u09C0 \u0987\u0989\u09A8\u09BF\u099F (\u09AE\u09B9\u09BF\u09B2\u09BE)"],
  ["kormojibi_f", "\u0995\u09B0\u09CD\u09AE\u099C\u09C0\u09AC\u09C0 \u0987\u0989\u09A8\u09BF\u099F (\u09AE\u09B9\u09BF\u09B2\u09BE)"],
  ["jubo_unit", "\u09AF\u09C1\u09AC \u0987\u0989\u09A8\u09BF\u099F"],
  ["srom_m", "\u09B6\u09CD\u09B0\u09AE \u0987\u0989\u09A8\u09BF\u099F (\u09AA\u09C1\u09B0\u09C1\u09B7)"],
  ["srom_f", "\u09B6\u09CD\u09B0\u09AE \u0987\u0989\u09A8\u09BF\u099F (\u09AE\u09B9\u09BF\u09B2\u09BE)"],
  ["media_unit", "\u09AE\u09BF\u09A1\u09BF\u09AF\u09BC\u09BE \u0987\u0989\u09A8\u09BF\u099F"],
  ["sahitya_unit", "\u09B8\u09BE\u09B9\u09BF\u09A4\u09CD\u09AF \u0993 \u09B8\u0982\u09B8\u09CD\u0995\u09C3\u09A4\u09BF \u0987\u0989\u09A8\u09BF\u099F"]
];
var ORG4_HEADERS = ["\u09B8\u0982\u0997\u09A0\u09A8\u09C7\u09B0 \u09A7\u09B0\u09A8", "\u09AC\u09BF\u0997\u09A4 \u09B8\u09AE\u09AF\u09BC\u09C7\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF", "\u0998\u09BE\u099F\u09A4\u09BF", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u09AC\u09BE\u09B8\u09CD\u09A4\u09AC\u09BE\u09AF\u09BC\u09A8\u09C7\u09B0 \u09B9\u09BE\u09B0"];
function org4Row(key, label) {
  const p = `org4_${key}`;
  return row(label, txt(`${p}_prev`), txt(`${p}_curr`), txt(`${p}_growth`), txt(`${p}_deficit`), txt(`${p}_target`), txt(`${p}_rate`));
}
var STEP_4 = {
  n: 4,
  title: "\u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0995\u09BE\u09A0\u09BE\u09AE\u09CB",
  sections: [
    {
      id: "org4",
      title: "\u09EA. \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0995\u09BE\u09A0\u09BE\u09AE\u09CB",
      tables: [
        table(ORG4_HEADERS, ORG4_ROWS.map(([k, l]) => org4Row(k, l)), {
          prevCurr: true,
          note: "\u09B8\u0982\u0997\u09A0\u09A8\u09C7\u09B0 \u0995\u09BE\u099C\u09C7\u09B0 \u09B8\u09C1\u09AC\u09BF\u09A7\u09BE\u09B0\u09CD\u09A5\u09C7 \u09AC\u09BF\u09AD\u09BF\u09A8\u09CD\u09A8 \u09B8\u09CD\u09A4\u09B0\u09C7\u09B0 \u09AA\u09CD\u09B0\u09B6\u09BE\u09B8\u09A8\u09BF\u0995 \u0995\u09BE\u09A0\u09BE\u09AE\u09CB\u0995\u09C7 \u098F\u0995 \u09AC\u09BE \u098F\u0995\u09BE\u09A7\u09BF\u0995 \u09AD\u09BE\u0997\u09C7 \u09AC\u09BF\u09AD\u0995\u09CD\u09A4 \u0995\u09B0\u09C7 \u0995\u09BE\u09A0\u09BE\u09AE\u09CB \u09AA\u09C1\u09A8\u09B0\u09CD\u09AC\u09BF\u09A8\u09CD\u09AF\u09BE\u09B8\u0995\u09C7 \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE, \u09AA\u09CC\u09B0\u09B8\u09AD\u09BE, \u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8 \u0993 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09AC\u09C1\u099D\u09BE\u09AC\u09C7\u0964"
        }),
        table(ORG4_HEADERS, [
          ...ORG4_UNIT_ROWS.map(([k, l]) => org4Row(`unit_${k}`, l)),
          row(
            "\u09B8\u09B0\u09CD\u09AC\u09AE\u09CB\u099F \u0987\u0989\u09A8\u09BF\u099F",
            autoTxt("org4_unit_total_prev", ORG4_UNIT_ROWS.map(([k]) => `org4_unit_${k}_prev`)),
            autoTxt("org4_unit_total_curr", ORG4_UNIT_ROWS.map(([k]) => `org4_unit_${k}_curr`)),
            txt("org4_unit_total_growth"),
            txt("org4_unit_total_deficit"),
            txt("org4_unit_total_target"),
            txt("org4_unit_total_rate")
          )
        ], { title: "\u0987\u0989\u09A8\u09BF\u099F \u09B8\u0982\u0997\u09A0\u09A8", prevCurr: true })
      ]
    },
    {
      id: "org5",
      title: "\u09EB. \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09BF \u0993 \u09AA\u09BE\u09B0\u09BF\u09AC\u09BE\u09B0\u09BF\u0995 \u0987\u0989\u09A8\u09BF\u099F",
      tables: [
        table(["\u0987\u0989\u09A8\u09BF\u099F\u09C7\u09B0 \u09A7\u09B0\u09A8", "\u09AC\u09BF\u0997\u09A4 \u09B8\u09AE\u09AF\u09BC\u09C7\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF", "\u0998\u09BE\u099F\u09A4\u09BF", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F"], [
          row(
            "\u09AE\u09CB\u099F \u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09BF \u0987\u0989\u09A8\u09BF\u099F",
            num("org5_dawat_prev"),
            num("org5_dawat_curr"),
            growth("org5_dawat_growth", "org5_dawat_prev", "org5_dawat_curr"),
            txt("org5_dawat_deficit"),
            num("org5_dawat_target")
          ),
          row(
            "\u09AE\u09CB\u099F \u09AA\u09BE\u09B0\u09BF\u09AC\u09BE\u09B0\u09BF\u0995 \u0987\u0989\u09A8\u09BF\u099F",
            num("org5_family_prev"),
            num("org5_family_curr"),
            growth("org5_family_growth", "org5_family_prev", "org5_family_curr"),
            txt("org5_family_deficit"),
            num("org5_family_target")
          )
        ], { prevCurr: true, note: "\u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4\u09BF \u0987\u0989\u09A8\u09BF\u099F \u0993 \u09AA\u09BE\u09B0\u09BF\u09AC\u09BE\u09B0\u09BF\u0995 \u0987\u0989\u09A8\u09BF\u099F\u09C7\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE \u09AE\u09CB\u099F \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0987\u0989\u09A8\u09BF\u099F\u09C7 \u0985\u09A8\u09CD\u09A4\u09B0\u09CD\u09AD\u09C1\u0995\u09CD\u09A4 \u09B9\u09AC\u09C7 \u09A8\u09BE\u0964" })
      ]
    },
    {
      id: "org6",
      title: "\u09EC. \u098F\u09AE\u09BE\u09B0\u09A4 \u0995\u09BE\u09AF\u09BC\u09C7\u09AE",
      tables: [
        table(["\u09B8\u0982\u0997\u09A0\u09A8", "\u09AC\u09BF\u0997\u09A4 \u09B8\u09AE\u09AF\u09BC\u09C7\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF", "\u0998\u09BE\u099F\u09A4\u09BF", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F"], [
          row("\u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE", txt("org6_upazila_prev"), txt("org6_upazila_curr"), txt("org6_upazila_growth"), txt("org6_upazila_deficit"), txt("org6_upazila_target")),
          row("\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE/\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8", txt("org6_pu_prev"), txt("org6_pu_curr"), txt("org6_pu_growth"), txt("org6_pu_deficit"), txt("org6_pu_target")),
          row("\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 (\u09B8\u09BF\u099F\u09BF/\u09AA\u09CC\u09B0/\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8)", txt("org6_ward_prev"), txt("org6_ward_curr"), txt("org6_ward_growth"), txt("org6_ward_deficit"), txt("org6_ward_target"))
        ], { prevCurr: true })
      ]
    },
    {
      id: "org7",
      title: "\u09ED. \u09AC\u09BF\u09A6\u09BE\u09AF\u09BC\u09C0 \u099B\u09BE\u09A4\u09CD\u09B0-\u099B\u09BE\u09A4\u09CD\u09B0\u09C0 \u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF\u09B0 \u09B8\u0982\u0997\u09A0\u09A8\u09C7 \u09AF\u09CB\u0997\u09A6\u09BE\u09A8",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u09A6\u09B8\u09CD\u09AF/\u09B8\u09A6\u09B8\u09CD\u09AF\u09BE", "\u09B8\u09BE\u09A5\u09C0/\u0985\u0997\u09CD\u09B0\u09B8\u09B0 \u0995\u09B0\u09CD\u09AE\u09C0", "\u0995\u09B0\u09CD\u09AE\u09C0"], [
          row("\u09AE\u09CB\u099F \u09AF\u09CB\u0997\u09A6\u09BE\u09A8\u0995\u09C3\u09A4 \u099B\u09BE\u09A4\u09CD\u09B0-\u099B\u09BE\u09A4\u09CD\u09B0\u09C0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", pair("org7_rukn"), pair("org7_sathi"), pair("org7_karmi"))
        ])
      ]
    },
    {
      id: "org8",
      title: "\u09EE. \u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u0993 \u09AA\u09BE\u09B0\u09CD\u09B6\u09CD\u09AC \u09B8\u0982\u0997\u09A0\u09A8 \u09AC\u09BF\u09AD\u09BE\u0997",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row2(
            "\u09AE\u09CB\u099F \u099F\u09CD\u09B0\u09C7\u09A1 \u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u09AE\u09CB\u099F \u099F\u09CD\u09B0\u09BE\u09B8\u09CD\u099F, \u09AB\u09BE\u0989\u09A8\u09CD\u09A1\u09C7\u09B6\u09A8 \u0993 \u09B8\u09CB\u09B8\u09BE\u0987\u099F\u09BF \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            num("org8_trade"),
            num("org8_trust")
          ),
          row2(
            "\u09AE\u09CB\u099F \u099F\u09CD\u09B0\u09C7\u09A1 \u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8 \u09AC\u09C3\u09A6\u09CD\u09A7\u09BF/\u0998\u09BE\u099F\u09A4\u09BF \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u099F\u09CD\u09B0\u09BE\u09B8\u09CD\u099F, \u09AB\u09BE\u0989\u09A8\u09CD\u09A1\u09C7\u09B6\u09A8 \u0993 \u09B8\u09CB\u09B8\u09BE\u0987\u099F\u09BF \u09AC\u09C3\u09A6\u09CD\u09A7\u09BF/\u0998\u09BE\u099F\u09A4\u09BF \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            txt("org8_trade_g"),
            txt("org8_trust_g")
          )
        ])
      ]
    }
  ]
};
var ORG10_ROWS = [
  ["org10_01", "\u09AE\u099C\u09B2\u09BF\u09B8\u09C7 \u09B6\u09C2\u09B0\u09BE \u09AC\u09C8\u09A0\u0995 (\u099C\u09C7\u09B2\u09BE-\u09AE\u09B9\u09BE:/\u0989\u09AA:\u09A5\u09BE\u09A8\u09BE/\u09AA\u09CC\u09B0:/\u0987\u0989:)"],
  ["org10_02", "\u0995\u09B0\u09CD\u09AE\u09AA\u09B0\u09BF\u09B7\u09A6/\u099F\u09BF\u09AE \u09AC\u09C8\u09A0\u0995 (\u099C\u09C7\u09B2\u09BE-\u09AE\u09B9\u09BE:/\u0989\u09AA:\u09A5\u09BE\u09A8\u09BE/\u09AA\u09CC\u09B0:/\u0987\u0989:)"],
  ["org10_03", "\u09AA\u09B0\u09BF\u0995\u09B2\u09CD\u09AA\u09A8\u09BE \u0993\u09B0\u09BF\u09AF\u09BC\u09C7\u09A8\u09CD\u099F\u09C7\u09B6\u09A8"],
  ["org10_04", "\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0\u09A4\u09C7 \u099C\u09CB\u09A8 \u09AC\u09C8\u09A0\u0995 (\u09AA\u09C1\u09B0\u09C1\u09B7/\u09AE\u09B9\u09BF\u09B2\u09BE)"],
  ["org10_05", "\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0 \u09AC\u09C8\u09A0\u0995 (\u09AA\u09C1\u09B0\u09C1\u09B7/\u09AE\u09B9\u09BF\u09B2\u09BE)"],
  ["org10_06", "\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0\u09B0 \u09AC\u09BF\u09AD\u09BE\u0997\u09C0\u09AF\u09BC \u0995\u09AE\u09BF\u099F\u09BF\u09B8\u09AE\u09C2\u09B9\u09C7\u09B0 \u09AC\u09C8\u09A0\u0995"],
  ["org10_07", "\u09AE\u09BE\u09B8\u09BF\u0995 \u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8) \u09AC\u09C8\u09A0\u0995 (\u09AA\u09C1\u09B0\u09C1\u09B7/\u09AE\u09B9\u09BF\u09B2\u09BE)"],
  ["org10_08", "\u0987\u0989\u09A8\u09BF\u099F\u09C7 \u09AE\u09CB\u099F \u0995\u09B0\u09CD\u09AE\u09C0 \u09AC\u09C8\u09A0\u0995 (\u09AA\u09C1\u09B0\u09C1\u09B7/\u09AE\u09B9\u09BF\u09B2\u09BE)"],
  ["org10_09", "\u0989\u09B2\u09BE\u09AE\u09BE \u09A6\u09BE\u09AF\u09BC\u09BF\u09A4\u09CD\u09AC\u09B6\u09C0\u09B2\u09A6\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09AC\u09C8\u09A0\u0995"],
  ["org10_10", "\u09AA\u09C7\u09B6\u09BE\u099C\u09C0\u09AC\u09C0 \u09A6\u09BE\u09AF\u09BC\u09BF\u09A4\u09CD\u09AC\u09B6\u09C0\u09B2\u09A6\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09AC\u09C8\u09A0\u0995"],
  ["org10_11", "\u09B6\u09CD\u09B0\u09AE\u09BF\u0995 \u09A6\u09BE\u09AF\u09BC\u09BF\u09A4\u09CD\u09AC\u09B6\u09C0\u09B2\u09A6\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09AC\u09C8\u09A0\u0995"],
  ["org10_12", "\u09AF\u09C1\u09AC \u09A6\u09BE\u09AF\u09BC\u09BF\u09A4\u09CD\u09AC\u09B6\u09C0\u09B2\u09A6\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09AC\u09C8\u09A0\u0995"],
  ["org10_13", "\u099B\u09BE\u09A4\u09CD\u09B0/\u099B\u09BE\u09A4\u09CD\u09B0\u09C0 \u09B8\u0982\u0997\u09A0\u09A8\u09C7\u09B0 \u09A6\u09BE\u09AF\u09BC\u09BF\u09A4\u09CD\u09AC\u09B6\u09C0\u09B2\u09A6\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09AC\u09C8\u09A0\u0995"],
  ["org10_14", "\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8) \u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8"],
  ["org10_15", "\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0 \u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE \u09AA\u09B0\u09CD\u09AF\u09BE\u09AF\u09BC\u09C7 \u0995\u09B0\u09CD\u09AE\u09C0 \u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8"],
  ["org10_16", "\u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE/\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE/\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8/\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09AA\u09B0\u09CD\u09AF\u09BE\u09AF\u09BC\u09C7 \u0995\u09B0\u09CD\u09AE\u09C0 \u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8"],
  ["org10_17", "\u09A5\u09BE\u09A8\u09BE \u0986\u09AE\u09C0\u09B0 \u0993 \u09B8\u09C7\u0995\u09CD\u09B0\u09C7\u099F\u09BE\u09B0\u09C0 \u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8"],
  ["org10_18", "\u099C\u09C7\u09B2\u09BE \u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09AA\u09CC\u09B0\u09B8\u09AD\u09BE \u0993 \u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8 \u09B8\u09AD\u09BE\u09AA\u09A4\u09BF \u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8"],
  ["org10_19", "\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0 \u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09B8\u09AD\u09BE\u09AA\u09A4\u09BF \u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8"],
  ["org10_20", "\u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE \u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09B8\u09AD\u09BE\u09AA\u09A4\u09BF \u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8"],
  ["org10_21", "\u0987\u0989\u09A8\u09BF\u099F \u09B8\u09AD\u09BE\u09AA\u09A4\u09BF \u0993 \u09B8\u09C7\u0995\u09CD\u09B0\u09C7\u099F\u09BE\u09B0\u09C0 \u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8"],
  ["org10_22", "\u09B8\u09B9\u09AF\u09CB\u0997\u09C0 \u09B8\u09AE\u09BE\u09AC\u09C7\u09B6/\u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8"],
  ["org10_23", "\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF \u09B6\u09BF\u0995\u09CD\u09B7\u0995 \u09B8\u09AE\u09BE\u09AC\u09C7\u09B6, \u09AF\u09C1\u09AC \u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8 \u0987\u09A4\u09CD\u09AF\u09BE\u09A6\u09BF"]
];
var TRB_ROWS_1_15 = [
  ["trb_01", "\u0987\u0989\u09A8\u09BF\u099F\u09C7 \u09AE\u09CB\u099F \u09A4\u09BE\u09B0\u09AC\u09BF\u09AF\u09BC\u09BE\u09A4\u09BF \u09AC\u09C8\u09A0\u0995"],
  ["trb_02", "\u0997\u09A3\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"],
  ["trb_03", "\u0997\u09A3 \u09A8\u09AB\u09B2 \u0987\u09AC\u09BE\u09A6\u09A4"],
  ["trb_04", "\u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8) \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995", "\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"],
  ["trb_05", "\u0987\u0989\u09A8\u09BF\u099F \u09B8\u09AD\u09BE\u09AA\u09A4\u09BF \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"],
  ["trb_06", "\u09AC\u09BE\u099B\u09BE\u0987\u0995\u09C3\u09A4 \u0995\u09B0\u09CD\u09AE\u09C0\u09A6\u09C7\u09B0 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"],
  ["trb_07", "\u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE \u0995\u09B0\u09CD\u09AE\u09AA\u09B0\u09BF\u09B7\u09A6 \u0993 \u09B6\u09C2\u09B0\u09BE \u09B8\u09A6\u09B8\u09CD\u09AF\u09A6\u09C7\u09B0 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"],
  ["trb_08", "\u099B\u09BE\u09A4\u09CD\u09B0/\u099B\u09BE\u09A4\u09CD\u09B0\u09C0 \u09B8\u0982\u0997\u09A0\u09A8\u09C7\u09B0 \u09B8\u09BE\u09AC\u09C7\u0995 \u09A6\u09BE\u09AF\u09BC\u09BF\u09A4\u09CD\u09AC\u09B6\u09C0\u09B2\u09A6\u09C7\u09B0 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"],
  ["trb_09", "\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE/\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8/\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u0986\u09AE\u09C0\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"],
  ["trb_10", "\u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995", "\u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"],
  ["trb_11", "\u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8) \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"],
  ["trb_12", "\u09AC\u09BE\u099B\u09BE\u0987\u0995\u09C3\u09A4 \u0995\u09B0\u09CD\u09AE\u09C0\u09A6\u09C7\u09B0 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995/\u0995\u09B0\u09CD\u09AE\u09B6\u09BE\u09B2\u09BE"],
  ["trb_13", "\u0995\u09B0\u09CD\u09AE\u09C0\u09A6\u09C7\u09B0 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B6\u09BF\u09AC\u09BF\u09B0/\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"],
  ["trb_14", "\u09B8\u09BE\u09AC\u09C7\u0995 \u099B\u09BE\u09A4\u09CD\u09B0/\u099B\u09BE\u09A4\u09CD\u09B0\u09C0 \u0995\u09B0\u09CD\u09AE\u09C0\u09A6\u09C7\u09B0 \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3 \u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE"],
  ["trb_15", "\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE/\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8/\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u0995\u09B0\u09CD\u09AE\u09C0\u09A6\u09C7\u09B0 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AC\u09C8\u09A0\u0995"]
];
function trbRow(key, label, group) {
  const n = Number(key.slice(4));
  const r = { label, cells: [], group };
  if (n <= 3) {
    r.cells = [num(`${key}_m`), num(`${key}_f`), num(`${key}_target`), num(`${key}_avgm`), num(`${key}_avgf`)];
  } else {
    r.cells = [txt(`${key}_m`), txt(`${key}_f`), txt(`${key}_target`), txt(`${key}_avgm`), txt(`${key}_avgf`)];
  }
  return r;
}
var TRB_HEADERS = ["\u0995\u09CD\u09B0.", "\u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE\u09C7\u09B0 \u09A7\u09B0\u09A8 (\u09AA\u09C1\u09B0\u09C1\u09B7 \u0993 \u09AE\u09B9\u09BF\u09B2\u09BE)", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE: \u09AA\u09C1\u09B0\u09C1\u09B7", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE: \u09AE\u09B9\u09BF\u09B2\u09BE", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u0997\u09A1\u09BC \u0989\u09AA\u09B8\u09CD\u09A5\u09BF\u09A4\u09BF: \u09AA\u09C1\u09B0\u09C1\u09B7", "\u0997\u09A1\u09BC \u0989\u09AA\u09B8\u09CD\u09A5\u09BF\u09A4\u09BF: \u09AE\u09B9\u09BF\u09B2\u09BE"];
var STEP_5 = {
  n: 5,
  title: "\u09B8\u09AD\u09BE-\u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8 \u0993 \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3",
  sections: [
    {
      id: "org9",
      title: "\u09EF. \u09B8\u09AB\u09B0",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u09AB\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("\u0986\u09AE\u09C0\u09B0\u09C7 \u099C\u09BE\u09AE\u09BE\u09AF\u09BC\u09BE\u09A4\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09AB\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("org9_amir")),
          row("\u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0\u09C0\u09AF\u09BC \u09A6\u09BE\u09AF\u09BC\u09BF\u09A4\u09CD\u09AC\u09B6\u09C0\u09B2\u09A6\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09AB\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("org9_central")),
          row("\u0985\u099E\u09CD\u099A\u09B2 \u099F\u09BF\u09AE \u09B8\u09A6\u09B8\u09CD\u09AF\u09A6\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09AB\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("org9_zone")),
          row("\u09AE\u09B9\u09BF\u09B2\u09BE \u09AC\u09BF\u09AD\u09BE\u0997\u09C0\u09AF\u09BC \u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0\u09C0\u09AF\u09BC/\u0985\u099E\u09CD\u099A\u09B2 \u09A6\u09BE\u09AF\u09BC\u09BF\u09A4\u09CD\u09AC\u09B6\u09C0\u09B2\u09A6\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09AB\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", pair("org9_women")),
          row("\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0 \u0986\u09AE\u09C0\u09B0\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09AB\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("org9_district_amir")),
          row("\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0 \u0995\u09B0\u09CD\u09AE\u09AA\u09B0\u09BF\u09B7\u09A6 \u09B8\u09A6\u09B8\u09CD\u09AF\u09A6\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09AB\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("org9_district_council")),
          row("\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0 \u09AE\u09B9\u09BF\u09B2\u09BE \u09AC\u09BF\u09AD\u09BE\u0997\u09C0\u09AF\u09BC \u09B8\u09C7\u0995\u09CD\u09B0\u09C7\u099F\u09BE\u09B0\u09BF\u09B0 \u09AE\u09CB\u099F \u09B8\u09AB\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("org9_women_sec")),
          row("\u099C\u09C7\u09B2\u09BE/\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0 \u09AE\u09B9\u09BF\u09B2\u09BE \u09AC\u09BF\u09AD\u09BE\u0997\u09C0\u09AF\u09BC \u0995\u09B0\u09CD\u09AE\u09AA\u09B0\u09BF\u09B7\u09A6 \u09B8\u09A6\u09B8\u09CD\u09AF\u09A6\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09AB\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("org9_women_council")),
          row("\u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE \u0986\u09AE\u09C0\u09B0\u09A6\u09C7\u09B0 \u09AE\u09CB\u099F \u09B8\u09AB\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("org9_thana_amir"))
        ])
      ]
    },
    {
      id: "org10",
      title: "\u09E7\u09E6. \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u09B8\u09AD\u09BE-\u09B8\u09AE\u09CD\u09AE\u09C7\u09B2\u09A8",
      tables: [
        table(
          ["\u0995\u09CD\u09B0.", "\u0995\u09B0\u09CD\u09AE\u09B8\u09C2\u099A\u09BF\u09B0 \u09AC\u09BF\u09AC\u09B0\u09A3 (\u09AA\u09C1\u09B0\u09C1\u09B7 \u0993 \u09AE\u09B9\u09BF\u09B2\u09BE)", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u0997\u09A1\u09BC \u0989\u09AA\u09B8\u09CD\u09A5\u09BF\u09A4\u09BF"],
          ORG10_ROWS.map(([k, label]) => row(label, txt(`${k}_total`), txt(`${k}_target`), txt(`${k}_avg`))),
          { numbered: true }
        )
      ]
    },
    {
      id: "trb",
      title: "\u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3 \u2014 \u0995) \u09A4\u09BE\u09B0\u09AC\u09BF\u09AF\u09BC\u09BE\u09A4 (\u09A8\u09C8\u09A4\u09BF\u0995 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u0993 \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3)",
      tables: [
        table(TRB_HEADERS, TRB_ROWS_1_15.map(([k, l, g]) => trbRow(k, l, g)), { numbered: true })
      ]
    }
  ]
};
var TRB_ROWS_16_19 = [
  ["trb_16", "\u09B8\u09A6\u09B8\u09CD\u09AF (\u09B0\u09C1\u0995\u09A8) \u09AA\u09BE\u09A0\u099A\u0995\u09CD\u09B0"],
  ["trb_17", "\u0995\u09B0\u09CD\u09AE\u09C0 \u09AA\u09BE\u09A0 \u099A\u0995\u09CD\u09B0/\u0986\u09B2\u09CB\u099A\u09A8\u09BE \u099A\u0995\u09CD\u09B0"],
  ["trb_18", "\u0995\u09C1\u09B0\u0986\u09A8 \u09B8\u09CD\u099F\u09BE\u09A1\u09BF \u09B8\u09BE\u09B0\u09CD\u0995\u09C7\u09B2"],
  ["trb_19", "\u09A6\u09BE\u09B0\u09B8/\u09B8\u09B9\u09C0\u09B9 \u0995\u09C1\u09B0\u0986\u09A8 \u09A4\u09C7\u09B2\u09BE\u0993\u09AF\u09BC\u09BE\u09A4 \u0985\u09A8\u09C1\u09B6\u09C0\u09B2\u09A8"]
];
var HR2_ROWS = [
  ["hr2_01", "\u09A6\u09BE\u0993\u09AF\u09BC\u09BE\u09A4"],
  ["hr2_02", "\u09B8\u09AE\u09BE\u099C\u0995\u09B0\u09CD\u09AE"],
  ["hr2_03", "\u09AE\u09BF\u09A1\u09BF\u09AF\u09BC\u09BE"],
  ["hr2_04", "\u0986\u0987\u09B8\u09BF\u099F\u09BF"],
  ["hr2_05", "\u0985\u09AB\u09BF\u09B8/\u09AB\u09BF\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09B8\u09BF\u09AF\u09BC\u09BE\u09B2 \u09AE\u09CD\u09AF\u09BE\u09A8\u09C7\u099C\u09AE\u09C7\u09A8\u09CD\u099F"],
  ["hr2_06", "\u0987\u0982\u09B0\u09C7\u099C\u09BF \u09AD\u09BE\u09B7\u09BE"],
  ["hr2_07", "\u0986\u09B0\u09AC\u09C0 \u09AD\u09BE\u09B7\u09BE"],
  ["hr2_08", "\u099F\u09CD\u09B0\u09C7\u09A1\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u0995\u09BE\u09B0\u09BF\u0997\u09B0\u09BF \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3"]
];
var SOC3_ITEMS = [
  ["soc3_dev", "\u099B\u09CB\u099F-\u099B\u09CB\u099F \u0989\u09A8\u09CD\u09A8\u09AF\u09BC\u09A8\u09AE\u09C2\u09B2\u0995 \u0995\u09BE\u099C"],
  ["soc3_edu", "\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09B8\u09B9\u09BE\u09AF\u09BC\u09A4\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_event", "\u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u0985\u09A8\u09C1\u09B7\u09CD\u09A0\u09BE\u09A8\u09C7 \u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3/\u09B8\u09B9\u09BE\u09AF\u09BC\u09A4\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE/\u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_tech", "\u099F\u09C7\u0995\u09A8\u09BF\u0995\u09CD\u09AF\u09BE\u09B2 \u09B8\u09C7\u09AC\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8/\u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_dispute", "\u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u09AC\u09BF\u09B0\u09CB\u09A7 \u09AE\u09C0\u09AE\u09BE\u0982\u09B8\u09BE"],
  ["soc3_online", "\u0985\u09A8\u09B2\u09BE\u0987\u09A8\u09C7\u09B0 \u09AE\u09BE\u09A7\u09CD\u09AF\u09AE\u09C7 \u09B8\u09C7\u09AC\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_human", "\u09AE\u09BE\u09A8\u09AC\u09BF\u0995 \u09B8\u09B9\u09BE\u09AF\u09BC\u09A4\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_tree", "\u09AC\u09C3\u0995\u09CD\u09B7\u09B0\u09CB\u09AA\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099F\u09BF)"],
  ["soc3_loan", "\u0995\u09B0\u09CD\u099C\u09C7 \u09B9\u09BE\u09B8\u09BE\u09A8\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_aware", "\u099C\u09A8\u09B8\u099A\u09C7\u09A4\u09A8\u09A4\u09BE\u09AE\u09C2\u09B2\u0995 \u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE (\u09AE\u09CB\u099F \u0995\u09A4\u099F\u09BF)"],
  ["soc3_clean", "\u09AA\u09B0\u09BF\u09B7\u09CD\u0995\u09BE\u09B0-\u09AA\u09B0\u09BF\u099A\u09CD\u099B\u09A8\u09CD\u09A8\u09A4\u09BE/\u09AE\u09B6\u0995 \u09A8\u09BF\u09A7\u09A8 \u0985\u09AD\u09BF\u09AF\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099F\u09BF/\u09B8\u0982\u0996\u09CD\u09AF\u09BE)"],
  ["soc3_disaster", "\u09A6\u09C1\u09B0\u09CD\u09AF\u09CB\u0997\u0995\u09BE\u09B2\u09C0\u09A8 \u09B8\u09B9\u09BE\u09AF\u09BC\u09A4\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_patient", "\u09B0\u09CB\u0997\u09C0\u09B0 \u09AA\u09B0\u09BF\u099A\u09B0\u09CD\u09AF\u09BE/\u099A\u09BF\u0995\u09BF\u09CE\u09B8\u09BE \u09B8\u09B9\u09BE\u09AF\u09BC\u09A4\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_relief", "\u09A4\u09CD\u09B0\u09BE\u09A3 \u09AC\u09BF\u09A4\u09B0\u09A3 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_blood", "\u09B8\u09CD\u09AC\u09C7\u099A\u09CD\u099B\u09BE\u09AF\u09BC \u09B0\u0995\u09CD\u09A4 \u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8/\u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_otherfaith", "\u09AD\u09BF\u09A8\u09CD\u09A8\u09A7\u09B0\u09CD\u09AE\u09BE\u09AC\u09B2\u09AE\u09CD\u09AC\u09C0\u09A6\u09C7\u09B0 \u09B8\u09C7\u09AC\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8/\u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_maternal", "\u09AE\u09BE\u09A4\u09C3\u09A4\u09CD\u09AC\u0995\u09BE\u09B2\u09C0\u09A8 \u09B8\u09AE\u09AF\u09BC\u09C7 \u09B8\u09C7\u09AC\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_ghusl", "\u09AE\u09BE\u0987\u09AF\u09BC\u09CD\u09AF\u09C7\u09A4\u09C7\u09B0 \u0997\u09CB\u09B8\u09B2 (\u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_newborn", "\u09A8\u09AC\u099C\u09BE\u09A4\u0995 \u0997\u09BF\u09AB\u099F \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 (\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_janaza", "\u099C\u09BE\u09A8\u09BE\u09AF\u09BE\u09AF\u09BC \u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3 (\u09AE\u09CB\u099F \u0995\u09A4\u099F\u09BF)"],
  ["soc3_camp", "\u09AE\u09C7\u09A1\u09BF\u0995\u09CD\u09AF\u09BE\u09B2 \u0995\u09CD\u09AF\u09BE\u09AE\u09CD\u09AA (\u09AE\u09CB\u099F \u0995\u09A4\u099F\u09BF)"],
  ["soc3_job", "\u09B8\u09CD\u09AC\u09B2\u09CD\u09AA \u09AA\u09C1\u0981\u099C\u09BF\u09A4\u09C7 \u0995\u09B0\u09CD\u09AE\u09B8\u0982\u09B8\u09CD\u09A5\u09BE\u09A8\u09C7\u09B0 \u09B8\u09B9\u09BE\u09AF\u09BC\u09A4\u09BE (\u0995\u09A4\u099C\u09A8\u0995\u09C7)"],
  ["soc3_mosque", "\u099C\u09BE\u09AE\u09C7 \u09AE\u09B8\u099C\u09BF\u09A6/\u09AE\u0995\u09CD\u09A4\u09AC \u099A\u09BE\u09B2\u09C1"],
  ["soc3_other", "\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF"]
];
function soc3Rows() {
  const rows = [];
  for (let i = 0; i < SOC3_ITEMS.length; i += 2) {
    const [lk, ll] = SOC3_ITEMS[i];
    const [rk, rl] = SOC3_ITEMS[i + 1];
    rows.push(row2(ll, rl, txt(lk), txt(rk)));
  }
  return rows;
}
var STEP_6 = {
  n: 6,
  title: "\u09AE\u09BE\u09A8\u09AC\u09B8\u09AE\u09CD\u09AA\u09A6 \u0993 \u09B8\u09AE\u09BE\u099C\u09B8\u09C7\u09AC\u09BE",
  sections: [
    {
      id: "trb2",
      title: "\u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3 \u2014 \u0995) \u09A4\u09BE\u09B0\u09AC\u09BF\u09AF\u09BC\u09BE\u09A4 (\u09E7\u09EC\u2013\u09E7\u09EF)",
      tables: [
        table(
          ["\u0995\u09CD\u09B0.", "\u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE\u09C7\u09B0 \u09A7\u09B0\u09A8", "\u09AE\u09CB\u099F \u0997\u09CD\u09B0\u09C1\u09AA \u09B8\u0982\u0996\u09CD\u09AF\u09BE (\u09AA\u09C1\u09B0\u09C1\u09B7/\u09AE\u09B9\u09BF\u09B2\u09BE)", "\u09AE\u09CB\u099F \u0985\u09A7\u09BF\u09AC\u09C7\u09B6\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE (\u09AA\u09C1\u09B0\u09C1\u09B7/\u09AE\u09B9\u09BF\u09B2\u09BE)", "\u0997\u09A1\u09BC \u0989\u09AA\u09B8\u09CD\u09A5\u09BF\u09A4\u09BF (\u09AA\u09C1\u09B0\u09C1\u09B7/\u09AE\u09B9\u09BF\u09B2\u09BE)"],
          TRB_ROWS_16_19.map(([k, l]) => row(l, pair(`${k}_groups`), pair(`${k}_sessions`), pair(`${k}_avg`))),
          { numbered: true }
        )
      ]
    },
    {
      id: "hr1",
      title: "\u0996) \u09AE\u09BE\u09A8\u09AC\u09B8\u09AE\u09CD\u09AA\u09A6 \u0989\u09A8\u09CD\u09A8\u09AF\u09BC\u09A8 \u2014 \u09E7. \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0995\u09BE\u09B0\u09CD\u09AF\u0995\u09CD\u09B0\u09AE",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("\u09AE\u09BE\u09A8\u09AC\u09B8\u09AE\u09CD\u09AA\u09A6 \u09AC\u09BF\u09AD\u09BE\u0997\u09C0\u09AF\u09BC \u0995\u09AE\u09BF\u099F\u09BF\u09B0 \u09AC\u09C8\u09A0\u0995 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("hr1_meetings")),
          row("\u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE \u09AE\u09BE\u09A8\u09AC\u09B8\u09AE\u09CD\u09AA\u09A6 \u0995\u09AE\u09BF\u099F\u09BF \u09B8\u0982\u0996\u09CD\u09AF\u09BE/\u09AC\u09C8\u09A0\u0995 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", pair("hr1_thana")),
          row("\u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF\u09B0 \u0995\u09CD\u09AF\u09BE\u09B0\u09BF\u09AF\u09BC\u09BE\u09B0 \u09AE\u09CB\u099F\u09BF\u09AD\u09C7\u09B6\u09A8 \u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("hr1_motivation"))
        ])
      ]
    },
    {
      id: "hr2",
      title: "\u09E8. \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3 \u0995\u09CB\u09B0\u09CD\u09B8",
      tables: [
        table(
          ["\u0995\u09CD\u09B0\u09AE\u09BF\u0995", "\u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3 \u0995\u09CB\u09B0\u09CD\u09B8\u09C7\u09B0 \u09A8\u09BE\u09AE", "\u09AA\u09B0\u09BF\u099A\u09BE\u09B2\u09BF\u09A4 \u0995\u09CB\u09B0\u09CD\u09B8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u0995\u09CB\u09B0\u09CD\u09B8 \u09B8\u09AE\u09CD\u09AA\u09A8\u09CD\u09A8\u0995\u09BE\u09B0\u09C0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u0985\u09A8\u09CD\u09AF \u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE\u09A8 \u09B9\u09A4\u09C7 \u0995\u09CB\u09B0\u09CD\u09B8 \u09B8\u09AE\u09CD\u09AA\u09A8\u09CD\u09A8\u0995\u09BE\u09B0\u09C0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8"],
          HR2_ROWS.map(([k, l]) => row(l, txt(`${k}_courses`), txt(`${k}_completed`), txt(`${k}_other`), txt(`${k}_total`))),
          {
            numbered: true,
            note: "\u099F\u09CD\u09B0\u09C7\u09A1\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u0995\u09BE\u09B0\u09BF\u0997\u09B0\u09BF \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3 \u0995\u09CB\u09B0\u09CD\u09B8\u09C7\u09B0 \u0986\u0993\u09A4\u09BE\u09AF\u09BC \u09AB\u09BE\u09B0\u09CD\u09AE\u09BF\u0982 (\u09AA\u09CB\u09B2\u09CD\u099F\u09CD\u09B0\u09BF, \u09AB\u09BF\u09B8\u09BE\u09B0\u09BF\u099C, \u09A1\u09C7\u0987\u09B0\u09BF), \u09B8\u09C7\u09B2\u09BE\u0987/\u098F\u09AE\u09AC\u09CD\u09B0\u09AF\u09BC\u09A1\u09BE\u09B0\u09BF \u09AE\u09C7\u09B6\u09BF\u09A8 \u0985\u09AA\u09BE\u09B0\u09C7\u099F\u09B0, \u09A1\u09CD\u09B0\u09BE\u0987\u09AD\u09BF\u0982 \u0995\u09AE \u0985\u099F\u09CB\u09AE\u09C7\u0995\u09BE\u09A8\u09BF\u0995, \u09B0\u09A8\u09CD\u09A7\u09A8 \u09B6\u09BF\u09B2\u09CD\u09AA, \u09B9\u09B8\u09CD\u09A4\u09B6\u09BF\u09B2\u09CD\u09AA/\u09A8\u09CD\u09AF\u09BE\u09AA\u0995\u09BF\u09A8, \u09A4\u09BE\u0981\u09A4 \u09B6\u09BF\u09B2\u09CD\u09AA/\u09AC\u09C1\u099F\u09BF\u0995\u09B8, \u09B9\u09B8\u09CD\u09A4 \u09B6\u09BF\u09B2\u09CD\u09AA, \u0987\u09B2\u09C7\u0995\u099F\u09CD\u09B0\u09BF\u0995\u09CD\u09AF\u09BE\u09B2 \u098F\u09A8\u09CD\u09A1 \u0987\u09B2\u09C7\u0995\u099F\u09CD\u09B0\u09A8\u09BF\u0995\u09CD\u09B8 \u09B8\u09BE\u09B0\u09CD\u09AD\u09BF\u09B8\u09BF\u0982, \u09B8\u09BF\u09AD\u09BF\u09B2 \u0995\u09A8\u09B8\u09CD\u099F\u09CD\u09B0\u09BE\u0995\u09B6\u09A8/\u09AA\u09CD\u09B2\u09BE\u09AE\u09CD\u09AC\u09BF\u0982, \u0986\u0987\u09B8\u09BF\u099F\u09BF \u0987\u09A4\u09CD\u09AF\u09BE\u09A6\u09BF \u0995\u09CB\u09B0\u09CD\u09B8\u09B8\u09AE\u09C2\u09B9\u09C7\u09B0 \u09AC\u09BE\u09B8\u09CD\u09A4\u09AC\u09BE\u09AF\u09BC\u09A8 \u09B0\u09BF\u09AA\u09CB\u09B0\u09CD\u099F\u09C7\u09B0 \u09AF\u09CB\u0997\u09AB\u09B2 \u098F\u0996\u09BE\u09A8\u09C7 \u09AC\u09B8\u09BE\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964"
          }
        )
      ]
    },
    {
      id: "soc1",
      title: "\u09B8\u09AE\u09BE\u099C \u09B8\u0982\u09B8\u09CD\u0995\u09BE\u09B0 \u0993 \u09B8\u09AE\u09BE\u099C\u09B8\u09C7\u09AC\u09BE \u2014 \u09E7. \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09BF\u09A4 \u09B8\u09AE\u09BE\u099C\u0995\u09B0\u09CD\u09AE\u09C0 \u09A4\u09C8\u09B0\u09BF",
      tables: [
        table(["\u09AE\u09CB\u099F \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09BF\u09A4 \u09B8\u09AE\u09BE\u099C\u0995\u09B0\u09CD\u09AE\u09C0\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u098F \u09AC\u099B\u09B0 \u0995\u09AF\u09BC\u099F\u09BF \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3 \u0995\u09CB\u09B0\u09CD\u09B8 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u098F \u09AC\u099B\u09B0 \u0995\u09A4\u099C\u09A8 \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3 \u0995\u09CB\u09B0\u09CD\u09B8 \u09B8\u09AE\u09CD\u09AA\u09A8\u09CD\u09A8 \u0995\u09B0\u09C7\u099B\u09C7", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F"], [
          row("", num("soc1_trained"), num("soc1_courses"), num("soc1_target1"), num("soc1_completed"), num("soc1_target2"))
        ], { noLabel: true, note: "\u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09BF\u09A4 \u09B8\u09AE\u09BE\u099C\u0995\u09B0\u09CD\u09AE\u09C0 \u09AC\u09B2\u09A4\u09C7 \u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0\u09C0\u09AF\u09BC \u09AE\u09A1\u09BF\u0989\u09B2\u09C7\u09B0 \u0986\u09B2\u09CB\u0995\u09C7 \u09B8\u09AE\u09BE\u099C\u0995\u09B0\u09CD\u09AE \u09AE\u09BE\u09B8\u09CD\u099F\u09BE\u09B0 \u099F\u09CD\u09B0\u09C7\u0987\u09A8\u09BE\u09B0 \u09A6\u09CD\u09AC\u09BE\u09B0\u09BE \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3\u09AA\u09CD\u09B0\u09BE\u09AA\u09CD\u09A4 \u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF\u0995\u09C7\u0987 \u09AC\u09C1\u099D\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964" })
      ]
    },
    {
      id: "soc2",
      title: "\u09E8. \u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u0997\u09A4 \u0989\u09A6\u09CD\u09AF\u09CB\u0997\u09C7 \u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u0995\u09BE\u099C",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row2(
            "\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8 \u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF \u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u0997\u09A4 \u0989\u09A6\u09CD\u09AF\u09CB\u0997\u09C7 \u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u0995\u09BE\u099C \u0995\u09B0\u09C7\u099B\u09C7\u09A8",
            "\u09AE\u09CB\u099F \u09B8\u09C7\u09AC\u09BE\u09AA\u09CD\u09B0\u09BE\u09AA\u09CD\u09A4 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            num("soc2_workers"),
            num("soc2_beneficiaries")
          )
        ])
      ]
    },
    {
      id: "soc3",
      title: "\u09E9. \u09B8\u09BE\u09AE\u09B7\u09CD\u099F\u09BF\u0995/\u09B8\u09C7\u09AC\u09BE \u099F\u09BF\u09AE\u09C7\u09B0 \u09AE\u09BE\u09A7\u09CD\u09AF\u09AE\u09C7 \u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u0995\u09BE\u099C",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("\u09B8\u09BE\u09A7\u09BE\u09B0\u09A3 \u09B8\u09C7\u09AC\u09BE \u099F\u09BF\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("soc3_general")),
          row("\u099F\u09C7\u0995\u09A8\u09BF\u0995\u09CD\u09AF\u09BE\u09B2 \u09B8\u09C7\u09AC\u09BE \u099F\u09BF\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("soc3_technical")),
          row("\u09B8\u09CD\u09AC\u09C7\u099A\u09CD\u099B\u09BE\u09B8\u09C7\u09AC\u0995 \u099F\u09BF\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", num("soc3_volunteer"))
        ]),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], soc3Rows())
      ]
    },
    {
      id: "soc4",
      title: "\u09EA. \u09AA\u09CD\u09B0\u09BE\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE\u09A8\u09BF\u0995 \u0989\u09A6\u09CD\u09AF\u09CB\u0997\u09C7 \u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u0995\u09BE\u099C",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u0995\u09A4\u099F\u09BF \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u09A5\u09BE\u09A8\u09BE\u09AF\u09BC", "\u0995\u09A4\u099F\u09BF \u09B8\u09BE\u0982\u0997\u09A0\u09A8\u09BF\u0995 \u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1\u09C7"], [
          row("\u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE\u09A8 \u09B0\u09AF\u09BC\u09C7\u099B\u09C7", num("soc4_inst"), num("soc4_inst_thana"), num("soc4_inst_ward")),
          row("\u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE\u09A8\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u0995\u09BE\u099C \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", num("soc4_works"), num("soc4_works_thana"), num("soc4_works_ward")),
          row("\u09A8\u09A4\u09C1\u09A8 \u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE\u09A8 \u099A\u09BE\u09B2\u09C1 \u0995\u09B0\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", num("soc4_new"), num("soc4_new_thana"), num("soc4_new_ward"))
        ])
      ]
    }
  ]
};
var STEP_7 = {
  n: 7,
  title: "\u09B8\u09CD\u09AC\u09BE\u09B8\u09CD\u09A5\u09CD\u09AF-\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u0993 \u09B0\u09BE\u09B7\u09CD\u099F\u09CD\u09B0\u09C0\u09AF\u09BC \u09B8\u0982\u09B8\u09CD\u0995\u09BE\u09B0",
  sections: [
    {
      id: "soc5",
      title: "\u09EB. \u09B8\u09CD\u09AC\u09BE\u09B8\u09CD\u09A5\u09CD\u09AF \u0993 \u09AA\u09B0\u09BF\u09AC\u09BE\u09B0 \u0995\u09B2\u09CD\u09AF\u09BE\u09A3\u09AE\u09C2\u09B2\u0995 \u0995\u09BE\u099C",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row2(
            "\u09AC\u09BF\u09B6\u09C7\u09B7\u099C\u09CD\u099E \u09A1\u09BE\u0995\u09CD\u09A4\u09BE\u09B0 \u09A4\u09C8\u09B0\u09C0\u09A4\u09C7 \u09B8\u09B9\u09AF\u09CB\u0997\u09BF\u09A4\u09BE (\u0995\u09A4\u099C\u09A8\u0995\u09C7)",
            "\u09B8\u09CD\u09AC\u09BE\u09B8\u09CD\u09A5\u09CD\u09AF \u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u099F\u09CD\u09B0\u09C7\u09A8\u09BF\u0982 \u09B8\u09C7\u09A8\u09CD\u099F\u09BE\u09B0 \u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            num("soc5_doctor"),
            num("soc5_training_center")
          ),
          row2(
            "\u09B8\u09CD\u09AC\u09BE\u09B8\u09CD\u09A5\u09CD\u09AF\u0995\u09B0\u09CD\u09AE\u09C0 \u09A4\u09C8\u09B0\u09C0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u09B8\u09CD\u09AC\u09BE\u09B8\u09CD\u09A5\u09CD\u09AF \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09AE\u09C2\u09B2\u0995 \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3 \u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            num("soc5_healthworker"),
            num("soc5_health_prog")
          ),
          row2(
            "\u09A8\u09BE\u09B0\u09CD\u09B8 \u09A4\u09C8\u09B0\u09C0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u09AE\u09CB\u099F \u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3\u0995\u09BE\u09B0\u09C0\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            num("soc5_nurse"),
            num("soc5_participants")
          ),
          row2(
            "\u09A7\u09BE\u09A4\u09CD\u09B0\u09C0 \u09A4\u09C8\u09B0\u09C0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8 \u09B8\u09CD\u09AC\u09BE\u09B8\u09CD\u09A5\u09CD\u09AF\u09B8\u09C7\u09AC\u09BE \u0995\u09BE\u099C\u09C7 \u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3 \u0995\u09B0\u09C7\u099B\u09C7\u09A8",
            num("soc5_midwife"),
            num("soc5_health_workers")
          ),
          row2(
            "\u09AA\u09CD\u09AF\u09BE\u09B0\u09BE\u09AE\u09C7\u09A1\u09BF\u0995 \u09AA\u09CD\u09B0\u09B6\u09BF\u0995\u09CD\u09B7\u09A3 \u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u09AE\u09CB\u099F \u09B8\u09C7\u09AC\u09BE\u09AA\u09CD\u09B0\u09BE\u09AA\u09CD\u09A4 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            num("soc5_paramedic"),
            num("soc5_beneficiaries")
          ),
          row("\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF (\u09B8\u09CD\u09AC\u09BE\u09B8\u09CD\u09A5\u09CD\u09AF \u09AC\u09BF\u09B7\u09AF\u09BC\u0995 \u09B8\u09C7\u09AE\u09BF\u09A8\u09BE\u09B0, \u09B9\u09C7\u09B2\u09A5 \u0995\u09CD\u09AF\u09BE\u09AE\u09CD\u09AA)", num("soc5_other"))
        ])
      ]
    },
    {
      id: "soc6",
      title: "\u09EC. \u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u0993 \u0997\u09AC\u09C7\u09B7\u09A3\u09BE\u09AE\u09C2\u09B2\u0995 \u0995\u09BE\u09B0\u09CD\u09AF\u0995\u09CD\u09B0\u09AE",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F"], [
          row2("\u0986\u09A6\u09B0\u09CD\u09B6 \u09B6\u09BF\u0995\u09CD\u09B7\u0995 \u09A4\u09C8\u09B0\u09C0", "\u0997\u09AC\u09C7\u09B7\u0995 \u09A4\u09C8\u09B0\u09C0", num("soc6_teacher"), num("soc6_teacher_t"), num("soc6_researcher"), num("soc6_researcher_t")),
          row2("\u0986\u09A6\u09B0\u09CD\u09B6 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE\u09A8 \u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE\u0995\u09B0\u09A3", "\u0997\u09AC\u09C7\u09B7\u09A3\u09BE \u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE\u09A8 \u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE\u0995\u09B0\u09A3", num("soc6_inst"), num("soc6_inst_t"), num("soc6_res_inst"), num("soc6_res_inst_t")),
          row2("\u09B6\u09BF\u0995\u09CD\u09B7\u09BE \u09B8\u09C7\u09AE\u09BF\u09A8\u09BE\u09B0", "\u0986\u09B2\u09CB\u099A\u09A8\u09BE \u09B8\u09AD\u09BE", num("soc6_seminar"), num("soc6_seminar_t"), num("soc6_discussion"), num("soc6_discussion_t"))
        ])
      ]
    },
    {
      id: "soc7",
      title: "\u09ED. \u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u0995\u09BE\u099C\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u09AE\u09CB\u099F \u0986\u09AF\u09BC\u09C7\u09B0 \u0995\u09A4 \u09B6\u09A4\u09BE\u0982\u09B6 \u09AC\u09CD\u09AF\u09AF\u09BC \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B6\u09A4\u09BE\u0982\u09B6 (%)"], [
          row("\u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u0995\u09BE\u099C\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u09AE\u09CB\u099F \u0986\u09AF\u09BC\u09C7\u09B0 \u0995\u09A4 \u09B6\u09A4\u09BE\u0982\u09B6 \u09AC\u09CD\u09AF\u09AF\u09BC \u09B9\u09AF\u09BC\u09C7\u099B\u09C7", dec("soc7_pct"))
        ])
      ]
    },
    {
      id: "st1",
      title: "\u09B0\u09BE\u09B7\u09CD\u099F\u09CD\u09B0\u09C0\u09AF\u09BC \u09B8\u0982\u09B8\u09CD\u0995\u09BE\u09B0 \u0993 \u09B8\u0982\u09B6\u09CB\u09A7\u09A8 \u2014 \u09E7. \u09B0\u09BE\u099C\u09A8\u09C8\u09A4\u09BF\u0995 \u0993 \u09AA\u09CD\u09B0\u09B6\u09BE\u09B8\u09A8\u09BF\u0995 \u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997",
      tables: [
        table(["\u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997\u09C7\u09B0 \u09A7\u09B0\u09A8", "\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8 \u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997 \u0995\u09B0\u09C7\u099B\u09C7\u09A8", "\u09AE\u09CB\u099F \u0995\u09A4\u099C\u09A8\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7"], [
          row("\u09B0\u09BE\u099C\u09A8\u09C8\u09A4\u09BF\u0995 \u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u09AC\u09B0\u09CD\u0997", num("st1_political_by"), num("st1_political_with")),
          row("\u09AA\u09CD\u09B0\u09B6\u09BE\u09B8\u09A8\u09BF\u0995 \u09AC\u09CD\u09AF\u0995\u09CD\u09A4\u09BF\u09AC\u09B0\u09CD\u0997", num("st1_admin_by"), num("st1_admin_with"))
        ])
      ]
    },
    {
      id: "st2",
      title: "\u09E8. \u0995\u09B0\u09CD\u09AE\u09B8\u09C2\u099A\u09C0 \u09AC\u09BE\u09B8\u09CD\u09A4\u09AC\u09BE\u09AF\u09BC\u09A8",
      tables: [
        table(["\u0995\u09B0\u09CD\u09AE\u09B8\u09C2\u099A\u09BF\u09B0 \u09AC\u09BF\u09AC\u09B0\u09A3", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u0997\u09A1\u09BC \u0989\u09AA\u09B8\u09CD\u09A5\u09BF\u09A4\u09BF"], [
          row("\u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0 \u0998\u09CB\u09B7\u09BF\u09A4 \u09B0\u09BE\u099C\u09A8\u09C8\u09A4\u09BF\u0995 \u0995\u09B0\u09CD\u09AE\u09B8\u09C2\u099A\u09C0 \u09AA\u09BE\u09B2\u09A8", txt("st2_central_total"), txt("st2_central_avg")),
          row("\u09B8\u09CD\u09A5\u09BE\u09A8\u09C0\u09AF\u09BC\u09AD\u09BE\u09AC\u09C7 \u0998\u09CB\u09B7\u09BF\u09A4 \u0995\u09B0\u09CD\u09AE\u09B8\u09C2\u099A\u09C0: \u099C\u09A8\u09B8\u09AD\u09BE/\u09B8\u09AE\u09BE\u09AC\u09C7\u09B6/\u09AE\u09BF\u099B\u09BF\u09B2", txt("st2_local_total"), txt("st2_local_avg")),
          row("\u09B8\u09C7\u09AE\u09BF\u09A8\u09BE\u09B0/\u09B8\u09BF\u09AE\u09CD\u09AA\u09CB\u099C\u09BF\u09AF\u09BC\u09BE\u09AE/\u0986\u09B2\u09CB\u099A\u09A8\u09BE \u09B8\u09AD\u09BE", txt("st2_seminar_total"), txt("st2_seminar_avg")),
          row("\u0997\u09CB\u09B2\u099F\u09C7\u09AC\u09BF\u09B2 \u09AC\u09C8\u09A0\u0995/\u09AE\u09A4\u09AC\u09BF\u09A8\u09BF\u09AE\u09AF\u09BC", txt("st2_round_total"), txt("st2_round_avg")),
          row("\u0986\u09A8\u09CD\u09A4\u09B0\u09CD\u099C\u09BE\u09A4\u09BF\u0995 \u0987\u09B8\u09CD\u09AF\u09C1", txt("st2_intl_total"), txt("st2_intl_avg")),
          row("\u09AA\u09CB\u09B8\u09CD\u099F\u09BE\u09B0/\u09B2\u09BF\u09AB\u09B2\u09C7\u099F/\u09AC\u09C1\u0995\u09B2\u09C7\u099F/\u09B8\u09CD\u09AE\u09BE\u09B0\u0995\u09B2\u09BF\u09AA\u09BF \u09AC\u09BF\u09A4\u09B0\u09A3", txt("st2_dist_total"), txt("st2_dist_avg"))
        ])
      ]
    },
    {
      id: "st3",
      title: "\u09E9. \u099C\u09BE\u09A4\u09C0\u09AF\u09BC \u0993 \u0986\u09A8\u09CD\u09A4\u09B0\u09CD\u099C\u09BE\u09A4\u09BF\u0995 \u09A6\u09BF\u09AC\u09B8 \u09AA\u09BE\u09B2\u09A8",
      tables: [
        table(["\u09A6\u09BF\u09AC\u09B8\u09B8\u09AE\u09C2\u09B9", "\u09AE\u09CB\u099F \u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u0997\u09A1\u09BC \u0989\u09AA\u09B8\u09CD\u09A5\u09BF\u09A4\u09BF", "\u09A6\u09BF\u09AC\u09B8\u09B8\u09AE\u09C2\u09B9", "\u09AE\u09CB\u099F \u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u0997\u09A1\u09BC \u0989\u09AA\u09B8\u09CD\u09A5\u09BF\u09A4\u09BF"], [
          row2(
            "\u09B8\u09CD\u09AC\u09BE\u09A7\u09C0\u09A8\u09A4\u09BE \u0993 \u099C\u09BE\u09A4\u09C0\u09AF\u09BC \u09A6\u09BF\u09AC\u09B8",
            "\u0986\u09A8\u09CD\u09A4\u09B0\u09CD\u099C\u09BE\u09A4\u09BF\u0995 \u09AE\u09BE\u09A4\u09C3\u09AD\u09BE\u09B7\u09BE \u09A6\u09BF\u09AC\u09B8",
            num("st3_independence"),
            txt("st3_independence_avg"),
            num("st3_mother_lang"),
            txt("st3_mother_lang_avg")
          ),
          row2(
            "\u09AC\u09BF\u099C\u09AF\u09BC \u09A6\u09BF\u09AC\u09B8",
            "\u0986\u09A8\u09CD\u09A4\u09B0\u09CD\u099C\u09BE\u09A4\u09BF\u0995 \u09A8\u09BE\u09B0\u09C0 \u09A6\u09BF\u09AC\u09B8",
            num("st3_victory"),
            txt("st3_victory_avg"),
            num("st3_women"),
            txt("st3_women_avg")
          ),
          row2(
            "\u09B6\u09B9\u09C0\u09A6 \u09AC\u09C1\u09A6\u09CD\u09A7\u09BF\u099C\u09C0\u09AC\u09C0 \u09A6\u09BF\u09AC\u09B8",
            "\u09AE\u09C7 \u09A6\u09BF\u09AC\u09B8",
            num("st3_intellectual"),
            txt("st3_intellectual_avg"),
            num("st3_mayday"),
            txt("st3_mayday_avg")
          ),
          row(
            "\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF- \u0986\u09A8\u09CD\u09A4\u09B0\u09CD\u099C\u09BE\u09A4\u09BF\u0995 \u09AF\u09C1\u09AC \u09A6\u09BF\u09AC\u09B8, \u0988\u09A6 \u0987\u09A4\u09CD\u09AF\u09BE\u09A6\u09BF",
            num("st3_other"),
            txt("st3_other_avg")
          )
        ])
      ]
    },
    {
      id: "st4",
      title: "\u09EA. \u099C\u09BE\u09A4\u09C0\u09AF\u09BC \u0993 \u09B8\u09CD\u09A5\u09BE\u09A8\u09C0\u09AF\u09BC \u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u0995\u09BE\u09B0\u09CD\u09AF\u0995\u09CD\u09B0\u09AE",
      tables: [
        table(["\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8\u09C7\u09B0 \u09A7\u09B0\u09A8", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AE\u09CB\u099F \u09A8\u09AE\u09BF\u09A8\u09C0/\u09AA\u09CD\u09B0\u09BE\u09B0\u09CD\u09A5\u09C0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09BF\u09A4 \u09B8\u0982\u0996\u09CD\u09AF\u09BE: \u098F\u09AE\u09AA\u09BF/\u09AE\u09C7\u09AF\u09BC\u09B0", "\u099A\u09C7\u09AF\u09BC\u09BE\u09B0\u09AE\u09CD\u09AF\u09BE\u09A8", "\u09AD\u09BE\u0987\u09B8-\u099A\u09C7\u09AF\u09BC\u09BE\u09B0\u09AE\u09CD\u09AF\u09BE\u09A8 (\u09AA\u09C1/\u09AE)", "\u0995\u09BE\u0989\u09A8\u09CD\u09B8\u09BF\u09B2\u09B0/\u09AE\u09C7\u09AE\u09CD\u09AC\u09BE\u09B0 (\u09AA\u09C1/\u09AE)", "\u09A6\u09CD\u09AC\u09BF\u09A4\u09C0\u09AF\u09BC \u0985\u09AC\u09B8\u09CD\u09A5\u09BE\u09A8 (\u09AA\u09C1/\u09AE)"], [
          row("\u09B8\u0982\u09B8\u09A6\u09C0\u09AF\u09BC \u0986\u09B8\u09A8", txt("st4a_parl_total"), num("st4a_parl_nom"), num("st4a_parl_part"), num("st4a_parl_mp"), num("st4a_parl_chair"), pair("st4a_parl_vice"), pair("st4a_parl_coun"), pair("st4a_parl_second")),
          row("\u09B8\u09BF\u099F\u09BF \u0995\u09B0\u09CD\u09AA\u09CB:/\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE", txt("st4a_city_total"), num("st4a_city_nom"), num("st4a_city_part"), num("st4a_city_mp"), num("st4a_city_chair"), pair("st4a_city_vice"), pair("st4a_city_coun"), pair("st4a_city_second")),
          row("\u0989\u09AA\u099C\u09C7\u09B2\u09BE \u09AA\u09B0\u09BF\u09B7\u09A6", txt("st4a_upazila_total"), num("st4a_upazila_nom"), num("st4a_upazila_part"), num("st4a_upazila_mp"), num("st4a_upazila_chair"), pair("st4a_upazila_vice"), pair("st4a_upazila_coun"), pair("st4a_upazila_second")),
          row("\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8 \u09AA\u09B0\u09BF\u09B7\u09A6", txt("st4a_union_total"), num("st4a_union_nom"), num("st4a_union_part"), num("st4a_union_mp"), num("st4a_union_chair"), pair("st4a_union_vice"), pair("st4a_union_coun"), pair("st4a_union_second"))
        ]),
        table(["\u09AA\u09CD\u09B0\u09B8\u09CD\u09A4\u09C1\u09A4\u09BF\u09AE\u09C2\u09B2\u0995 \u0995\u09BE\u09B0\u09CD\u09AF\u0995\u09CD\u09B0\u09AE\u09C7\u09B0 \u09A7\u09B0\u09A8", "\u09AE\u09CB\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F"], [
          row("\u09AD\u09CB\u099F \u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0 (\u099C\u09BE\u09A4\u09C0\u09AF\u09BC/\u09B8\u09CD\u09A5\u09BE\u09A8\u09C0\u09AF\u09BC) \u09B8\u09BF\u099F\u09BF/\u0989\u09AA\u099C\u09C7\u09B2\u09BE", txt("st4b_center_total"), txt("st4b_center_g"), txt("st4b_center_t")),
          row("\u09AD\u09CB\u099F \u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0 \u0995\u09AE\u09BF\u099F\u09BF", txt("st4b_committee_total"), txt("st4b_committee_g"), txt("st4b_committee_t")),
          row("\u0995\u09C7\u09A8\u09CD\u09A6\u09CD\u09B0/\u09AC\u09C1\u09A5\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u0987\u0989\u09A8\u09BF\u099F", txt("st4b_booth_total"), txt("st4b_booth_g"), txt("st4b_booth_t")),
          row("\u099C\u09C7\u09B2\u09BE-\u09AE\u09B9\u09BE\u09A8\u0997\u09B0\u09C0/\u0989\u09AA\u099C\u09C7\u09B2\u09BE/\u09A5\u09BE\u09A8\u09BE/\u09AA\u09CC\u09B0\u09B8\u09AD\u09BE/\u0987\u0989\u09A8\u09BF\u09AF\u09BC\u09A8/\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8 \u09AA\u09B0\u09BF\u099A\u09BE\u09B2\u09A8\u09BE \u0995\u09AE\u09BF\u099F\u09BF\u09B0 \u09AC\u09C8\u09A0\u0995 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", txt("st4b_meeting_total"), txt("st4b_meeting_g"), txt("st4b_meeting_t"))
        ])
      ]
    },
    {
      id: "st5",
      title: "\u09EB. \u09AA\u09CD\u09B0\u099A\u09BE\u09B0 \u0993 \u09AE\u09BF\u09A1\u09BF\u09AF\u09BC\u09BE",
      tables: [
        table(["\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AE\u09CB\u099F \u09AA\u09A6 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3\u0995\u09C3\u09A4 \u09AA\u09A6 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09BF\u09A4 \u09AA\u09A6 \u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("", num("st5a_elections"), num("st5a_posts"), num("st5a_participated"), num("st5a_elected"))
        ], { noLabel: true }),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row2(
            "\u09AA\u09CD\u09B0\u09C7\u09B8 \u09AC\u09BF\u099C\u09CD\u099E\u09AA\u09CD\u09A4\u09BF/\u09AC\u09BF\u09AC\u09C3\u09A4\u09BF \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u09B8\u09BE\u09AE\u09BE\u099C\u09BF\u0995 \u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997 \u09AE\u09BE\u09A7\u09CD\u09AF\u09AE\u09C7 \u09AA\u09CB\u09B8\u09CD\u099F/\u09B2\u09BE\u0987\u09AD \u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            pair("st5b_press"),
            pair("st5b_social")
          ),
          row2(
            "\u09AA\u09CD\u09B0\u09A4\u09BF\u09AC\u09BE\u09A6 \u09B2\u09BF\u09AA\u09BF \u09AA\u09CD\u09B0\u09C7\u09B0\u09A3 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u099F\u09BF\u09AD\u09BF/\u09B0\u09C7\u09A1\u09BF\u0993/\u0985\u09A8\u09B2\u09BE\u0987\u09A8\u09C7 \u0987\u09A8\u09CD\u099F\u09BE\u09B0\u09AD\u09BF\u0989 \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            num("st5b_protest"),
            num("st5b_interview")
          )
        ])
      ]
    }
  ]
};
var STEP_8 = {
  n: 8,
  title: "\u0986\u0987\u09A8-\u09AE\u09BE\u09A8\u09AC\u09BE\u09A7\u09BF\u0995\u09BE\u09B0 \u0993 \u09AE\u09A8\u09CD\u09A4\u09AC\u09CD\u09AF",
  sections: [
    {
      id: "st6",
      title: "\u09EC. \u0986\u0987\u09A8 \u0993 \u09AC\u09BF\u099A\u09BE\u09B0",
      tables: [
        table(["\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AE\u09CB\u099F \u09AA\u09A6 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3\u0995\u09C3\u09A4 \u09AA\u09A6 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09BF\u09A4 \u09AA\u09A6 \u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("", num("st6a_elections"), num("st6a_posts"), num("st6a_participated"), num("st6a_elected"))
        ], { noLabel: true }),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row2(
            "\u0986\u0987\u09A8 \u09AC\u09BF\u09B7\u09AF\u09BC\u0995 \u0995\u09AE\u09BF\u099F\u09BF/\u09B8\u09C7\u09B2 \u0997\u09A0\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u0986\u0987\u09A8\u099C\u09C0\u09AC\u09C0 \u099C\u09A8\u09B6\u0995\u09CD\u09A4\u09BF \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            num("st6b_committee"),
            num("st6b_lawyers")
          ),
          row2(
            "\u0986\u0987\u09A8\u09BF \u09B8\u09B9\u09BE\u09AF\u09BC\u09A4\u09BE \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u09A8\u09A4\u09C1\u09A8 \u0986\u0987\u09A8\u099C\u09C0\u09AC\u09C0 \u09A4\u09C8\u09B0\u09C0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            num("st6b_aid"),
            num("st6b_new")
          )
        ])
      ]
    },
    {
      id: "st7",
      title: "\u09ED. \u09AE\u09BE\u09A8\u09AC\u09BE\u09A7\u09BF\u0995\u09BE\u09B0",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row2(
            "\u09AE\u09BE\u09A8\u09AC\u09BE\u09A7\u09BF\u0995\u09BE\u09B0 \u09B8\u0982\u0997\u09A0\u09A8 \u09AA\u09CD\u09B0\u09A4\u09BF\u09B7\u09CD\u09A0\u09BE\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u099C\u09BE\u09A4\u09C0\u09AF\u09BC \u0993 \u0986\u09A8\u09CD\u09A4\u09B0\u09CD\u099C\u09BE\u09A4\u09BF\u0995 \u09AE\u09BE\u09A8\u09AC\u09BE\u09A7\u09BF\u0995\u09BE\u09B0 \u09B8\u0982\u09B8\u09CD\u09A5\u09BE\u09B0 \u09B6\u09BE\u0996\u09BE \u099A\u09BE\u09B2\u09C1\u0995\u09B0\u09A3 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            num("st7_org"),
            num("st7_branch")
          )
        ]),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F"], [
          row("\u09AE\u09BE\u09A8\u09AC\u09BE\u09A7\u09BF\u0995\u09BE\u09B0 \u0995\u09B0\u09CD\u09AE\u09C0 \u09A4\u09C8\u09B0\u09C0", num("st7_workers"), txt("st7_workers_g"), num("st7_workers_t"))
        ])
      ]
    },
    {
      id: "st8",
      title: "\u09EE. \u09B6\u09BF\u09B2\u09CD\u09AA \u0993 \u09AC\u09BE\u09A3\u09BF\u099C\u09CD\u09AF",
      tables: [
        table(["\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8\u09C7\u09B0 \u09A7\u09B0\u09A8", "\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AE\u09CB\u099F \u09AA\u09A6 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u0985\u0982\u09B6\u0997\u09CD\u09B0\u09B9\u09A3\u0995\u09C3\u09A4 \u09AA\u09A6 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09BF\u09A4 \u09AA\u09A6 \u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("\u099A\u09C7\u09AE\u09CD\u09AC\u09BE\u09B0 \u0985\u09AC \u0995\u09AE\u09BE\u09B0\u09CD\u09B8", num("st8a_chamber_e"), num("st8a_chamber_posts"), num("st8a_chamber_part"), num("st8a_chamber_elected")),
          row("\u09AC\u09CD\u09AF\u09AC\u09B8\u09BE\u09AF\u09BC\u09C0 \u09B8\u09AE\u09BF\u09A4\u09BF/\u09AC\u09BE\u099C\u09BE\u09B0 \u0995\u09AE\u09BF\u099F\u09BF", num("st8a_traders_e"), num("st8a_traders_posts"), num("st8a_traders_part"), num("st8a_traders_elected")),
          row("\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF", num("st8a_other_e"), num("st8a_other_posts"), num("st8a_other_part"), num("st8a_other_elected"))
        ]),
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row("\u09B6\u09BF\u09B2\u09CD\u09AA \u0993 \u09AC\u09CD\u09AF\u09AC\u09B8\u09BE \u09AC\u09BF\u09B7\u09AF\u09BC\u0995 \u09B8\u09AD\u09BE/\u09B8\u09C7\u09AE\u09BF\u09A8\u09BE\u09B0 \u09B8\u0982\u0996\u09CD\u09AF\u09BE", txt("st8b_meetings"))
        ])
      ]
    },
    {
      id: "st9",
      title: "\u09EF. \u0989\u09A6\u09CD\u09AF\u09CB\u0995\u09CD\u09A4\u09BE \u0993 \u09AC\u09BF\u09B6\u09C7\u09B7\u099C\u09CD\u099E \u09A4\u09C8\u09B0\u09C0",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09C3\u09A6\u09CD\u09A7\u09BF", "\u099F\u09BE\u09B0\u09CD\u0997\u09C7\u099F"], [
          row2(
            "\u0986\u0987\u099F\u09BF \u0989\u09A6\u09CD\u09AF\u09CB\u0995\u09CD\u09A4\u09BE \u09A4\u09C8\u09B0\u09C0",
            "\u0985\u09B0\u09CD\u09A5\u09A8\u09C0\u09A4\u09BF\u09AC\u09BF\u09A6",
            num("st9_it"),
            txt("st9_it_g"),
            num("st9_it_t"),
            num("st9_economist"),
            txt("st9_economist_g"),
            num("st9_economist_t")
          ),
          row2(
            "\u0995\u09C3\u09B7\u09BF \u0989\u09A6\u09CD\u09AF\u09CB\u0995\u09CD\u09A4\u09BE \u09A4\u09C8\u09B0\u09C0",
            "\u09AC\u09BF\u09B6\u09C7\u09B7\u099C\u09CD\u099E \u09AA\u09CD\u09B0\u0995\u09CC\u09B6\u09B2\u09C0 \u09A4\u09C8\u09B0\u09C0",
            num("st9_agri"),
            txt("st9_agri_g"),
            num("st9_agri_t"),
            num("st9_engineer"),
            txt("st9_engineer_g"),
            num("st9_engineer_t")
          ),
          row2(
            "\u0989\u09A6\u09CD\u09AF\u09CB\u0995\u09CD\u09A4\u09BE \u09A4\u09C8\u09B0\u09C0 (\u09B8\u09C7\u09AC\u09BE \u0993 \u09AC\u09CD\u09AF\u09AC\u09B8\u09BE-\u09AC\u09BE\u09A3\u09BF\u099C\u09CD\u09AF)",
            "\u0986\u0987\u099F\u09BF \u09AC\u09BF\u09B6\u09C7\u09B7\u099C\u09CD\u099E \u09A4\u09C8\u09B0\u09C0",
            num("st9_service"),
            txt("st9_service_g"),
            num("st9_service_t"),
            num("st9_it_expert"),
            txt("st9_it_expert_g"),
            num("st9_it_expert_t")
          ),
          row2(
            "\u09B6\u09BF\u09B2\u09CD\u09AA\u09CB\u09A6\u09CD\u09AF\u09CB\u0995\u09CD\u09A4\u09BE \u09A4\u09C8\u09B0\u09C0",
            "\u0995\u09C3\u09B7\u09BF \u09AC\u09BF\u09B6\u09C7\u09B7\u099C\u09CD\u099E \u09A4\u09C8\u09B0\u09C0",
            num("st9_industrial"),
            txt("st9_industrial_g"),
            num("st9_industrial_t"),
            num("st9_agri_expert"),
            txt("st9_agri_expert_g"),
            num("st9_agri_expert_t")
          ),
          row("\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF (\u09A8\u09BE\u09B0\u09C0 \u0989\u09A6\u09CD\u09AF\u09CB\u0995\u09CD\u09A4\u09BE)", num("st9_other"), txt("st9_other_g"), num("st9_other_t"))
        ])
      ]
    },
    {
      id: "st10",
      title: "\u09E7\u09E6. \u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF \u0995\u09B0\u09CD\u09AE\u09B8\u09C2\u099A\u09C0",
      tables: [
        table(["\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE", "\u09AC\u09BF\u09AC\u09B0\u09A3", "\u09B8\u0982\u0996\u09CD\u09AF\u09BE"], [
          row2(
            "\u09AC\u09BF\u099C\u09CD\u099E\u09BE\u09A8 \u0993 \u09A4\u09A5\u09CD\u09AF\u09AA\u09CD\u09B0\u09AF\u09C1\u0995\u09CD\u09A4\u09BF \u09AC\u09BF\u09B7\u09AF\u09BC\u0995 \u0995\u09CD\u09AF\u09BE\u09AE\u09CD\u09AA\u09C7\u0987\u09A8 \u09B8\u0982\u0996\u09CD\u09AF\u09BE",
            "\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF (\u09B8\u09AE\u09BE\u09AC\u09C7\u09B6- \u09E7)",
            num("st10_science"),
            num("st10_other")
          )
        ])
      ]
    }
  ]
};
var STEPS = [STEP_1, STEP_2, STEP_3, STEP_4, STEP_5, STEP_6, STEP_7, STEP_8];
var ALL_CELLS = [];
for (const step of STEPS) {
  for (const sec of step.sections) {
    for (const t of sec.tables) {
      for (const r of t.rows) {
        for (const c of r.cells) ALL_CELLS.push({ ...c, step: step.n, section: sec.title, table: t.title });
      }
    }
  }
}
var CELL_MAP = Object.fromEntries(ALL_CELLS.map((c) => [c.key, c]));
var INPUT_CELLS = ALL_CELLS.filter((c) => c.type !== "auto" && c.type !== "autoText");
var AUTO_CELLS = ALL_CELLS.filter((c) => c.type === "auto" || c.type === "autoText");

// src/lib/bn.ts
var EN_DIGITS = { "\u09E6": "0", "\u09E7": "1", "\u09E8": "2", "\u09E9": "3", "\u09EA": "4", "\u09EB": "5", "\u09EC": "6", "\u09ED": "7", "\u09EE": "8", "\u09EF": "9" };
function toEnDigits(s) {
  return s.replace(/[০-৯]/g, (d) => EN_DIGITS[d] ?? d);
}
function splitSlash(s) {
  if (!s) return [];
  return toEnDigits(String(s)).split("/").map((p) => {
    const t = p.trim();
    if (t === "") return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  });
}
function sumSlashValues(values) {
  let parts = [];
  let any = false;
  for (const v of values) {
    const sp = splitSlash(v);
    if (sp.length === 0 || sp.every((x) => x === null)) continue;
    any = true;
    const len = Math.max(parts.length, sp.length);
    const next = [];
    for (let i = 0; i < len; i++) {
      const a = parts[i] ?? null;
      const b = sp[i] ?? null;
      if (a === null && b === null) next.push(null);
      else next.push((a ?? 0) + (b ?? 0));
    }
    parts = next;
  }
  if (!any) return null;
  return parts.map((p) => p === null ? "" : String(p)).join("/");
}

// src/lib/values.ts
function isEmptyValue(v) {
  if (!v) return true;
  return v.num === null && v.m === null && v.f === null && (v.text === null || v.text === void 0 || v.text.trim() === "");
}
function cellTotal(v) {
  if (!v) return null;
  if (v.num !== null && v.num !== void 0) return v.num;
  const m = v.m ?? 0;
  const f = v.f ?? 0;
  if (v.m === null && v.f === null) return null;
  return m + f;
}
function computeAuto(cell, values) {
  if (cell.type === "auto") {
    let sum = 0;
    let any = false;
    for (const k of cell.autoOf ?? []) {
      const t = cellTotal(values[k]);
      if (t !== null) {
        sum += t;
        any = true;
      }
    }
    return any ? { num: sum } : null;
  }
  if (cell.type === "autoText") {
    const texts = (cell.autoOf ?? []).map((k) => values[k]?.text ?? null);
    const s = sumSlashValues(texts);
    return s === null ? null : { text: s };
  }
  return null;
}
function withAutos(values) {
  const out = { ...values };
  for (const c of AUTO_CELLS) {
    const v = computeAuto(c, out);
    if (v) out[c.key] = v;
    else delete out[c.key];
  }
  return out;
}
function totalDawatCheck(values) {
  const withAuto = withAutos(values);
  let expected = 0;
  let any = false;
  for (const k of TOTAL_DAWAT_PARTS) {
    const t = cellTotal(withAuto[k]);
    if (t !== null) {
      expected += t;
      any = true;
    }
  }
  const entered = withAuto[TOTAL_DAWAT_KEY]?.num ?? null;
  return { expected: any ? expected : null, entered, match: entered === null || !any || entered === expected };
}
function validateValues(values) {
  const issues = [];
  for (const c of ALL_CELLS) {
    if (c.type === "auto" || c.type === "autoText") continue;
    const v = values[c.key];
    if (!v || isEmptyValue(v)) continue;
    if (c.type === "number" || c.type === "decimal") {
      if (v.num !== null && v.num !== void 0 && v.num < 0) {
        issues.push({ key: c.key, step: c.step, message: "\u098B\u09A3\u09BE\u09A4\u09CD\u09AE\u0995 \u09B8\u0982\u0996\u09CD\u09AF\u09BE \u09A6\u09C7\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AC\u09C7 \u09A8\u09BE\u0964" });
      }
      if (c.type === "number" && v.num !== null && v.num !== void 0 && !Number.isInteger(v.num)) {
        issues.push({ key: c.key, step: c.step, message: "\u09AA\u09C2\u09B0\u09CD\u09A3\u09B8\u0982\u0996\u09CD\u09AF\u09BE \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964" });
      }
    }
    if (c.type === "pair") {
      for (const part of [v.m, v.f]) {
        if (part !== null && part !== void 0 && (part < 0 || !Number.isInteger(part))) {
          issues.push({ key: c.key, step: c.step, message: "\u099C\u09CB\u09A1\u09BC\u09BE \u0998\u09B0\u09C7 \u09AA\u09C2\u09B0\u09CD\u09A3\u09B8\u0982\u0996\u09CD\u09AF\u09BE (\u2265 \u09E6) \u09A6\u09BF\u09A4\u09C7 \u09B9\u09AC\u09C7\u0964" });
          break;
        }
      }
    }
  }
  return issues;
}
function sumTextValues(texts) {
  const usable = texts.filter((t) => t !== null && t !== void 0 && String(t).trim() !== "");
  if (usable.length === 0) return null;
  const s = sumSlashValues(usable);
  return s;
}
function aggregateValues(list) {
  const out = {};
  for (const c of ALL_CELLS) {
    if (c.type === "auto" || c.type === "autoText") continue;
    if (c.type === "number" || c.type === "decimal") {
      let sum = 0;
      let any = false;
      for (const v of list) {
        const n = v[c.key]?.num;
        if (n !== null && n !== void 0) {
          sum += n;
          any = true;
        }
      }
      if (any) out[c.key] = { num: c.type === "decimal" ? Math.round(sum * 10) / 10 : sum };
    } else if (c.type === "pair") {
      let sm = 0, sf = 0, any = false;
      for (const v of list) {
        const val = v[c.key];
        if (val?.m !== null && val?.m !== void 0) {
          sm += val.m;
          any = true;
        }
        if (val?.f !== null && val?.f !== void 0) {
          sf += val.f;
          any = true;
        }
      }
      if (any) out[c.key] = { m: sm, f: sf };
    } else if (c.type === "text") {
      if (c.derived) continue;
      const texts = list.map((v) => v[c.key]?.text ?? null);
      const s = sumTextValues(texts);
      if (s !== null) out[c.key] = { text: s };
    }
  }
  {
    let sum = 0;
    let any = false;
    for (const v of list) {
      const n = v[TOTAL_DAWAT_KEY]?.num;
      if (n !== null && n !== void 0) {
        sum += n;
        any = true;
      }
    }
    if (any) out[TOTAL_DAWAT_KEY] = { num: sum };
  }
  return finalizeAggregatedValues(out);
}
function finalizeAggregatedValues(values) {
  const withAuto = withAutos(values);
  for (const c of ALL_CELLS) {
    if (!c.derived) continue;
    if (c.derived.kind === "growth") {
      const curr = cellTotal(withAuto[c.derived.curr]);
      const prev = cellTotal(withAuto[c.derived.prev]);
      if (curr !== null && prev !== null) withAuto[c.key] = { text: String(curr - prev) };
    } else if (c.derived.kind === "rate") {
      const curr = cellTotal(withAuto[c.derived.curr]);
      const target = cellTotal(withAuto[c.derived.target]);
      if (curr !== null && target !== null && target > 0) {
        const pct = Math.round(curr / target * 1e3) / 10;
        withAuto[c.key] = { text: `${pct}%` };
      }
    }
  }
  return withAuto;
}
function valuesFromRows(rows) {
  const out = {};
  for (const r of rows) {
    const def = CELL_MAP[r.field_key];
    if (!def && r.field_key !== TOTAL_DAWAT_KEY) continue;
    const v = {};
    if (!def || def.type === "number" || def.type === "decimal") v.num = r.value_num === null ? null : Number(r.value_num);
    else if (def.type === "pair") {
      v.m = r.value_pair_m === null ? null : Number(r.value_pair_m);
      v.f = r.value_pair_f === null ? null : Number(r.value_pair_f);
    } else v.text = r.value_text;
    out[r.field_key] = v;
  }
  return out;
}
function valuesToRows(values) {
  const rows = [];
  for (const c of ALL_CELLS) {
    if (c.type === "auto" || c.type === "autoText") continue;
    const v = values[c.key];
    if (!v || isEmptyValue(v)) continue;
    if (c.type === "number" || c.type === "decimal") {
      rows.push({ field_key: c.key, value_text: null, value_num: v.num ?? null, value_pair_m: null, value_pair_f: null });
    } else if (c.type === "pair") {
      rows.push({ field_key: c.key, value_text: null, value_num: null, value_pair_m: v.m ?? null, value_pair_f: v.f ?? null });
    } else {
      rows.push({ field_key: c.key, value_text: v.text ?? null, value_num: null, value_pair_m: null, value_pair_f: null });
    }
  }
  const td = values[TOTAL_DAWAT_KEY];
  if (td && td.num !== null && td.num !== void 0) {
    rows.push({ field_key: TOTAL_DAWAT_KEY, value_text: null, value_num: td.num, value_pair_m: null, value_pair_f: null });
  }
  return rows;
}

// ../goals/goal/hidden_files/dummy-test.ts
var YEAR = 2026;
var MONTH = 12;
var phase = process.argv[2] ?? "phase0";
var envText = readFileSync("/home/hatch/workspace/raj-reporting/.env", "utf8");
var env = {};
for (const line of envText.split("\n")) {
  const i = line.indexOf("=");
  if (i > 0) env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
}
var SUPABASE_URL = env.VITE_SUPABASE_URL;
var ANON = env.VITE_SUPABASE_ANON_KEY;
var pwText = readFileSync("/home/hatch/workspace/goals/goal/hidden_files/thana-temp-passwords.md", "utf8");
var passwords = /* @__PURE__ */ new Map();
for (const m of pwText.matchAll(/\|\s*(\d{2})\s*\|[^|]*\|\s*`([^`]+)`\s*\|/g)) passwords.set(m[1], m[2]);
async function rpc(fn, args) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify(args)
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
  }
  if (!res.ok) throw new Error(`${fn} HTTP ${res.status}: ${text.slice(0, 300)}`);
  return data;
}
function mulberry32(seed) {
  return function() {
    let t = seed += 1831565813;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var cellByKey = new Map(ALL_CELLS.map((c) => [c.key, c]));
var autoTextComponents = /* @__PURE__ */ new Set();
for (const c of ALL_CELLS) if (c.type === "autoText") for (const k of c.autoOf ?? []) autoTextComponents.add(k);
var derivedCells = ALL_CELLS.filter((c) => c.derived);
var prevTargetKeys = /* @__PURE__ */ new Set();
for (const c of derivedCells) {
  if (c.derived?.prev) prevTargetKeys.add(c.derived.prev);
  if (c.derived?.target) prevTargetKeys.add(c.derived.target);
}
var proseHints = ["detail", "note", "comment", "poster", "leaflet", "remark", "name", "title", "address"];
var prosePhrases = [
  "\u09A1\u09BE\u09AE\u09BF \u09A4\u09A5\u09CD\u09AF \u2014 \u09AA\u09CB\u09B8\u09CD\u099F\u09BE\u09B0 \u0993 \u09B2\u09BF\u09AB\u09B2\u09C7\u099F \u09AC\u09BF\u09A4\u09B0\u09A3 \u0995\u09B0\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
  "\u09A1\u09BE\u09AE\u09BF \u09A4\u09A5\u09CD\u09AF \u2014 \u098F\u09B2\u09BE\u0995\u09BE\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995 \u0995\u09B0\u09CD\u09AE\u09B8\u09C2\u099A\u09BF \u09AA\u09BE\u09B2\u09A8 \u0995\u09B0\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
  "\u09A1\u09BE\u09AE\u09BF \u09A4\u09A5\u09CD\u09AF \u2014 \u09AC\u09BF\u09B6\u09C7\u09B7 \u0989\u09A6\u09CD\u09AF\u09CB\u0997 \u09A8\u09C7\u0993\u09AF\u09BC\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
  "\u09A1\u09BE\u09AE\u09BF \u09A4\u09A5\u09CD\u09AF \u2014 \u09A8\u09BF\u09AF\u09BC\u09AE\u09BF\u09A4 \u0995\u09BE\u09B0\u09CD\u09AF\u0995\u09CD\u09B0\u09AE \u099A\u09B2\u09AE\u09BE\u09A8 \u0986\u099B\u09C7"
];
function generateDummy(index) {
  const code = String(index + 1).padStart(2, "0");
  const scale = 0.55 + index * 0.065;
  const rng = mulberry32(20261214 + index * 7919);
  const values = {};
  const num2 = (max) => rng() < 0.08 ? 0 : Math.round((rng() * max + 2) * scale);
  for (const c of INPUT_CELLS) {
    if (prevTargetKeys.has(c.key)) continue;
    if (c.type === "number") {
      values[c.key] = { num: num2(55) };
    } else if (c.type === "decimal") {
      values[c.key] = { num: Math.round((rng() * 9 + 0.5) * 10) / 10 };
    } else if (c.type === "pair") {
      values[c.key] = {
        m: rng() < 0.05 ? 0 : Math.round((rng() * 38 + 1) * scale),
        f: rng() < 0.05 ? 0 : Math.round((rng() * 38 + 1) * scale)
      };
    } else if (c.type === "text") {
      if (c.derived) continue;
      if (autoTextComponents.has(c.key) || !proseHints.some((h) => c.key.includes(h))) {
        values[c.key] = { text: `${num2(30)}/${num2(30)}` };
      } else {
        values[c.key] = { text: `${prosePhrases[Math.floor(rng() * prosePhrases.length)]} (\u09A5\u09BE\u09A8\u09BE ${code})` };
      }
    }
  }
  const setRelative = (key, factor) => {
    if (!key || values[key]) return;
    const def = cellByKey.get(key);
    if (!def) return;
    const currKey = derivedCells.find((d) => d.derived?.prev === key || d.derived?.target === key)?.derived?.curr;
    const currTotal = currKey ? cellTotal(values[currKey]) ?? 20 : 20;
    const total = Math.max(0, Math.round(currTotal * factor()));
    if (def.type === "pair") {
      const m = Math.round(total * (0.45 + rng() * 0.2));
      values[key] = { m, f: Math.max(0, total - m) };
    } else if (def.type === "decimal") {
      values[key] = { num: Math.round(total * 10) / 10 };
    } else if (def.type === "text") {
      values[key] = { text: String(total) };
    } else {
      values[key] = { num: total };
    }
  };
  for (const d of derivedCells) {
    setRelative(d.derived?.prev, () => 0.8 + rng() * 0.3);
    setRelative(d.derived?.target, () => 1.05 + rng() * 0.45);
  }
  for (const d of derivedCells) {
    const curr = d.derived?.curr ? cellTotal(values[d.derived.curr]) : null;
    if (d.derived?.kind === "growth") {
      const prev = d.derived.prev ? cellTotal(values[d.derived.prev]) : null;
      const g = curr !== null && prev !== null ? curr - prev : 0;
      values[d.key] = { text: index % 6 === 0 ? `\u09AE\u09BE\u09A8\u09CB\u09A8\u09CD\u09A8\u09AF\u09BC\u09A8- ${g}` : String(g) };
    } else if (d.derived?.kind === "rate") {
      const target = d.derived.target ? cellTotal(values[d.derived.target]) : null;
      const pct = curr !== null && target !== null && target > 0 ? Math.round(curr / target * 1e3) / 10 : 0;
      values[d.key] = { text: `${pct}%` };
    }
  }
  const withAuto = withAutos(values);
  let td = 0;
  for (const k of TOTAL_DAWAT_PARTS) td += cellTotal(withAuto[k]) ?? 0;
  values[TOTAL_DAWAT_KEY] = { num: td };
  const meta = {
    period_label: "\u09A1\u09BF\u09B8\u09C7\u09AE\u09CD\u09AC\u09B0",
    year: YEAR,
    amir_name: `\u09A1\u09BE\u09AE\u09BF \u0986\u09AE\u09C0\u09B0 (\u09A5\u09BE\u09A8\u09BE ${code})`,
    population: Math.round((25e3 + rng() * 6e4) * scale),
    target_annual: Math.round(400 * scale),
    target_half_yearly: Math.round(200 * scale),
    amir_comment: "\u09A1\u09BE\u09AE\u09BF \u09AE\u09A8\u09CD\u09A4\u09AC\u09CD\u09AF \u2014 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE\u09B0 \u099C\u09A8\u09CD\u09AF \u09A4\u09C8\u09B0\u09BF\u0964",
    signature_name: `\u09A1\u09BE\u09AE\u09BF \u0986\u09AE\u09C0\u09B0 (\u09A5\u09BE\u09A8\u09BE ${code})`,
    signature_date: "2026-12-31"
  };
  return { code, values, meta };
}
function bruteCellTotal(v) {
  if (!v) return null;
  if (v.num !== null && v.num !== void 0) return v.num;
  if ((v.m === null || v.m === void 0) && (v.f === null || v.f === void 0)) return null;
  return (v.m ?? 0) + (v.f ?? 0);
}
function parseSlashParts(text) {
  if (!text || text.trim() === "") return [];
  return text.split("/").map((p) => {
    const cleaned = p.trim().replace(/,/g, "").replace(/[০-৯]/g, (d) => String("\u09E6\u09E7\u09E8\u09E9\u09EA\u09EB\u09EC\u09ED\u09EE\u09EF".indexOf(d)));
    const n = Number(cleaned);
    return cleaned !== "" && Number.isFinite(n) ? n : null;
  });
}
function bruteSlash(texts) {
  let parts = [];
  let any = false;
  for (const t of texts) {
    const sp = parseSlashParts(t);
    if (sp.length === 0 || sp.every((x) => x === null)) continue;
    any = true;
    const len = Math.max(parts.length, sp.length);
    const next = [];
    for (let i = 0; i < len; i++) {
      const a = parts[i] ?? null;
      const b = sp[i] ?? null;
      next.push(a === null && b === null ? null : (a ?? 0) + (b ?? 0));
    }
    parts = next;
  }
  if (!any) return null;
  return parts.map((p) => p === null ? "" : String(p)).join("/");
}
function bruteForceCity(list) {
  const out = {};
  for (const c of ALL_CELLS) {
    if (c.type === "auto" || c.type === "autoText") continue;
    if (c.type === "number" || c.type === "decimal") {
      let s = 0, any = false;
      for (const v of list) {
        const n = v[c.key]?.num;
        if (n !== null && n !== void 0) {
          s += n;
          any = true;
        }
      }
      if (any) out[c.key] = { num: c.type === "decimal" ? Math.round(s * 10) / 10 : s };
    } else if (c.type === "pair") {
      let sm = 0, sf = 0, any = false;
      for (const v of list) {
        const val = v[c.key];
        if (val?.m !== null && val?.m !== void 0) {
          sm += val.m;
          any = true;
        }
        if (val?.f !== null && val?.f !== void 0) {
          sf += val.f;
          any = true;
        }
      }
      if (any) out[c.key] = { m: sm, f: sf };
    } else if (c.type === "text" && !c.derived) {
      const s = bruteSlash(list.map((v) => v[c.key]?.text ?? null));
      if (s !== null) out[c.key] = { text: s };
    }
  }
  let hs = 0, hany = false;
  for (const v of list) {
    const n = v[TOTAL_DAWAT_KEY]?.num;
    if (n !== null && n !== void 0) {
      hs += n;
      hany = true;
    }
  }
  if (hany) out[TOTAL_DAWAT_KEY] = { num: hs };
  for (let iter = 0; iter < 10; iter++) {
    let changed = false;
    for (const c of ALL_CELLS) {
      if (c.type === "auto") {
        let s = 0, any = false;
        for (const k of c.autoOf ?? []) {
          const t = bruteCellTotal(out[k]);
          if (t !== null) {
            s += t;
            any = true;
          }
        }
        const nv = any ? { num: s } : void 0;
        if (JSON.stringify(nv) !== JSON.stringify(out[c.key])) {
          if (nv) out[c.key] = nv;
          else delete out[c.key];
          changed = true;
        }
      } else if (c.type === "autoText") {
        const s = bruteSlash((c.autoOf ?? []).map((k) => out[k]?.text ?? null));
        const nv = s !== null ? { text: s } : void 0;
        if (JSON.stringify(nv) !== JSON.stringify(out[c.key])) {
          if (nv) out[c.key] = nv;
          else delete out[c.key];
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
  for (const c of derivedCells) {
    if (c.derived?.kind === "growth") {
      const curr = c.derived.curr ? bruteCellTotal(out[c.derived.curr]) : null;
      const prev = c.derived.prev ? bruteCellTotal(out[c.derived.prev]) : null;
      if (curr !== null && prev !== null) out[c.key] = { text: String(curr - prev) };
    } else if (c.derived?.kind === "rate") {
      const curr = c.derived.curr ? bruteCellTotal(out[c.derived.curr]) : null;
      const target = c.derived.target ? bruteCellTotal(out[c.derived.target]) : null;
      if (curr !== null && target !== null && target > 0) out[c.key] = { text: `${Math.round(curr / target * 1e3) / 10}%` };
    }
  }
  return out;
}
function valuesEqual(a, b) {
  const ea = !a || isEmptyValue(a);
  const eb = !b || isEmptyValue(b);
  if (ea && eb) return true;
  if (ea !== eb) return false;
  const close = (x, y) => (x === null || x === void 0) && (y === null || y === void 0) ? true : x !== null && x !== void 0 && y !== null && y !== void 0 && Math.abs(x - y) < 1e-9;
  if (!close(a.num, b.num) || !close(a.m, b.m) || !close(a.f, b.f)) return false;
  const ta = a.text ?? null;
  const tb = b.text ?? null;
  if (ta === tb) return true;
  if (ta === null || tb === null) return false;
  const pa = parseSlashParts(ta.replace(/%$/, ""));
  const pb = parseSlashParts(tb.replace(/%$/, ""));
  if (pa.length > 0 && pa.length === pb.length && pa.every((x) => x !== null) && pb.every((x) => x !== null)) {
    return pa.every((x, i) => Math.abs(x - pb[i]) < 1e-9);
  }
  return false;
}
function compareValues(expected, actual, label) {
  const keys = /* @__PURE__ */ new Set([...Object.keys(expected), ...Object.keys(actual)]);
  const mismatches = [];
  for (const k of keys) {
    if (!valuesEqual(expected[k], actual[k])) mismatches.push({ key: k, expected: expected[k], actual: actual[k] });
  }
  return { label, total: keys.size, matched: keys.size - mismatches.length, mismatches };
}
async function main() {
  const dummies = Array.from({ length: 17 }, (_, i) => generateDummy(i));
  const summary = { phase, cells_total: ALL_CELLS.length, input_cells: INPUT_CELLS.length };
  summary.derived_cells = derivedCells.length;
  summary.derived_outside_sql_exclusion = derivedCells.filter((c) => !/^org[1235]_.*_(growth|rate)$/.test(c.key)).map((c) => c.key);
  const textCells = INPUT_CELLS.filter((c) => c.type === "text" && !c.derived);
  summary.text_cells = textCells.length;
  summary.text_slash_cells = textCells.filter((c) => autoTextComponents.has(c.key) || !proseHints.some((h) => c.key.includes(h))).length;
  let validationIssues = 0;
  let dawatMismatch = 0;
  let filledTotal = 0;
  for (const d of dummies) {
    validationIssues += validateValues(d.values).length;
    if (!totalDawatCheck(d.values).match) dawatMismatch++;
    filledTotal += INPUT_CELLS.filter((c) => !isEmptyValue(d.values[c.key])).length;
  }
  summary.validation_issues = validationIssues;
  summary.total_dawat_mismatch_thanas = dawatMismatch;
  summary.filled_input_cells_per_thana_avg = Math.round(filledTotal / 17 * 10) / 10;
  const expectedCity = bruteForceCity(dummies.map((d) => d.values));
  const appCity = aggregateValues(dummies.map((d) => d.values));
  const aggCmp = compareValues(expectedCity, appCity, "app-aggregation");
  summary.app_aggregation = { total: aggCmp.total, matched: aggCmp.matched, mismatches: aggCmp.mismatches.slice(0, 20) };
  const firstPair = INPUT_CELLS.find((c) => c.type === "pair");
  const firstDecimal = INPUT_CELLS.find((c) => c.type === "decimal");
  const firstSlashText = textCells.find((c) => autoTextComponents.has(c.key));
  const spotKeys = ["k1_groups_m", "k1_part_f", TOTAL_DAWAT_KEY, firstPair?.key, firstDecimal?.key, firstSlashText?.key].filter(Boolean);
  summary.spot_expected = Object.fromEntries(spotKeys.map((k) => [k, expectedCity[k] ?? null]));
  summary.city_hdr_total_dawat = expectedCity[TOTAL_DAWAT_KEY]?.num ?? null;
  if (phase === "phase0") {
    console.log(JSON.stringify(summary, null, 2));
    return;
  }
  if (passwords.size !== 17) throw new Error(`\u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u0997\u09C7\u099B\u09C7 ${passwords.size}\u099F\u09BF, \u09E7\u09ED\u099F\u09BF \u09B2\u09BE\u0997\u09AC\u09C7\u0964`);
  const tokens = /* @__PURE__ */ new Map();
  const loginErrors = [];
  for (const d of dummies) {
    const rows = await rpc("verify_thana_login", { p_code: d.code, p_password: passwords.get(d.code) });
    const row3 = Array.isArray(rows) ? rows[0] : rows;
    if (!row3?.ok || !row3?.token) loginErrors.push(d.code);
    else tokens.set(d.code, row3.token);
  }
  summary.login_ok = tokens.size;
  summary.login_errors = loginErrors;
  if (loginErrors.length > 0) {
    console.log(JSON.stringify(summary, null, 2));
    return;
  }
  if (phase === "phase2") {
    const inclusion = {};
    const statuses = {};
    for (const d of dummies) {
      const token = tokens.get(d.code);
      const months = await rpc("thana_city_inclusion", { p_token: token, p_year: YEAR, p_from: MONTH, p_to: MONTH });
      inclusion[d.code] = months.map((r) => r.month);
      const reports = await rpc("my_thana_reports", { p_token: token });
      const dec2 = reports.find((r) => r.year === YEAR && r.month === MONTH);
      statuses[d.code] = dec2?.status ?? "none";
    }
    const badToken = await rpc("thana_city_inclusion", { p_token: "invalid-token-for-test", p_year: YEAR, p_from: MONTH, p_to: MONTH });
    summary.inclusion = inclusion;
    summary.december_statuses = statuses;
    summary.bad_token_inclusion_rows = Array.isArray(badToken) ? badToken.length : -1;
    console.log(JSON.stringify(summary, null, 2));
    return;
  }
  const existing = /* @__PURE__ */ new Map();
  for (const d of dummies) {
    const reports = await rpc("my_thana_reports", { p_token: tokens.get(d.code) });
    const dec2 = reports.find((r) => r.year === YEAR && r.month === MONTH);
    if (dec2) existing.set(d.code, dec2);
  }
  summary.existing_december = Object.fromEntries([...existing.entries()].map(([k, v]) => [k, v.status]));
  const blockers = [...existing.entries()].filter(([, v]) => v.status !== "draft");
  if (blockers.length > 0) {
    summary.aborted = `\u09A1\u09BF\u09B8\u09C7\u09AE\u09CD\u09AC\u09B0\u09C7 \u0986\u0997\u09C7 \u09A5\u09C7\u0995\u09C7 ${blockers.length}\u099F\u09BF \u099C\u09AE\u09BE/\u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09BF\u09A4 \u09B0\u09BF\u09AA\u09CB\u09B0\u09CD\u099F \u0986\u099B\u09C7 \u2014 \u0986\u09B8\u09B2 \u09A1\u09C7\u099F\u09BE \u09B9\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7, \u09A5\u09BE\u09AE\u09B2\u09BE\u09AE\u0964`;
    console.log(JSON.stringify(summary, null, 2));
    return;
  }
  let sentCells = 0, matchedCells = 0;
  const fieldErrors = [];
  const readbackMismatches = [];
  const submitted = [];
  for (const d of dummies) {
    const token = tokens.get(d.code);
    try {
      const rows = valuesToRows(d.values);
      const saved = await rpc("save_thana_report", {
        p_token: token,
        p_report_id: existing.get(d.code)?.id ?? null,
        p_year: YEAR,
        p_month: MONTH,
        p_meta: d.meta,
        p_values: rows
      });
      const reportId = (Array.isArray(saved) ? saved[0] : saved)?.report_id;
      if (!reportId) throw new Error("save_thana_report report_id \u09A6\u09C7\u09AF\u09BC\u09A8\u09BF");
      const got = await rpc("get_thana_report", { p_token: token, p_report_id: reportId });
      const gotRow = Array.isArray(got) ? got[0] : got;
      const readValues = valuesFromRows(gotRow?.values ?? []);
      for (const c of INPUT_CELLS) {
        sentCells++;
        if (valuesEqual(d.values[c.key], readValues[c.key])) matchedCells++;
        else if (readbackMismatches.length < 30) readbackMismatches.push({ code: d.code, key: c.key });
      }
      sentCells++;
      if (valuesEqual(d.values[TOTAL_DAWAT_KEY], readValues[TOTAL_DAWAT_KEY])) matchedCells++;
      else readbackMismatches.push({ code: d.code, key: TOTAL_DAWAT_KEY });
      await rpc("thana_submit_report", { p_token: token, p_report_id: reportId });
      submitted.push(d.code);
    } catch (e) {
      fieldErrors.push({ code: d.code, error: e instanceof Error ? e.message : String(e) });
    }
  }
  summary.db_input = {
    submitted_thanas: submitted.length,
    cells_checked: sentCells,
    cells_matched: matchedCells,
    readback_mismatches: readbackMismatches,
    field_errors: fieldErrors
  };
  console.log(JSON.stringify(summary, null, 2));
}
main().catch((e) => {
  console.error("SCRIPT ERROR:", e instanceof Error ? e.message : String(e));
  process.exit(1);
});
