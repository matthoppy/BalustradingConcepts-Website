import type { Dims } from "./covers";

// Outdoor unit body sizes from the makers' own NZ catalogues and data sheets,
// read December 2026. Width × depth × height in mm, without pipes or feet.
// Only units whose size was read from a maker's document are listed; anything
// else falls through to "send us a photo of the label".
//
// Sources: Mitsubishi Electric NZ Heat Pump Range catalogue pp 28–33; Daikin NZ
// product pages (RXV-U, RXM-Y); Panasonic NZ Z-XKR brochure and product pages;
// Fujitsu General NZ catalogue and AU support pages; Toshiba Shorai Edge NZ
// brochure; Gree NZ Lomo and Hyper pages; Haier Flexis Plus data sheet; MHI NZ
// Avanti page (its width leaves out the 62 to 71 mm valve cover); Samsung NZ
// product pages; Rinnai Pro Series brochure 2025.

export interface UnitModel {
  brand: string;
  range: string;
  /** Outdoor unit model numbers without spaces or dashes at the end. */
  codes: string[];
  body: Dims;
}

const m = (brand: string, range: string, body: [number, number, number], codes: string): UnitModel => ({
  brand,
  range,
  codes: codes.split(" "),
  body: { w: body[0], d: body[1], h: body[2] },
});

