import type { ImpactData } from "@/lib/impact-types";

/**
 * Reads the master spreadsheet and turns it into the shape the dashboard uses.
 * The sheet is kept deliberately simple for the admin:
 *   Program: one row per program, identified by its name.
 *   Laporan Bulanan: one row per program per month, with new beneficiaries and services.
 * Everything typed in the sheet counts as checked, so there is no review status.
 * Columns are found by their header text, so their order may change.
 */

export type SheetTabs = Record<string, unknown[][]>;

export const SHEET_TABS = {
  programs: "Program",
  reports: "Laporan Bulanan",
} as const;

const PROGRAM_COLUMNS = {
  name: "Nama Program",
  pillar: "Pilar",
  partner: "Mitra Pelaksana",
  province: "Provinsi",
  city: "Kota/Kabupaten",
  target: "Target Penerima Manfaat",
  status: "Status",
  description: "Keterangan Singkat",
} as const;

const REPORT_COLUMNS = {
  year: "Tahun",
  month: "Bulan",
  program: "Nama Program",
  reached: "Penerima Manfaat Baru",
  services: "Jumlah Layanan",
  note: "Catatan",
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
  berjalan: "active",
  aktif: "active",
  selesai: "completed",
  ditunda: "on_hold",
};

const MONTHS = [
  "januari",
  "februari",
  "maret",
  "april",
  "mei",
  "juni",
  "juli",
  "agustus",
  "september",
  "oktober",
  "november",
  "desember",
];
const MONTH_ALIASES: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  jun: 6,
  jul: 7,
  agu: 8,
  agt: 8,
  aug: 8,
  sep: 9,
  okt: 10,
  oct: 10,
  nov: 11,
  des: 12,
  dec: 12,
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

/** Month as 1 to 12, from a number or a month name such as "Januari" or "Jan". */
export function toMonth(value: unknown): number | null {
  const number = toNumber(value);
  if (number != null) {
    return Number.isInteger(number) && number >= 1 && number <= 12 ? number : null;
  }
  const name = key(value);
  const index = MONTHS.indexOf(name);
  if (index >= 0) return index + 1;
  return MONTH_ALIASES[name] ?? null;
}

function lastDayOfMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).toISOString();
}

