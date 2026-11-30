import type { ImpactData } from "@/lib/impact-types";

/**
 * Reads the master spreadsheet (tabs Program, Mitra, Laporan Bulanan, Indikator)
 * and turns it into the same shape the dashboard gets from the database.
 * Columns are found by their header text, so their order may change.
 */

export type SheetTabs = Record<string, unknown[][]>;

export const SHEET_TABS = {
  programs: "Program",
  partners: "Mitra",
  reports: "Laporan Bulanan",
  indicators: "Indikator",
} as const;

const PROGRAM_COLUMNS = {
  code: "Kode Program",
  name: "Nama Program",
  pillar: "Pilar",
  partner: "Mitra",
  province: "Provinsi",
  city: "Kota/Kabupaten",
  target: "Target Penerima Manfaat",
  status: "Status",
  progress: "Kemajuan Pelaksanaan (%)",
  start: "Tanggal Mulai",
  end: "Tanggal Selesai",
  description: "Deskripsi",
  objectives: "Tujuan",
} as const;

const PARTNER_COLUMNS = {
  name: "Nama Mitra",
  type: "Jenis Lembaga",
  province: "Provinsi",
  city: "Kota/Kabupaten",
} as const;

const REPORT_COLUMNS = {
  code: "Kode Program",
  year: "Tahun",
  month: "Bulan (1-12)",
  status: "Status",
  cumulative: "Penerima Manfaat Kumulatif",
  services: "Layanan Bulan Ini",
  verifiedAt: "Tanggal Verifikasi",
  note: "Catatan",
} as const;

const INDICATOR_COLUMNS = {
  code: "Kode Program",
  name: "Nama Indikator",
  unit: "Satuan",
  target: "Target",
} as const;

const PILLARS = [
  { pillar_id: "education", label: "Education", names: ["pendidikan", "education"] },
  { pillar_id: "healthcare", label: "Healthcare", names: ["kesehatan", "healthcare"] },
  {
    pillar_id: "economic_empowerment",
    label: "Economic Empowerment",
    names: ["pemberdayaan ekonomi", "ekonomi", "economic empowerment"],
  },
  { pillar_id: "dawah", label: "Da'wah", names: ["dakwah", "da'wah", "dawah"] },
  {
    pillar_id: "humanitarian",
    label: "Humanitarian & Disaster Response",
    names: [
      "kemanusiaan & tanggap bencana",
      "kemanusiaan dan tanggap bencana",
      "kemanusiaan",
      "humanitarian & disaster response",
    ],
  },
];

const PROGRAM_STATUS: Record<string, string> = {
  aktif: "active",
  berjalan: "active",
  "dalam peninjauan": "under_review",
  ditinjau: "under_review",
  ditunda: "on_hold",
  selesai: "completed",
  ditutup: "closed",
  draf: "draft",
  draft: "draft",
};

const REPORT_STATUS: Record<string, string> = {
  draf: "draft",
  draft: "draft",
  dikirim: "submitted",
  ditinjau: "under_review",
  "dalam peninjauan": "under_review",
  "perlu revisi": "revision_required",
  terverifikasi: "verified",
  ditolak: "rejected",
};

const MAX_ISSUES = 50;
const STAMP = "1970-01-01T00:00:00.000Z";

const key = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ");

function text(value: unknown) {
  return value == null ? "" : String(value).trim();
}

/** Accepts numbers and text such as "1.200" or "1,5" typed in Indonesian format. */
export function toNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  let raw = text(value).replace(/\s/g, "");
  if (!raw) return null;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(raw)) raw = raw.replace(/\./g, "");
  raw = raw.replace(",", ".");
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Turns a spreadsheet serial day number or a typed date into YYYY-MM-DD. */
export function toIsoDate(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    const date = new Date(Date.UTC(1899, 11, 30) + Math.round(value) * 86_400_000);
    return date.toISOString().slice(0, 10);
  }
  const raw = text(value);
  let match = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (match) return iso(Number(match[1]), Number(match[2]), Number(match[3]));
  match = raw.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (match) return iso(Number(match[3]), Number(match[2]), Number(match[1]));
  return null;
}

function iso(year: number, month: number, day: number) {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1) return null;
  return date.toISOString().slice(0, 10);
}

type Columns = Record<string, string>;

/** Rows of one tab as objects keyed like `columns`, with the sheet row number. */
function readTab<T extends Columns>(
  tabs: SheetTabs,
  tab: string,
  columns: T,
  required: Array<keyof T>,
  issues: string[],
): Array<{ line: number; cells: Record<keyof T, unknown> }> {
  const grid = tabs[tab];
  if (!grid || grid.length === 0) {
    issues.push(`Tab "${tab}" tidak ditemukan atau kosong.`);
    return [];
  }
  const header = (grid[0] ?? []).map(key);
  const position = {} as Record<keyof T, number>;
  for (const [name, label] of Object.entries(columns) as Array<[keyof T, string]>) {
    position[name] = header.indexOf(key(label));
  }
  const missing = required.filter((name) => position[name] < 0);
  if (missing.length) {
    issues.push(
      `Tab "${tab}" tidak punya kolom ${missing.map((name) => `"${columns[name]}"`).join(", ")}. Tab ini dilewati.`,
    );
    return [];
  }
  return grid.slice(1).flatMap((row, index) => {
    if (!row.some((cell) => text(cell) !== "")) return [];
    const cells = {} as Record<keyof T, unknown>;
    for (const name of Object.keys(columns) as Array<keyof T>) {
      cells[name] = position[name] >= 0 ? row[position[name]] : undefined;
    }
    return [{ line: index + 2, cells }];
  });
}

