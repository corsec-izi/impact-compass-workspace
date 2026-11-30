import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export type Locale = "id" | "en";
export type TranslationVariables = Record<string, string | number>;

const englishMessages = {
  "language.label": "Choose language",
  "language.indonesian": "Bahasa Indonesia",
  "language.english": "English",
  "nav.management": "Management",
  "nav.insights": "Insights",
  "nav.workspace": "Workspace",
  "nav.overview": "Overview",
  "nav.programs": "Programs",
  "nav.monitoring": "Monitoring",
  "nav.partners": "Partners",
  "nav.analytics": "Impact",
  "nav.geography": "Regions",
  "nav.media": "News & Media",
  "nav.documentation": "Documentation",
  "nav.partner": "Partner Portal",
  "nav.dataCenter": "Data Center",
  "page.overview": "Management Overview",
  "page.programs": "Programs",
  "page.monitoring": "Monthly Monitoring",
  "page.partners": "Delivery Partners",
  "page.analytics": "Impact Analytics",
  "page.geography": "Regional Reach",
  "page.media": "News & Media",
  "page.documentation": "Documentation",
  "page.partner": "Partner Workspace",
  "page.dataCenter": "Data Center",
  "page.signIn": "Sign in",
  "page.programDetail": "Program Detail",
  "shell.tagline": "Every program. Every beneficiary. Every impact.",
  "shell.dashboardName": "ULZ Impact Dashboard",
  "shell.workspaceTitle": "Impact workspace",
  "shell.workspaceDescription": "Program delivery, verified reports, and reach.",
  "shell.loading": "Loading records",
  "shell.demo": "Demo data",
  "shell.live": "Live data",
  "shell.notifications": "Notifications",
  "shell.signIn": "Sign in",
  "shell.signOut": "Sign out",
  "shell.signedIn": "Signed in",
  "shell.noRole": "No role assigned",
  "shell.searchLabel": "Search programs, partners, and reports",
  "shell.searchMobile": "Search impact records",
  "shell.searchDesktop": "Search programs or partners",
  "shell.mainNavigation": "Main navigation",
  "shell.backOverview": "Management Overview",
  "filter.reportingYear": "Reporting year",
  "filter.year": "Year",
  "filter.reportingMonth": "Reporting month",
  "filter.month": "Month",
  "filter.allMonths": "All months",
  "filter.pillar": "Program pillar",
  "filter.allPillars": "All pillars",
  "filter.partner": "Partner organization",
  "filter.allPartners": "All partners",
  "filter.province": "Province",
  "filter.allProvinces": "All provinces",
  "filter.programStatus": "Program status",
  "filter.anyStatus": "Any status",
  "month.all": "All months",
  "month.january": "January",
  "month.february": "February",
  "month.march": "March",
  "month.april": "April",
  "month.may": "May",
  "month.june": "June",
  "month.july": "July",
  "month.august": "August",
  "month.september": "September",
  "month.october": "October",
  "month.november": "November",
  "month.december": "December",
  "status.draft": "Draft",
  "status.submitted": "Submitted",
  "status.underReview": "Under review",
  "status.approved": "Approved",
  "status.active": "Active",
  "status.onHold": "On hold",
  "status.completed": "Completed",
  "status.closed": "Closed",
  "status.verified": "Verified",
  "status.rejected": "Rejected",
  "status.revisionRequired": "Revision required",
  "role.superAdmin": "Super Admin",
  "role.manager": "ULZ Manager",
  "role.programOfficer": "Program Officer",
  "role.monitoringOfficer": "Monitoring Officer",
  "role.executive": "Executive",
  "role.partnerAdmin": "Partner Admin",
  "role.partnerStaff": "Partner Staff",
  "overview.demoBanner": "DEMO DATA · These example records are not operational ULZ results.",
  "overview.signInAssigned": "Sign in for assigned access",
  "overview.brand": "Permata Bank Syariah",
  "overview.headline": "Every program. Every beneficiary. Every impact.",
  "overview.description": "A clear view of implementation progress, reported reach, and verified services across partner programs.",
  "overview.viewPortfolio": "View program portfolio",
  "overview.reviewReports": "Review reports",
  "overview.reportedReach": "Reported reach",
  "overview.latestVerifiedNote": "Latest verified program totals; overlap may occur",
  "overview.servicesDelivered": "Services delivered",
  "overview.verifiedInYear": "Verified in {{year}}",
  "overview.verifiedInMonth": "Verified in {{month}} {{year}}",
  "overview.activePrograms": "Active programs",
  "overview.currentlyImplementing": "Currently implementing",
  "overview.completedPrograms": "Completed programs",
  "overview.markedComplete": "Marked complete in the portfolio",
  "overview.activePartners": "Active partners",
  "overview.organizationsWithActivePrograms": "Organizations with active programs",
  "overview.provincesReached": "Provinces reached",
  "overview.approvedActiveCompleted": "With approved, active, or completed programs",
  "overview.monthlyActivity": "Monthly impact activity",
  "overview.monthlyActivityDescription": "Verified service interactions and reported monthly beneficiary additions, {{year}}",
  "overview.verifiedReports": "Verified reports",
  "overview.reportedMonthlyAdditions": "Reported monthly reach",
  "overview.verifiedServiceInteractions": "Verified service interactions",
  "overview.reportedBeneficiaryAdditions": "Reported beneficiary additions (program-level)",
  "overview.verifiedServicesLegend": "Verified service interactions",
  "overview.reportingAttention": "Reporting attention",
  "overview.items": "{{count}} items",
  "overview.followUpItems": "Items that need a monitoring follow-up",
  "overview.reportsAwaitingReview": "Reports awaiting review",
  "overview.reportsSubmittedForVerification": "{{count}} partner reports submitted for verification",
  "overview.reportingPeriodNotStarted": "Reporting period not started",
  "overview.programsWithoutReport": "{{count}} active programs have no report for this period",
  "overview.programNeedsDecision": "Program status requires a management decision",
  "overview.openMonitoringQueue": "Open monitoring queue",
  "overview.impactByPillar": "Impact by pillar",
  "overview.pillarDescription": "Program-specific indicators; figures are not used to compare unlike interventions.",
  "overview.openAnalytics": "Open analytics",
  "overview.programsCount": "{{count}} programs",
  "overview.services": "Services",
  "overview.medianProgress": "Median implementation progress",
  "overview.partnerSnapshot": "Partner reach snapshot",
  "overview.partnerSnapshotDescription": "Ranked by latest verified program-level reach; compliance remains visible for context.",
  "overview.directory": "Directory",
  "overview.reportStatus": "Report status",
  "overview.noPartnerMatches": "No partner records match the selected filters.",
  "overview.quickActions": "Quick actions",
  "overview.quickActionsDescription": "Review and monitor partner-submitted information.",
  "overview.addProgram": "Add program",
  "overview.addProgramDescription": "Start a two-step program draft",
  "overview.addPartner": "Add partner",
  "overview.addPartnerDescription": "Create an organization record",
  "overview.reviewQueue": "Review reports",
  "overview.reviewQueueDescription": "{{count}} waiting for review",
  "overview.uploadEvidence": "Upload documentation",
  "overview.uploadEvidenceDescription": "Attach field evidence",
  "overview.importExcel": "Import Excel",
  "overview.importExcelDescription": "Preview and validate a workbook",
  "overview.accountNeedsRole": "Your account is {{role}} until an authorized ULZ administrator assigns workspace access.",
  "overview.coverageFromLocations": "Coverage from program locations",
  "overview.programPerformance": "Program performance",
  "overview.progress": "progress",
  "overview.latestProgressByProgram": "Latest implementation progress by program.",
  "overview.allPrograms": "All programs",
  "overview.programsNeedingAttention": "Programs requiring attention",
  "overview.noProgramsFlagged": "No programs are currently flagged by status.",
  "overview.targetAndReportedReach": "Target and reported reach",
  "overview.latestCumulativeValues": "Latest verified cumulative values",
  "overview.target": "Beneficiary target",
  "overview.latestVerifiedReported": "Latest verified reported",
  "overview.overlapNote": "Reported reach is the sum of each program’s latest verified cumulative report. People may appear in multiple programs; cross-program identities are not deduplicated in this demo.",
  "overview.summaryAria": "Impact summary",
  "pillar.education": "Education",
  "pillar.healthcare": "Healthcare",
  "pillar.economicEmpowerment": "Economic Empowerment",
  "pillar.dawah": "Da’wah",
  "pillar.humanitarian": "Humanitarian & Disaster Response",
  "notice.unavailable": "This section is not available in the current preview.",
  "notice.signInDescription": "Sign-in is not available in this preview yet.",
  "notice.analyticsDescription": "Verified results and implementation trends across programs.",
  "notice.dataCenterDescription": "Program evidence, supporting documents, and data validation.",
  "notice.geographyDescription": "Program reach and implementation across partner locations.",
  "notice.mediaDescription": "External news coverage, relevance review, and verification.",
  "notice.monitoringDescription": "Partner-submitted activity reports awaiting review and verification.",
  "notice.partnerDescription": "Assigned programs, reusable report details, and monthly submissions.",
  "notice.partnersDescription": "Organization access, active programs, and reporting performance.",
  "notice.programsDescription": "Program objectives, locations, implementation progress, and impact indicators.",
  "notice.programDetailDescription": "Program objectives, indicator progress, monthly reports, and supporting evidence.",
  "page.loadingOverview": "Loading impact overview…",
  "page.overviewLoadError": "Impact overview could not be loaded.",
  "page.overviewNotFound": "Overview not found.",
  "root.notFoundTitle": "Page not found",
  "root.notFoundDescription": "The page you’re looking for doesn’t exist or has been moved.",
  "root.home": "Go home",
  "root.errorTitle": "This page didn’t load",
  "root.errorDescription": "Something went wrong on our end. You can try refreshing or head back home.",
  "root.retry": "Try again",
} as const;