export const models: UnitModel[] = [
  m("Mitsubishi Electric", "AP", [800, 285, 550], "MUZ-AP20VG MUZ-AP25VG MUZ-AP35VG MUZ-AP42VG"),
  m("Mitsubishi Electric", "AP", [800, 285, 714], "MUZ-AP50VG MUZ-AP60VG"),
  m("Mitsubishi Electric", "AP", [840, 330, 880], "MUZ-AP71VG2 MUZ-AP80VG2 MUZ-AS90VG2"),
  m("Mitsubishi Electric", "EF Designer", [800, 285, 550], "MUZ-EF25VGD MUZ-EF35VGD MUZ-EF42VGD"),
  m("Mitsubishi Electric", "EF Designer", [800, 285, 714], "MUZ-EF50VGD"),
  m("Mitsubishi Electric", "GS", [800, 285, 550], "MUZ-GS25VFD2 MUZ-GS35VFD2"),
  m("Mitsubishi Electric", "GS", [800, 285, 714], "MUZ-GS50VFD2"),
  m("Mitsubishi Electric", "GS", [840, 330, 880], "MUZ-GS71VFD2 MUZ-GS80VFD2"),
  m("Mitsubishi Electric", "LN", [800, 285, 550], "MUZ-LN25VGD MUZ-LN35VGD MUZ-LN25VGHZ2 MUZ-LN35VGHZ2"),
  m("Mitsubishi Electric", "LN", [800, 285, 714], "MUZ-LN50VGD"),
  m("Mitsubishi Electric", "LN", [840, 330, 880], "MUZ-LN60VGD MUZ-LN50VGHZ MUZ-LN60VGHZ"),
  m("Mitsubishi Electric", "KW floor console", [800, 285, 550], "MUFZ-KW25VG2 MUFZ-KW35VG2 MUFZ-KW42VG2"),
  m("Mitsubishi Electric", "KW floor console", [840, 330, 880], "MUFZ-KW50VG2 MUFZ-KW60VG2"),
  m("Mitsubishi Electric", "SUZ-M", [800, 285, 550], "SUZ-M25VAD2 SUZ-M35VAD2"),
  m("Mitsubishi Electric", "SUZ-M", [800, 285, 714], "SUZ-M50VAD2"),

  m("Daikin", "RXV", [675, 284, 550], "RXV20UVMA RXV25UVMA RXV35UVMA"),
  m("Daikin", "RXV", [930, 350, 695], "RXV46UVMA RXV50UVMA RXV60UVMA RXV71UVMA"),
  m("Daikin", "RXV", [940, 320, 990], "RXV85LVMA RXV95LVMA"),
  m("Daikin", "RXM", [845, 300, 595], "RXM25YFVMA RXM35YFVMA RXM45YFVMA"),
  m("Daikin", "RXM", [930, 350, 695], "RXM50YFVMA RXM60YFVMA RXM71YFVMA"),

  m("Panasonic", "Z", [780, 289, 542], "CU-Z25XKR CU-Z35XKR CU-Z35TKR CU-Z9RKR"),
  m("Panasonic", "RZ", [780, 289, 542], "CU-RZ25XKR CU-RZ25WKR"),
  m("Panasonic", "Z", [824, 299, 619], "CU-Z42XKR CU-Z50XKR CU-Z60XKR"),
  m("Panasonic", "Z", [875, 320, 695], "CU-Z71XKR CU-Z42TKR CU-Z15RKR CU-Z24RKR"),
  m("Panasonic", "Z", [875, 320, 795], "CU-Z80XKR"),

  m("Fujitsu", "KM", [790, 290, 540], "AOTG09KMCA AOTG12KMCA"),
  m("Fujitsu", "KM", [790, 290, 620], "AOTG18KMCA AOTG22KMCA AOTG24KMCA AOTG18KMCB AOTG22KMCB AOTG24KMCB"),
  m("Fujitsu", "LV", [790, 290, 620], "AOTG09LVCC AOTG12LVCC AOTG18LVCC AOTG22LVCC"),
  m("Fujitsu", "LU", [790, 290, 540], "AOTG14LUCB"),
  m("Fujitsu", "LF", [790, 290, 620], "AOTG24LFCC"),
  m("Fujitsu", "LF", [900, 330, 830], "AOTG30LFTC"),
  m("Fujitsu", "LF", [900, 330, 1290], "AOTG34LFTC"),

  m("Toshiba", "Shorai Edge", [660, 240, 530], "RAS-07E2AVSG-A"),
  m("Toshiba", "Shorai Edge", [780, 290, 550], "RAS-10E2AVSG-A RAS-13E2AVSG-A RAS-16E2AVSG-A RAS-18E2AVSG-A"),
  m("Toshiba", "Shorai Edge", [800, 300, 630], "RAS-22E2AVSG-A RAS-24E2AVSG-A"),

  m("Gree", "Lomo", [782, 320, 540], "GWH07QC GWH09QC"),
  m("Gree", "Lomo", [848, 320, 596], "GWH12QC"),
  m("Gree", "Lomo", [965, 396, 700], "GWH18QD"),
  m("Gree", "Lomo", [955, 396, 700], "GWH21QE GWH24QE"),
  m("Gree", "Lomo", [980, 427, 790], "GWH28QE"),
  m("Gree", "Hyper", [899, 378, 596], "GWH09ABA GWH12ABA"),
  m("Gree", "Hyper", [955, 396, 700], "GWH15QD GWH18QE GWH21QE"),
  m("Gree", "Hyper", [980, 427, 790], "GWH24QE GWH28QE GWH32QF"),

  m("Haier", "Flexis Plus", [800, 280, 553], "1U25S2SM1FA 1U35S2SM1FA"),
  m("Haier", "Flexis Plus", [820, 305, 643], "1U50S2SJ2FA"),
  m("Haier", "Flexis Plus", [890, 340, 705], "1U71S2ST1FA"),

  m("Mitsubishi Heavy Industries", "Avanti", [780, 290, 540], "SRC20ZSA-W SRC25ZSA-W SRC35ZSA-W"),
  m("Mitsubishi Heavy Industries", "Avanti", [800, 290, 640], "SRC50ZSA-W"),

  m("Samsung", "WindFree", [880, 310, 638], "AR18DXEANWKXSA AR24DXEANWKNSA AR24BXECNWKNSA"),
  m("Samsung", "WindFree", [940, 330, 998], "AR30BXECNWKXSA"),

  m("Rinnai", "Pro Series", [805, 330, 554], "HONRP26B HONRP35B"),
  m("Rinnai", "Pro Series", [890, 342, 673], "HONRP50B HONRP60B HONRP70B HONRP80B"),
];

export const brands = [...new Set(models.map((x) => x.brand))];
