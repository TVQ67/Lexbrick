export type Role = "admin" | "user";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: Date;
}

export interface State {
  errors?: Record<string, string[] | undefined>;
  message?: string | null;
  success?: string | null;
  values?: Record<string, string>;
}

export interface Word {
  id: number;
  headword: string;
  image_url: string | null;
  image_checked: boolean;
  created_by: number | null;
  created_at: Date;
}

export interface WordListItem extends Word {
  translation: string | null;
  pos_vi: string | null;
}

export interface Pronunciation {
  ipa: string;
  region: string | null;
}

export interface Example {
  sentence_en: string | null;
  sentence_vi: string | null;
}

export interface Definition {
  id: number;
  pos_id: number;
  pos_en: string;
  pos_vi: string;
  definition_en: string | null;
  definition_vi: string | null;
  examples: Example[];
}

export interface DefinitionGroup {
  pos_en: string;
  pos_vi: string;
  definitions: Definition[];
}

export interface Relation {
  related_word: string;
  type_vi: string;
}

export interface WordDetail {
  pronunciations: Pronunciation[];
  translations: string[];
  groups: DefinitionGroup[];
  relations: Relation[];
}

export interface HistoryItem {
  id: number;
  keyword: string;
  word_id: number | null;
  searched_at: Date;
}

export interface DashboardStats {
  users: number;
  newUsers: number;
  searchesToday: number;
  searchesTotal: number;
  searchesFound: number;
  saved: number;
  memberWords: number;
  days: { day: string; total: number }[];
  topWords: { headword: string; total: number }[];
  topUsers: { name: string; total: number }[];
  recent: { keyword: string; found: boolean; searched_at: Date; name: string | null }[];
  todayWord: string | null;
}

export interface DictWordRow {
  id: number;
  word: string;
}

export interface DictPronunciationRow {
  ipa: string | null;
  region: string | null;
}

export interface DictDefinitionRow {
  pos: string | null;
  definition: string;
  example: string | null;
}

export const REPORT_CATEGORIES = ["Nghĩa sai", "Phiên âm sai", "Ví dụ sai", "Thiếu nghĩa", "Khác"] as const;

export interface WordEditData {
  headword: string;
  translation: string;
  pronunciations: { ipa: string; region: string }[];
  senses: { pos_id: string; definition_vi: string; definition_en: string; example_en: string; example_vi: string }[];
  synonyms: string;
  antonyms: string;
  related: string;
}

export interface Report {
  id: number;
  word_id: number;
  headword: string;
  word_owner: number | null;
  category: string;
  note: string;
  status: "open" | "resolved" | "dismissed";
  created_at: Date;
  reporter: string;
}

export interface MeaningResult {
  word: string;
  definitions: string[];
}