export type MessageKey = keyof typeof englishMessages;

const indonesianMessages: Record<MessageKey, string> = {
  "language.label": "Pilih bahasa",
  "language.indonesian": "Bahasa Indonesia",
  "language.english": "English",
  "nav.management": "Manajemen",
  "nav.insights": "Wawasan",
  "nav.workspace": "Ruang Kerja",
  "nav.overview": "Ringkasan",
  "nav.programs": "Program",
  "nav.monitoring": "Monitoring",
  "nav.partners": "Mitra",
  "nav.analytics": "Dampak",
  "nav.geography": "Sebaran Wilayah",
  "nav.media": "Berita & Media",
  "nav.documentation": "Dokumentasi",
  "nav.partner": "Portal Mitra",
  "nav.dataCenter": "Pusat Data",
  "page.overview": "Ringkasan Manajemen",
  "page.programs": "Program",
  "page.monitoring": "Pemantauan Bulanan",
  "page.partners": "Mitra Pelaksana",
  "page.analytics": "Analitik Dampak",
  "page.geography": "Sebaran Wilayah",
  "page.media": "Berita & Media",
  "page.documentation": "Dokumentasi",
  "page.partner": "Ruang Kerja Mitra",
  "page.dataCenter": "Pusat Data",
  "page.signIn": "Masuk",
  "page.programDetail": "Detail Program",
  "shell.tagline": "Setiap program. Setiap penerima manfaat. Setiap dampak.",
  "shell.dashboardName": "Dasbor Dampak ULZ",
  "shell.workspaceTitle": "Ruang kerja dampak",
  "shell.workspaceDescription": "Pelaksanaan program, laporan terverifikasi, dan jangkauan.",
  "shell.loading": "Memuat data",
  "shell.demo": "Data demo",
  "shell.live": "Data langsung",
  "shell.notifications": "Notifikasi",
  "shell.signIn": "Masuk",
  "shell.signOut": "Keluar",
  "shell.signedIn": "Sudah masuk",
  "shell.noRole": "Belum ada peran",
  "shell.searchLabel": "Cari program, mitra, dan laporan",
  "shell.searchMobile": "Cari data dampak",
  "shell.searchDesktop": "Cari program atau mitra",
  "shell.mainNavigation": "Navigasi utama",
  "shell.backOverview": "Ringkasan Manajemen",
  "filter.reportingYear": "Tahun laporan",
  "filter.year": "Tahun",
  "filter.reportingMonth": "Bulan laporan",
  "filter.month": "Bulan",
  "filter.allMonths": "Semua bulan",
  "filter.pillar": "Pilar program",
  "filter.allPillars": "Semua pilar",
  "filter.partner": "Organisasi mitra",
  "filter.allPartners": "Semua mitra",
  "filter.province": "Provinsi",
  "filter.allProvinces": "Semua provinsi",
  "filter.programStatus": "Status program",
  "filter.anyStatus": "Semua status",
  "month.all": "Semua bulan",
  "month.january": "Januari",
  "month.february": "Februari",
  "month.march": "Maret",
  "month.april": "April",
  "month.may": "Mei",
  "month.june": "Juni",
  "month.july": "Juli",
  "month.august": "Agustus",
  "month.september": "September",
  "month.october": "Oktober",
  "month.november": "November",
  "month.december": "Desember",
  "status.draft": "Draf",
  "status.submitted": "Dikirim",
  "status.underReview": "Dalam peninjauan",
  "status.approved": "Disetujui",
  "status.active": "Aktif",
  "status.onHold": "Ditunda",
  "status.completed": "Selesai",
  "status.closed": "Ditutup",
  "status.verified": "Terverifikasi",
  "status.rejected": "Ditolak",
  "status.revisionRequired": "Perlu revisi",
  "role.superAdmin": "Admin Super",
  "role.manager": "Manajer ULZ",
  "role.programOfficer": "Petugas Program",
  "role.monitoringOfficer": "Petugas Pemantauan",
  "role.executive": "Eksekutif",
  "role.partnerAdmin": "Admin Mitra",
  "role.partnerStaff": "Staf Mitra",
  "overview.demoBanner": "DATA DEMO · Contoh data ini bukan hasil operasional ULZ.",
  "overview.signInAssigned": "Masuk untuk akses sesuai penugasan",
  "overview.brand": "Permata Bank Syariah",
  "overview.headline": "Setiap program. Setiap penerima manfaat. Setiap dampak.",
  "overview.description": "Pantau kemajuan pelaksanaan, jangkauan yang dilaporkan, dan layanan terverifikasi di seluruh program mitra.",
  "overview.viewPortfolio": "Lihat portofolio program",
  "overview.reviewReports": "Tinjau laporan",
  "overview.reportedReach": "Jangkauan terlapor",
  "overview.latestVerifiedNote": "Total program terbaru yang terverifikasi; penerima dapat tercatat di beberapa program",
  "overview.servicesDelivered": "Layanan diberikan",
  "overview.verifiedInYear": "Terverifikasi pada {{year}}",
  "overview.verifiedInMonth": "Terverifikasi pada {{month}} {{year}}",
  "overview.activePrograms": "Program aktif",
  "overview.currentlyImplementing": "Sedang dilaksanakan",
  "overview.completedPrograms": "Program selesai",
  "overview.markedComplete": "Ditandai selesai dalam portofolio",
  "overview.activePartners": "Mitra aktif",
  "overview.organizationsWithActivePrograms": "Organisasi dengan program aktif",
  "overview.provincesReached": "Provinsi terjangkau",
  "overview.approvedActiveCompleted": "Dengan program disetujui, aktif, atau selesai",
  "overview.monthlyActivity": "Aktivitas dampak bulanan",
  "overview.monthlyActivityDescription": "Interaksi layanan terverifikasi dan tambahan penerima manfaat bulanan yang dilaporkan, {{year}}",
  "overview.verifiedReports": "Laporan terverifikasi",
  "overview.reportedMonthlyAdditions": "Jangkauan bulanan yang dilaporkan",
  "overview.verifiedServiceInteractions": "Interaksi layanan terverifikasi",
  "overview.reportedBeneficiaryAdditions": "Tambahan penerima manfaat yang dilaporkan (tingkat program)",
  "overview.verifiedServicesLegend": "Interaksi layanan terverifikasi",
  "overview.reportingAttention": "Perhatian pelaporan",
  "overview.items": "{{count}} item",
  "overview.followUpItems": "Hal yang perlu ditindaklanjuti oleh tim pemantauan",
  "overview.reportsAwaitingReview": "Laporan menunggu peninjauan",
  "overview.reportsSubmittedForVerification": "{{count}} laporan mitra dikirim untuk diverifikasi",
  "overview.reportingPeriodNotStarted": "Periode pelaporan belum dimulai",
  "overview.programsWithoutReport": "{{count}} program aktif belum memiliki laporan untuk periode ini",
  "overview.programNeedsDecision": "Status program memerlukan keputusan manajemen",
  "overview.openMonitoringQueue": "Buka antrean pemantauan",
  "overview.impactByPillar": "Dampak berdasarkan pilar",
  "overview.pillarDescription": "Indikator khusus program; angka tidak digunakan untuk membandingkan intervensi yang berbeda.",
  "overview.openAnalytics": "Buka analitik",
  "overview.programsCount": "{{count}} program",
  "overview.services": "Layanan",
  "overview.medianProgress": "Median kemajuan pelaksanaan",
  "overview.partnerSnapshot": "Ringkasan jangkauan mitra",
  "overview.partnerSnapshotDescription": "Diurutkan berdasarkan jangkauan program terverifikasi terbaru; kepatuhan ditampilkan sebagai konteks.",
  "overview.directory": "Direktori",
  "overview.reportStatus": "Status laporan",
  "overview.noPartnerMatches": "Tidak ada data mitra yang sesuai dengan filter ini.",
  "overview.quickActions": "Aksi cepat",
  "overview.quickActionsDescription": "Tinjau dan pantau informasi yang dikirim mitra.",
  "overview.addProgram": "Tambah program",
  "overview.addProgramDescription": "Mulai draf program dalam dua langkah",
  "overview.addPartner": "Tambah mitra",
  "overview.addPartnerDescription": "Buat data organisasi",
  "overview.reviewQueue": "Tinjau laporan",
  "overview.reviewQueueDescription": "{{count}} menunggu peninjauan",
  "overview.uploadEvidence": "Unggah dokumentasi",
  "overview.uploadEvidenceDescription": "Lampirkan bukti lapangan",
  "overview.importExcel": "Impor Excel",
  "overview.importExcelDescription": "Pratinjau dan validasi lembar kerja",
  "overview.accountNeedsRole": "Akun Anda berstatus {{role}} hingga administrator ULZ yang berwenang memberikan akses ruang kerja.",
  "overview.coverageFromLocations": "Cakupan berdasarkan lokasi program",
  "overview.programPerformance": "Kinerja program",
  "overview.progress": "kemajuan",
  "overview.latestProgressByProgram": "Kemajuan pelaksanaan terbaru per program.",
  "overview.allPrograms": "Semua program",
  "overview.programsNeedingAttention": "Program yang perlu diperhatikan",
  "overview.noProgramsFlagged": "Tidak ada program yang ditandai berdasarkan status saat ini.",
  "overview.targetAndReportedReach": "Target dan jangkauan terlapor",
  "overview.latestCumulativeValues": "Nilai kumulatif terverifikasi terbaru",
  "overview.target": "Target penerima manfaat",
  "overview.latestVerifiedReported": "Laporan terverifikasi terbaru",
  "overview.overlapNote": "Jangkauan terlapor merupakan jumlah laporan kumulatif terverifikasi terbaru dari setiap program. Seseorang dapat tercatat di beberapa program; identitas lintas program tidak dideduplikasi dalam data demo ini.",
  "overview.summaryAria": "Ringkasan dampak",
  "pillar.education": "Pendidikan",
  "pillar.healthcare": "Kesehatan",
  "pillar.economicEmpowerment": "Pemberdayaan Ekonomi",
  "pillar.dawah": "Dakwah",
  "pillar.humanitarian": "Kemanusiaan & Tanggap Bencana",
  "notice.unavailable": "Bagian ini belum tersedia di pratinjau saat ini.",
  "notice.signInDescription": "Halaman masuk belum tersedia di pratinjau ini.",
  "notice.analyticsDescription": "Hasil terverifikasi dan tren pelaksanaan di seluruh program.",
  "notice.dataCenterDescription": "Bukti program, dokumen pendukung, dan validasi data.",
  "notice.geographyDescription": "Jangkauan program dan pelaksanaan di lokasi mitra.",
  "notice.mediaDescription": "Liputan berita eksternal, peninjauan relevansi, dan verifikasi.",
  "notice.monitoringDescription": "Laporan aktivitas bulanan dari mitra yang menunggu peninjauan dan verifikasi.",
  "notice.partnerDescription": "Program penugasan, rincian laporan yang dapat digunakan kembali, dan pelaporan bulanan.",
  "notice.partnersDescription": "Akses organisasi, program aktif, dan kinerja pelaporan.",
  "notice.programsDescription": "Tujuan program, lokasi, kemajuan pelaksanaan, dan indikator dampak.",
  "notice.programDetailDescription": "Tujuan program, kemajuan indikator, laporan bulanan, dan bukti pendukung.",
  "page.loadingOverview": "Memuat ringkasan dampak…",
  "page.overviewLoadError": "Ringkasan dampak tidak dapat dimuat.",
  "page.overviewNotFound": "Ringkasan tidak ditemukan.",
  "root.notFoundTitle": "Halaman tidak ditemukan",
  "root.notFoundDescription": "Halaman yang Anda cari tidak ada atau telah dipindahkan.",
  "root.home": "Kembali ke beranda",
  "root.errorTitle": "Halaman ini gagal dimuat",
  "root.errorDescription": "Terjadi kendala. Silakan coba lagi atau kembali ke beranda.",
  "root.retry": "Coba lagi",
};

