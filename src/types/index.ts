export type Semester = 'Ganjil' | 'Genap';
export type PaperSize = 'A4' | 'F4';
export type PaperOrientation = 'portrait' | 'landscape';
export type CardsPerPageOption = 'auto' | 6 | 8 | 9 | 10;
export type CardSortOrder = 'room_session_class_number' | 'file_order';
export type FontPreset = 'classic' | 'modern';
export type DocumentTab = 'cards' | 'attendance' | 'seating' | 'proctors' | 'schedule';
export type ProctorPrintMode = 'cards' | 'list';

export interface SchoolInfo {
  authority: string;
  name: string;
  npsn: string;
  address: string;
  contact: string;
  leftLogo: string | null;
  rightLogo: string | null;
}

export interface ExamInfo {
  name: string;
  academicYear: string;
  semester: Semester;
}

export interface LayoutSettings {
  paper: PaperSize;
  orientation: PaperOrientation;
  cardsPerPage: CardsPerPageOption;
  sortOrder: CardSortOrder;
  showStamp: boolean;
  bindingMargin: boolean;
  twoSupervisors: boolean;
  showPrincipalOnAttendance: boolean;
  attendanceAutoTwoColumns: boolean;
  fontPreset: FontPreset;
  headerAccentColor: string;
  seatingColumns: 4 | 5 | 6;
  proctorPrintMode: ProctorPrintMode;
}

export interface ScheduleDay {
  id: string;
  dateLabel: string;
  subject1: string;
  subject2: string;
}

export interface ScheduleConfig {
  enabled: boolean;
  days: ScheduleDay[];
}

export interface SignatureAsset {
  dataUrl: string | null;
  scale: number; // 50 - 200 (%)
  offsetY: number; // -15 to +15 mm
  offsetX: number; // -10 to +10 mm
  stampDataUrl: string | null;
  stampScale: number; // 50 - 200 (%)
}

export interface SignerInfo {
  title: string;
  name: string;
  nip: string;
  city: string;
  date: string; // YYYY-MM-DD
  signature: SignatureAsset;
}

export interface ProctorAssignment {
  id: string;
  dateLabel: string;
  lessonSlot: string; // e.g. "Jam ke-1", "Jam ke-2"
  room: string;
}

export interface Proctor {
  id: string;
  name: string;
  nip: string;
  role: string;
  assignments: ProctorAssignment[];
}

export type ParticipantFieldKey =
  | 'examNumber'
  | 'fullName'
  | 'studentId'
  | 'className'
  | 'room'
  | 'session';

export interface Participant {
  id: string;
  examNumber: string;
  fullName: string;
  studentId: string;
  className: string;
  room: string;
  session: string;
  photo?: string | null;
  _errors?: Partial<Record<ParticipantFieldKey, string>>;
  _warnings?: Partial<Record<ParticipantFieldKey, string>>;
}

export interface ExamConfig {
  school: SchoolInfo;
  exam: ExamInfo;
  layout: LayoutSettings;
  schedule: ScheduleConfig;
  signer: SignerInfo;
  proctors: Proctor[];
}

export interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

export interface AttendanceGroup {
  key: string;
  room: string;
  session: string;
  classes: string[];
  participants: Participant[];
  hasMissingRoomWarning: boolean;
}

export interface AttendancePageData {
  groupKey: string;
  room: string;
  session: string;
  classes: string[];
  hasMissingRoomWarning: boolean;
  isTwoColumn: boolean;
  rows: Array<{
    number: number;
    participant: Participant;
  }>;
  rightRows?: Array<{
    number: number;
    participant: Participant;
  }>;
  totalParticipants: number;
  pageIndex: number; // 1-based
  totalPages: number;
  isLastPageOfGroup: boolean;
}

export interface CardPageData {
  pageIndex: number; // 1-based
  totalPages: number;
  cards: Participant[];
  cardsPerPage: 6 | 8 | 9 | 10;
}

export interface SeatingSeat {
  seatNumber: number;
  participant: Participant;
}

export interface SeatingPageData {
  groupKey: string;
  room: string;
  session: string;
  classes: string[];
  hasMissingRoomWarning: boolean;
  seats: SeatingSeat[];
  totalParticipants: number;
  columns: 4 | 5 | 6;
  pageIndex: number;
  totalPages: number;
}