/** Rows of one tab as objects keyed like `columns`, with the sheet row number. */
function readTab<T extends Record<string, string>>(
  tabs: SheetTabs,
  tab: string,
  columns: T,
  required: Array<keyof T>,
  issues: string[],
): Array<{ line: number; cells: Record<keyof T, unknown> }> {
  const grid = tabs[tab];
  if (!grid || grid.length === 0) {
    issues.push(`Lembar "${tab}" tidak ditemukan atau kosong.`);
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
      `Lembar "${tab}" tidak punya kolom ${missing.map((name) => `"${columns[name]}"`).join(", ")}. Lembar ini dilewati.`,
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

type MonthEntry = {
  program: string;
  year: number;
  month: number;
  reached: number;
  services: number;
  notes: string[];
};

export function parseSheetTabs(tabs: SheetTabs): ImpactData {
  const issues: string[] = [];
  const note = (message: string) => issues.push(message);

  // Programs and, from them, the partners.
  const organizations: ImpactData["organizations"] = [];
  const partnerByKey = new Map<string, string>();
  const programs: ImpactData["programs"] = [];
  const programByName = new Map<string, ImpactData["programs"][number]>();
  const programRows = readTab(
    tabs,
    SHEET_TABS.programs,
    PROGRAM_COLUMNS,
    ["name", "pillar", "province", "target", "status"],
    issues,
  );
  for (const { line, cells } of programRows) {
    const where = `Program baris ${line}`;
    const name = text(cells.name);
    if (!name) {
      note(`${where}: Nama Program kosong, baris dilewati.`);
      continue;
    }
    if (programByName.has(key(name))) {
      note(`${where}: "${name}" sudah ada di baris lain, baris ini dilewati.`);
      continue;
    }
    const pillar = PILLARS.find((item) => item.names.includes(key(cells.pillar)));
    if (!pillar) {
      note(`${where}: Pilar belum dipilih, baris dilewati.`);
      continue;
    }
    const status = PROGRAM_STATUS[key(cells.status)];
    if (!status) {
      note(`${where}: Status belum dipilih, baris dilewati.`);
      continue;
    }
    const target = toNumber(cells.target);
    if (target == null || target < 0) {
      note(`${where}: Target Penerima Manfaat harus berupa angka, baris dilewati.`);
      continue;
    }
    const partnerName = text(cells.partner) || "Tanpa mitra";
    let partnerId = partnerByKey.get(key(partnerName));
    if (!partnerId) {
      partnerId = partnerName;
      partnerByKey.set(key(partnerName), partnerId);
      organizations.push({
        organization_id: partnerId,
        name: partnerName,
        organization_type: "",
        legal_status: "",
        province: text(cells.province),
        city: text(cells.city),
        active: true,
        is_demo: false,
        created_at: STAMP,
        updated_at: STAMP,
      });
    }
    const program = {
      program_id: name,
      program_code: "",
      name,
      pillar_id: pillar.pillar_id,
      partner_organization_id: partnerId,
      province: text(cells.province),
      city: text(cells.city),
      target_beneficiaries: Math.round(target),
      status,
      progress_percentage: 0,
      start_date: "",
      end_date: "",
      description: text(cells.description),
      objectives: "",
      is_demo: false,
      deleted_at: null,
      created_by: null,
      created_at: STAMP,
      updated_at: STAMP,
    };
    programByName.set(key(name), program);
    programs.push(program);
  }

  // Monthly reports: new beneficiaries and services per program per month.
  const byPeriod = new Map<string, MonthEntry>();
  const reportRows = readTab(
    tabs,
    SHEET_TABS.reports,
    REPORT_COLUMNS,
    ["year", "month", "program", "reached", "services"],
    issues,
  );
  for (const { line, cells } of reportRows) {
    const where = `Laporan Bulanan baris ${line}`;
    const program = programByName.get(key(cells.program));
    if (!program) {
      note(
        text(cells.program)
          ? `${where}: program "${text(cells.program)}" tidak ada di lembar Program, baris dilewati.`
          : `${where}: Nama Program belum dipilih, baris dilewati.`,
      );
      continue;
    }
    const year = toNumber(cells.year);
    if (year == null || !Number.isInteger(year) || year < 2000 || year > 2100) {
      note(`${where}: Tahun belum dipilih, baris dilewati.`);
      continue;
    }
    const month = toMonth(cells.month);
    if (month == null) {
      note(`${where}: Bulan belum dipilih, baris dilewati.`);
      continue;
    }
    const reached = toNumber(cells.reached);
    const services = toNumber(cells.services);
    if (reached == null && services == null) {
      note(`${where}: angka penerima manfaat dan layanan masih kosong, baris dilewati.`);
      continue;
    }
    if ((reached ?? 0) < 0 || (services ?? 0) < 0) {
      note(`${where}: angka tidak boleh minus, baris dilewati.`);
      continue;
    }
    const period = `${program.program_id}|${year}|${month}`;
    const existing = byPeriod.get(period);
    if (existing) {
      note(
        `${where}: ${program.name} bulan ${MONTHS[month - 1]} ${year} diisi lebih dari satu baris, angkanya dijumlahkan. Hapus salah satu kalau ternyata dobel.`,
      );
      existing.reached += Math.round(reached ?? 0);
      existing.services += Math.round(services ?? 0);
      if (text(cells.note)) existing.notes.push(text(cells.note));
      continue;
    }
    byPeriod.set(period, {
      program: program.program_id,
      year,
      month,
      reached: Math.round(reached ?? 0),
      services: Math.round(services ?? 0),
      notes: text(cells.note) ? [text(cells.note)] : [],
    });
  }

  // Running totals give the beneficiaries reached so far, month by month.
  const entries = [...byPeriod.values()].sort(
    (a, b) => a.program.localeCompare(b.program) || a.year - b.year || a.month - b.month,
  );
  const reachedSoFar = new Map<string, number>();
  const reports: ImpactData["reports"] = entries.map((entry) => {
    const cumulative = (reachedSoFar.get(entry.program) ?? 0) + entry.reached;
    reachedSoFar.set(entry.program, cumulative);
    const target = programByName.get(key(entry.program))?.target_beneficiaries ?? 0;
    return {
      report_id: `${entry.program}|${entry.year}|${entry.month}`,
      program_id: entry.program,
      report_year: entry.year,
      report_month: entry.month,
      status: "verified",
      cumulative_beneficiaries: cumulative,
      reported_beneficiaries: entry.reached,
      services_delivered: entry.services,
      progress_percentage: target > 0 ? Math.round((cumulative / target) * 1000) / 10 : 0,
      activity_summary: entry.notes.join(" "),
      activities_completed: "",
      challenges: "",
      follow_up_actions: "",
      revision_reason: null,
      submitted_at: null,
      verified_at: lastDayOfMonth(entry.year, entry.month),
      verified_by: null,
      is_demo: false,
      created_by: null,
      created_at: STAMP,
      updated_at: STAMP,
    };
  });

  // Without a separate progress figure, progress is how far the target is reached.
  for (const program of programs) {
    const reached = reachedSoFar.get(program.program_id) ?? 0;
    program.progress_percentage =
      program.status === "completed"
        ? 100
        : program.target_beneficiaries > 0
          ? Math.min(100, Math.round((reached / program.target_beneficiaries) * 100))
          : 0;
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
    indicators: [],
    reports,
    documents: [],
    mediaArticles: [],
    mediaSyncLogs: [],
    source: "sheet",
    issues: shown,
  };
}

/** Links photos from the Drive documentation folder to programs by folder name. */
export function attachDocumentation(
  data: ImpactData,
  listing: {
    root: { id: string } | null;
    folders: Array<{ id: string; name: string }>;
    photos: Array<{
      id: string;
      name: string;
      mimeType: string;
      createdTime: string;
      parents?: string[];
      imageMediaMetadata?: { time?: string };
    }>;
  },
): ImpactData {
  const issues: string[] = [];
  const programs = new Map(data.programs.map((program) => [key(program.name), program]));
  const programByFolder = new Map<string, ImpactData["programs"][number]>();
  for (const folder of listing.folders) {
    const program = programs.get(key(folder.name));
    if (program) programByFolder.set(folder.id, program);
    else {
      issues.push(
        `Folder dokumentasi "${folder.name}" tidak sama dengan nama program mana pun, fotonya belum ditampilkan.`,
      );
    }
  }
  const documents: ImpactData["documents"] = listing.photos.flatMap((photo) => {
    const program = (photo.parents ?? []).map((id) => programByFolder.get(id)).find(Boolean);
    if (!program) return [];
    return [
      {
        document_id: photo.id,
        program_id: program.program_id,
        organization_id: program.partner_organization_id,
        report_id: null,
        storage_path: photo.id,
        file_name: photo.name,
        mime_type: photo.mimeType,
        document_type: "photo",
        approved_for_publication: true,
        is_demo: false,
        uploaded_by: null,
        created_at: photo.createdTime,
      },
    ];
  });
  return { ...data, documents, issues: [...data.issues, ...issues] };
}