export type Translator = (key: MessageKey, variables?: TranslationVariables) => string;

const dictionaries: Record<Locale, Record<MessageKey, string>> = {
  id: indonesianMessages,
  en: englishMessages,
};

type PagePath =
  | "/"
  | "/auth"
  | "/analytics"
  | "/data-center"
  | "/documentation"
  | "/geography"
  | "/media"
  | "/monitoring"
  | "/partner"
  | "/partners"
  | "/programs"
  | "/programs/$programId";

type PageMetadata = { title: string; description: string };

const pageMetadata: Record<Locale, Record<PagePath, PageMetadata>> = {
  id: {
    "/": { title: "Ringkasan Manajemen | Dasbor Dampak ULZ", description: "Pantau pelaksanaan program, jangkauan terverifikasi, dan pelaporan mitra." },
    "/auth": { title: "Masuk | Dasbor Dampak ULZ", description: "Akses ruang kerja pemantauan dampak ULZ." },
    "/analytics": { title: "Analitik Dampak | Dasbor Dampak ULZ", description: "Jelajahi hasil pelaksanaan dan dampak penerima manfaat yang terverifikasi." },
    "/data-center": { title: "Pusat Data | Dasbor Dampak ULZ", description: "Tinjau bukti program, dokumen pendukung, dan data dampak." },
    "/documentation": { title: "Dokumentasi | Dasbor Dampak ULZ", description: "Lihat dokumentasi program ULZ yang disetujui untuk publikasi." },
    "/geography": { title: "Sebaran Wilayah | Dasbor Dampak ULZ", description: "Lihat jangkauan program ULZ berdasarkan provinsi dan lokasi." },
    "/media": { title: "Berita & Media | Dasbor Dampak ULZ", description: "Tinjau liputan eksternal terverifikasi tentang program dampak ULZ." },
    "/monitoring": { title: "Pemantauan Bulanan | Dasbor Dampak ULZ", description: "Tinjau laporan bulanan mitra dan verifikasi hasil dampak." },
    "/partner": { title: "Ruang Kerja Mitra | Dasbor Dampak ULZ", description: "Kelola pembaruan program dan laporan bulanan organisasi yang ditugaskan." },
    "/partners": { title: "Mitra Pelaksana | Dasbor Dampak ULZ", description: "Tinjau organisasi mitra dan pelaksanaan programnya." },
    "/programs": { title: "Program | Dasbor Dampak ULZ", description: "Tinjau tujuan program, kemajuan pelaksanaan, dan indikator dampak." },
    "/programs/$programId": { title: "Detail Program | Dasbor Dampak ULZ", description: "Tinjau kemajuan pelaksanaan, indikator, dan hasil bulanan program." },
  },
  en: {
    "/": { title: "Management Overview | ULZ Impact Dashboard", description: "Monitor program delivery, verified reach, and partner reporting." },
    "/auth": { title: "Sign In | ULZ Impact Dashboard", description: "Access the ULZ impact monitoring workspace." },
    "/analytics": { title: "Impact Analytics | ULZ Impact Dashboard", description: "Explore verified implementation and beneficiary impact measures." },
    "/data-center": { title: "Data Center | ULZ Impact Dashboard", description: "Review program evidence, supporting documents, and impact data." },
    "/documentation": { title: "Documentation | ULZ Impact Dashboard", description: "View ULZ program documentation approved for publication." },
    "/geography": { title: "Regional Reach | ULZ Impact Dashboard", description: "View ULZ program reach by province and location." },
    "/media": { title: "News & Media | ULZ Impact Dashboard", description: "Review verified external coverage of ULZ impact programs." },
    "/monitoring": { title: "Monthly Monitoring | ULZ Impact Dashboard", description: "Review partner monthly reports and verify impact results." },
    "/partner": { title: "Partner Workspace | ULZ Impact Dashboard", description: "Manage program updates and monthly reports for an assigned organization." },
    "/partners": { title: "Delivery Partners | ULZ Impact Dashboard", description: "Review partner organizations and their program delivery." },
    "/programs": { title: "Programs | ULZ Impact Dashboard", description: "Review program objectives, implementation progress, and impact indicators." },
    "/programs/$programId": { title: "Program Detail | ULZ Impact Dashboard", description: "Review implementation progress, indicators, and monthly results for a program." },
  },
};

