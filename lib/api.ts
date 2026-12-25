import "server-only";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { withQuery, type Query } from "./url";

export type Choice = "yes" | "no" | "abstain" | "absent";
export type DocumentType = "mot" | "ip" | "fr";
export type Tally = Record<Choice, number>;

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}
export interface Source {
  publisher: string;
  url: string;
  fetched_at: string;
}
export interface PersonSummary {
  slug: string;
  first_name: string;
  last_name: string;
  party: { code: string; name: string } | null;
  constituency: string | null;
  birth_year: number | null;
  status_text: string | null;
  is_current: boolean;
  on_leave: boolean;
  photo_url: string | null;
}
export interface Assignment {
  id: number;
  organ_code: string;
  organ_name: string | null;
  role: string;
  status: string | null;
  category: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
}
export interface Election {
  election_date: string;
  constituency: string;
  party_code: string;
  personal_votes: number | null;
  personal_vote_share: number | null;
  elected_on_personal_votes: boolean;
  appointed_date: string | null;
  resigned_date: string | null;
  source: Source;
}
export interface Pay {
  /** leave: ledig utan angivet skäl, så rätten till arvode är okänd. none: ingen roll med månadsarvode. */
  status: "paid" | "leave" | "none";
  date: string;
  items: { label: string; percent: number | null; amount: number; source: Source }[];
  total: number | null;
  upcoming: { valid_from: string; total: number } | null;
  not_included: string[];
}
export type PayKind = "member" | "minister" | "prime_minister";
export interface PayRules {
  date: string;
  rates: { kind: PayKind; current: number | null; rates: { valid_from: string; amount: number }[]; source: Source }[];
  supplements: {
    organ_code: string;
    organ_name: string;
    role: string;
    percent: number;
    amount: number | null;
    provision: string;
    source: Source;
  }[];
}
export interface Finding {
  kind: "register" | "ku";
  date: string;
  role: string;
  title: string;
  /** Ordagrant ur dokumentet. */
  quotes: string[];
  /** null: dokumentet säger inte om det är rättat. */
  corrected: boolean | null;
  reference: string;
  source: Source;
}
export interface Findings {
  items: (Finding & { person: PersonSummary })[];
  coverage: { minutes: number; minutes_first: string | null; minutes_last: string | null; ku_sessions: string[] };
}
export interface MemberAbsence {
  slug: string;
  first_name: string;
  last_name: string;
  party_code: string | null;
  constituency: string | null;
  photo_url: string | null;
  /** Partiledare eller språkrör. */
  party_role: string | null;
  total: number;
  absent: number;
  /** null: för få voteringar för att jämföras. */
  share: number | null;
}
export interface Absence {
  min_votes: number;
  high_share: number;
  first_date: string | null;
  last_date: string | null;
  compared: number;
  high: number;
  average: number | null;
  members: MemberAbsence[];
}
export interface PersonDetail extends PersonSummary {
  biography: { section: string; text: string }[];
  assignments: Assignment[];
  votes: Tally & {
    total: number;
    compared_with_party: number;
    differed_from_party: number;
    first_date: string | null;
    last_date: string | null;
  };
  documents: Record<DocumentType, number>;
  elections: Election[];
  findings: Finding[];
  pay: Pay | null;
  source: Source;
}
export interface BallotSummary extends Tally {
  id: string;
  session: string;
  designation: string;
  point: number;
  date: string | null;
  subject: string | null;
  title: string | null;
  point_title: string | null;
  committee: string | null;
}
export interface PersonVote {
  ballot: BallotSummary;
  choice: Choice;
  party_code: string | null;
  party_majority: Choice | null;
}
export interface BallotDetail extends BallotSummary {
  proposal: string | null;
  winner: string | null;
  document_url: string;
  parties: (Tally & { party_code: string; majority: Choice | null })[];
  voters: {
    slug: string;
    first_name: string;
    last_name: string;
    party_code: string | null;
    constituency: string | null;
    choice: Choice;
  }[];
  source: Source;
}
export interface DocumentItem {
  external_id: string;
  type: DocumentType;
  subtype: string | null;
  session: string;
  designation: string | null;
  title: string;
  subtitle: string | null;
  date: string | null;
  status: string | null;
  source_url: string;
}
export interface Facet {
  value: string;
  label: string;
  count: number;
}
export interface Meta {
  parties: { code: string; name: string; members: number }[];
  constituencies: Facet[];
  committees: Facet[];
  sessions: string[];
  current_members: number;
  members_on_leave: number;
  ballots: number;
  votes: number;
  documents: number;
}
export interface Sources {
  datasets: {
    source_key: string;
    dataset: string;
    last_status: string;
    last_started_at: string;
    last_success_at: string | null;
    rows_imported: number | null;
    rows_failed: number | null;
    missing_fields: Record<string, number>;
  }[];
  seats_total: number;
  seats_verified: number;
  seats_in_review: number;
  ballots_with_heading: number;
  ballots_with_point: number;
}

const API_URL = process.env.API_URL ?? "http://127.0.0.1:8000";

async function get<T>(path: string, query: Query = {}): Promise<T> {
  await connection(); // Aldrig vid bygget: då behöver API:et inte vara igång.
  const response = await fetch(withQuery(`${API_URL}/api/v1${path}`, query), {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(15_000),
  });
  // 422: ogiltigt filter i adressfältet. Sidan finns inte för de värdena.
  if (response.status === 404 || response.status === 422) notFound();
  if (!response.ok) throw new Error(`API svarade ${response.status} för ${path}`);
  return response.json() as Promise<T>;
}

const id = encodeURIComponent;

export const getMeta = () => get<Meta>("/meta");
export const getSources = () => get<Sources>("/sources");
export const getPayRules = () => get<PayRules>("/pay");
export const getAbsence = () => get<Absence>("/absence");
export const getFindings = () => get<Findings>("/findings");
export const getPersons = (query: Query) => get<Page<PersonSummary>>("/persons", query);
export const getPerson = (slug: string) => get<PersonDetail>(`/persons/${id(slug)}`);
export const getPersonVotes = (slug: string, query: Query) =>
  get<Page<PersonVote>>(`/persons/${id(slug)}/votes`, query);
export const getPersonDocuments = (slug: string, query: Query) =>
  get<Page<DocumentItem>>(`/persons/${id(slug)}/documents`, query);
export const getBallots = (query: Query) => get<Page<BallotSummary>>("/ballots", query);
export const getBallot = (ballotId: string) => get<BallotDetail>(`/ballots/${id(ballotId)}`);

export async function getAllCurrentMembers(): Promise<PersonSummary[]> {
  const first = await getPersons({ page_size: 100 });
  const pages = Math.ceil(first.total / first.page_size);
  const rest = await Promise.all(
    Array.from({ length: pages - 1 }, (_, i) => getPersons({ page_size: 100, page: i + 2 })),
  );
  return [first, ...rest].flatMap((p) => p.items);
}