export function parseSheetTabs(tabs: SheetTabs): ImpactData {
  const issues: string[] = [];
  const note = (message: string) => issues.push(message);

  // Partners
  const organizations: ImpactData["organizations"] = [];
  const partnerByKey = new Map<string, ImpactData["organizations"][number]>();
  for (const { line, cells } of readTab(
    tabs,
    SHEET_TABS.partners,
    PARTNER_COLUMNS,
    ["name"],
    issues,
  )) {
    const name = text(cells.name);
    if (!name) {
      note(`Mitra baris ${line}: Nama Mitra kosong, baris dilewati.`);
      continue;
    }
    if (partnerByKey.has(key(name))) {
      note(`Mitra baris ${line}: "${name}" sudah ada di baris lain, baris ini dilewati.`);
      continue;
    }
    const organization = {
      organization_id: name,
      name,
      organization_type: text(cells.type),
      legal_status: "",
      province: text(cells.province),
      city: text(cells.city),
      active: true,
      is_demo: false,
      created_at: STAMP,
      updated_at: STAMP,
    };
    partnerByKey.set(key(name), organization);
    organizations.push(organization);
  }

  // Programs
  const programs: ImpactData["programs"] = [];
  const programByCode = new Map<string, ImpactData["programs"][number]>();
  const programRows = readTab(
    tabs,
    SHEET_TABS.programs,
    PROGRAM_COLUMNS,
    ["code", "name", "pillar", "partner", "province", "target", "status"],
    issues,
  );
  for (const { line, cells } of programRows) {
    const where = `Program baris ${line}`;
    const code = text(cells.code);
    const name = text(cells.name);
    if (!code || !name) {
      note(`${where}: Kode Program dan Nama Program wajib diisi, baris dilewati.`);
      continue;
    }
    if (programByCode.has(key(code))) {
      note(`${where}: kode "${code}" sudah dipakai di baris lain, baris ini dilewati.`);
      continue;
    }
    const pillar = PILLARS.find((item) => item.names.includes(key(cells.pillar)));
    if (!pillar) {
      note(`${where}: pilar "${text(cells.pillar)}" tidak dikenal, baris dilewati.`);
      continue;
    }
    const status = PROGRAM_STATUS[key(cells.status)];
    if (!status) {
      note(`${where}: status "${text(cells.status)}" tidak dikenal, baris dilewati.`);
      continue;
    }
    const target = toNumber(cells.target);
    if (target == null || target < 0) {
      note(`${where}: Target Penerima Manfaat harus angka, baris dilewati.`);
      continue;
    }
    const partnerName = text(cells.partner);
    let partner = partnerByKey.get(key(partnerName));
    if (!partner && partnerName) {
      note(
        `${where}: mitra "${partnerName}" belum ada di tab Mitra, sementara ditambahkan otomatis.`,
      );
      partner = {
        organization_id: partnerName,
        name: partnerName,
        organization_type: "",
        legal_status: "",
        province: text(cells.province),
        city: text(cells.city),
        active: true,
        is_demo: false,
        created_at: STAMP,
        updated_at: STAMP,
      };
      partnerByKey.set(key(partnerName), partner);
      organizations.push(partner);
    }
    if (!partner) {
      note(`${where}: kolom Mitra kosong, baris dilewati.`);
      continue;
    }
    let progress = toNumber(cells.progress) ?? 0;
    if (progress > 0 && progress < 1 && !Number.isInteger(progress)) progress *= 100;
    progress = Math.min(100, Math.max(0, progress));
    const program = {
      program_id: code,
      program_code: code,
      name,
      pillar_id: pillar.pillar_id,
      partner_organization_id: partner.organization_id,
      province: text(cells.province),
      city: text(cells.city),
      target_beneficiaries: Math.round(target),
      status,
      progress_percentage: progress,
      start_date: toIsoDate(cells.start) ?? "",
      end_date: toIsoDate(cells.end) ?? "",
      description: text(cells.description),
      objectives: text(cells.objectives),
      is_demo: false,
      deleted_at: null,
      created_by: null,
      created_at: STAMP,
      updated_at: STAMP,
    };
    programByCode.set(key(code), program);
    programs.push(program);
  }

  // Monthly reports
  const reportByPeriod = new Map<string, ImpactData["reports"][number]>();
  const reportRows = readTab(
    tabs,
    SHEET_TABS.reports,
    REPORT_COLUMNS,
    ["code", "year", "month", "status", "cumulative", "services"],
    issues,
  );
  for (const { line, cells } of reportRows) {
    const where = `Laporan Bulanan baris ${line}`;
    const program = programByCode.get(key(cells.code));
    if (!program) {
      note(
        `${where}: kode program "${text(cells.code)}" tidak ada di tab Program, baris dilewati.`,
      );
      continue;
    }
    const year = toNumber(cells.year);
    const month = toNumber(cells.month);
    if (year == null || !Number.isInteger(year) || year < 2000 || year > 2100) {
      note(`${where}: Tahun tidak valid, baris dilewati.`);
      continue;
    }
    if (month == null || !Number.isInteger(month) || month < 1 || month > 12) {
      note(`${where}: Bulan harus 1 sampai 12, baris dilewati.`);
      continue;
    }
    const status = REPORT_STATUS[key(cells.status)];
    if (!status) {
      note(`${where}: status "${text(cells.status)}" tidak dikenal, baris dilewati.`);
      continue;
    }
    const cumulative = toNumber(cells.cumulative);
    const services = toNumber(cells.services);
    if (status === "verified" && (cumulative == null || services == null)) {
      note(
        `${where}: laporan terverifikasi harus punya angka penerima manfaat dan layanan, baris dilewati.`,
      );
      continue;
    }
    let verifiedAt: string | null = null;
    if (status === "verified") {
      const date = toIsoDate(cells.verifiedAt);
      if (!date && text(cells.verifiedAt)) {
        note(`${where}: Tanggal Verifikasi tidak terbaca, dianggap akhir bulan laporan.`);
      }
      verifiedAt = `${date ?? iso(year, month + 1, 0)}T00:00:00.000Z`;
    }
    const period = `${program.program_id}|${year}|${month}`;
    if (reportByPeriod.has(period)) {
      note(
        `${where}: laporan ${program.program_code} bulan ${month}/${year} tercatat dua kali, baris paling bawah yang dipakai.`,
      );
    }
    reportByPeriod.set(period, {
      report_id: `${program.program_id}-${year}-${month}`,
      program_id: program.program_id,
      report_year: year,
      report_month: month,
      status,
      cumulative_beneficiaries: cumulative == null ? null : Math.round(cumulative),
      services_delivered: services == null ? null : Math.round(services),
      reported_beneficiaries: null,
      progress_percentage: 0,
      activity_summary: text(cells.note),
      activities_completed: "",
      challenges: "",
      follow_up_actions: "",
      revision_reason: null,
      submitted_at: null,
      verified_at: verifiedAt,
      verified_by: null,
      is_demo: false,
      created_by: null,
      created_at: STAMP,
      updated_at: STAMP,
    });
  }

  // New beneficiaries per month follow from the cumulative figures.
  const reports = [...reportByPeriod.values()].sort(
    (a, b) =>
      a.program_id.localeCompare(b.program_id) ||
      a.report_year - b.report_year ||
      a.report_month - b.report_month,
  );
  let previousProgram = "";
  let previousValue = 0;
  for (const report of reports) {
    if (previousProgram !== report.program_id) {
      previousProgram = report.program_id;
      previousValue = 0;
    }
    const target = programByCode.get(key(report.program_id))?.target_beneficiaries ?? 0;
    if (report.cumulative_beneficiaries != null) {
      report.reported_beneficiaries = Math.max(0, report.cumulative_beneficiaries - previousValue);
      report.progress_percentage =
        target > 0 ? Math.round((report.cumulative_beneficiaries / target) * 1000) / 10 : 0;
      previousValue = report.cumulative_beneficiaries;
    }
  }

  // Indicators (optional tab)
  const indicators: ImpactData["indicators"] = [];
  if (tabs[SHEET_TABS.indicators]?.length) {
    const rows = readTab(tabs, SHEET_TABS.indicators, INDICATOR_COLUMNS, ["code", "name"], issues);
    for (const { line, cells } of rows) {
      const program = programByCode.get(key(cells.code));
      if (!program) {
        note(
          `Indikator baris ${line}: kode program "${text(cells.code)}" tidak ada di tab Program, baris dilewati.`,
        );
        continue;
      }
      indicators.push({
        indicator_id: `${program.program_id}-${line}`,
        program_id: program.program_id,
        name: text(cells.name),
        unit: text(cells.unit),
        target: toNumber(cells.target) ?? 0,
        baseline: null,
        measurement_type: "",
        is_demo: false,
        created_at: STAMP,
        updated_at: STAMP,
      });
    }
  }

  const pillars = PILLARS.map((pillar, index) => ({
    pillar_id: pillar.pillar_id,
    label: pillar.label,
    display_order: index + 1,
    color_token: "",
    created_at: STAMP,
  }));

  const shown = issues.slice(0, MAX_ISSUES);
  if (issues.length > MAX_ISSUES) shown.push(`Dan ${issues.length - MAX_ISSUES} catatan lainnya.`);

  return {
    organizations,
    programs,
    pillars,
    indicators,
    reports,
    documents: [],
    mediaArticles: [],
    mediaSyncLogs: [],
    source: "sheet",
    issues: shown,
  };
}