export function translate(locale: Locale, key: MessageKey, variables?: TranslationVariables) {
  let message = dictionaries[locale][key];
  for (const [name, value] of Object.entries(variables ?? {})) {
    message = message.replaceAll(`{{${name}}}`, String(value));
  }
  return message;
}

function isPagePath(path: string): path is PagePath {
  return Object.prototype.hasOwnProperty.call(pageMetadata.id, path);
}

export function getPageMetadata(locale: Locale, pathname: string) {
  const path = pathname.startsWith("/programs/")
    ? "/programs/$programId"
    : isPagePath(pathname)
      ? pathname
      : "/";
  return pageMetadata[locale][path];
}

export function getRouteHead(pathname: string) {
  const metadata = getPageMetadata("id", pathname);
  return {
    meta: [
      { title: metadata.title },
      { name: "description", content: metadata.description },
      { property: "og:title", content: metadata.title },
      { property: "og:description", content: metadata.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: metadata.title },
      { name: "twitter:description", content: metadata.description },
    ],
  };
}

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translator;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = "ulz-dashboard-language";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("id");
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    try {
      const savedLocale = window.localStorage.getItem(STORAGE_KEY);
      if (savedLocale === "id" || savedLocale === "en") setLocale(savedLocale);
    } catch {
      // The app remains usable when browser storage is unavailable.
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Language selection remains available for the current page session.
    }
  }, [locale, storageReady]);

  const t = useCallback<Translator>(
    (key, variables) => translate(locale, key, variables),
    [locale],
  );
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("Language controls must be used inside LanguageProvider");
  return context;
}

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useLanguage();
  return (
    <div
      role="group"
      aria-label={t("language.label")}
      className="inline-flex shrink-0 items-center gap-0.5 rounded-md border border-border bg-muted/40 p-0.5"
    >
      {([
        ["id", t("language.indonesian")],
        ["en", t("language.english")],
      ] as const).map(([option, label]) => (
        <Button
          key={option}
          type="button"
          size="sm"
          variant={locale === option ? "secondary" : "ghost"}
          aria-label={label}
          aria-pressed={locale === option}
          onClick={() => setLocale(option)}
          className="h-7 min-w-9 px-2"
        >
          {option.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}

export function translatePillarName(label: string, locale: Locale) {
  const normalized = label.toLowerCase().replace(/[’‘]/g, "'");
  const pillarKeys: Record<string, MessageKey> = {
    education: "pillar.education",
    healthcare: "pillar.healthcare",
    "economic empowerment": "pillar.economicEmpowerment",
    "da'wah": "pillar.dawah",
    "humanitarian & disaster response": "pillar.humanitarian",
    "humanitarian and disaster response": "pillar.humanitarian",
  };
  const key = pillarKeys[normalized];
  return key ? translate(locale, key) : label;
}

export function translateRoleName(roleKey: string, fallback: string, locale: Locale) {
  const roleKeys: Record<string, MessageKey> = {
    ulz_super_admin: "role.superAdmin",
    ulz_manager: "role.manager",
    program_officer: "role.programOfficer",
    monitoring_officer: "role.monitoringOfficer",
    executive: "role.executive",
    partner_admin: "role.partnerAdmin",
    partner_staff: "role.partnerStaff",
  };
  const key = roleKeys[roleKey];
  return key ? translate(locale, key) : fallback;
}

export function LanguageHeadSync() {
  const { locale } = useLanguage();
  const pathname = useRouterState({ select: (router) => router.location.pathname });

  useEffect(() => {
    const metadata = getPageMetadata(locale, pathname);
    document.documentElement.lang = locale;
    document.title = metadata.title;
    updateMeta("name", "description", metadata.description);
    updateMeta("property", "og:title", metadata.title);
    updateMeta("property", "og:description", metadata.description);
    updateMeta("name", "twitter:title", metadata.title);
    updateMeta("name", "twitter:description", metadata.description);
  }, [locale, pathname]);

  return null;
}

function updateMeta(attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}