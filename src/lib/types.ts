export type SectionId = "primary" | "junior" | "olevel";

export type StorageMode = "supabase" | "local";

export type UserRole = "student" | "teacher";

export type FolderKey = "notes" | "grammar" | "past_papers";

export interface FolderMeta {
  key: FolderKey;
  number: string;
  label: string;
  shortLabel: string;
}

export const FOLDER_METAS: FolderMeta[] = [
  {
    key: "notes",
    number: "01",
    label: "Weekly Notes & Tutes",
    shortLabel: "Weekly Notes",
  },
  {
    key: "grammar",
    number: "02",
    label: "Grammar & Vocabulary Guides",
    shortLabel: "Grammar Guides",
  },
  {
    key: "past_papers",
    number: "03",
    label: "Past Papers & Marking Schemes",
    shortLabel: "Past Papers",
  },
];

export interface SectionMeta {
  id: SectionId;
  href: string;
  label: string;
  shortNavLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  homeSummaryLine1: string;
  homeSummaryLine2: string;
  homeCtaLabel: string;
  gradeIds: number[];
}

export const SECTION_METAS: Record<SectionId, SectionMeta> = {
  primary: {
    id: "primary",
    href: "/primary",
    label: "Grades 1–5",
    shortNavLabel: "Grades 1–5",
    badge: "GRADES 1 – 5",
    title: "Primary Section (Grades 1–5)",
    subtitle: "Fun, simple English foundations: phonics, vocabulary, grammar & stories.",
    homeSummaryLine1: "Phonics, vocabulary, simple grammar,",
    homeSummaryLine2: "reading stories & fun worksheets.",
    homeCtaLabel: "Open Grades 1–5 →",
    gradeIds: [1, 2, 3, 4, 5],
  },
  junior: {
    id: "junior",
    href: "/junior",
    label: "Grades 6–9",
    shortNavLabel: "Grades 6–9",
    badge: "GRADES 6 – 9",
    title: "Junior Secondary (Grades 6–9)",
    subtitle: "Step-by-step grammar, essay writing, reading comprehension & term revision.",
    homeSummaryLine1: "Tenses, essays, comprehension,",
    homeSummaryLine2: "spoken English & term test papers.",
    homeCtaLabel: "Open Grades 6–9 →",
    gradeIds: [6, 7, 8, 9],
  },
  olevel: {
    id: "olevel",
    href: "/o-level",
    label: "O-Level (10–11)",
    shortNavLabel: "O-Level (10–11)",
    badge: "GRADES 10 – 11",
    title: "O-Level Section (Grades 10–11)",
    subtitle: "Complete O-Level syllabus notes, past papers, marking schemes & exam tips.",
    homeSummaryLine1: "Full syllabus notes, past papers,",
    homeSummaryLine2: "marking schemes & exam tips.",
    homeCtaLabel: "Open O-Level Hub →",
    gradeIds: [10, 11],
  },
};

export interface NoticeItem {
  id: string;
  title: string;
  description: string;
  createdAt: string;
}

export interface ClassFileItem {
  id: string;
  title: string;
  folder: FolderKey;
  kind: "uploaded" | "link" | "generated";
  url: string;
  storagePath?: string;
  fileName?: string;
  sizeLabel?: string;
  uploadedAt: string;
  isFeatured?: boolean;
}

export interface HomeworkTask {
  id: string;
  title: string;
  description: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface QuizSubmission {
  id: string;
  gradeId: number;
  studentName: string;
  score: number;
  total: number;
  submittedAt: string;
}

export interface GradeData {
  id: number;
  paddedId: string;
  name: string;
  section: SectionId;
  shortTopic: string;
  description: string;
  driveFolderUrl: string;
  googleFormUrl: string;
  files: ClassFileItem[];
  tasks: HomeworkTask[];
  quizQuestions: QuizQuestion[];
}

export interface TimetableSlot {
  id: string;
  day: string;
  classGroup: string;
  time: string;
  section: SectionId;
  highlighted: boolean;
}

export interface ContactSettings {
  whatsappDisplay: string;
  whatsappDigits: string;
  email: string;
  mode: string;
}

export interface UserAccount {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  passwordHash: string;
  gradeId?: number;
  createdAt: string;
}

export interface SessionUser {
  userId: string;
  role: UserRole;
  fullName: string;
  email: string;
  gradeId?: number;
}

export interface PublicUserSummary {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  gradeId?: number;
  createdAt: string;
}

export interface AcademyData {
  notices: NoticeItem[];
  grades: GradeData[];
  timetable: TimetableSlot[];
  contact: ContactSettings;
  quizSubmissions: QuizSubmission[];
  users: UserAccount[];
  teacherPin: string;
}

export type PublicAcademyData = Omit<AcademyData, "teacherPin" | "users"> & {
  students: PublicUserSummary[];
};

export function getSectionForGrade(gradeId: number): SectionId {
  if (gradeId <= 5) return "primary";
  if (gradeId <= 9) return "junior";
  return "olevel";
}
