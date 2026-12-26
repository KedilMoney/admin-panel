export interface User {
  id?: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  country?: string;
  details?: unknown;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string;
  onboardingCompleted?: boolean;
  isActive?: boolean;
  signupPlatform: 'Web' | 'Android' | 'iOS' | 'Other' | null;
  lastPlatform: 'Web' | 'Android' | 'iOS' | 'Other' | null;
  referralSource?: string;
}

export interface AcquisitionResponse {
  days: number;
  total: number;
  sources: { source: string; count: number }[];
}

export interface BankMaster {
  id: number;
  name: string;
  slug: string;
  shortName: string;
  url?: string;
  blob_image?: string;
  imageUrl?: string;
  isGlobal: boolean;
  created_by?: string;
  updated_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  isAutoCreated?: boolean;
  isGlobal?: boolean;
  createdAt?: string;
  updatedAt?: string;
  allocated?: number;
  available?: number;
  activity?: any[];
  assignedHistory?: any[];
  groupId?: string;
  groupName?: string;
  recurrenceType?: string;
  recurrenceInterval?: number;
  allocatedAmount?: number;
  carryForward?: boolean;
  description?: string;
  imageUrl?: string;
  details?: any;
}

export interface Group {
  id: string;
  name: string;
  isAutoCreated?: boolean;
  isGlobal?: boolean;
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
  details?: any;
}

export interface CategoryGroup {
  id: string;
  name: string;
  isAutoCreated?: boolean;
  allocated?: number;
  available?: number;
  activity?: number;
  categories?: Category[];
}

export interface DashboardData {
  groups: CategoryGroup[];
  uncategorized: {
    amount: number;
    activity: any[];
  };
  summary: {
    assigned: number;
    activity: number;
    available: number;
    credit: number;
    debit: number;
    overspent: number;
    dateRange: {
      fromDate: string;
      toDate: string;
    };
  };
}

export interface Icon {
  id: string;
  slug: string;
  groupTitle?: string;
  imageUrl?: string;
  blob_image?: string;
  searchTags?: string[];
  tags?: string; // Comma-separated tags for display
  isGlobal?: boolean;
  createdAt?: string;
  updatedAt?: string;
  created_by?: string;
  updated_by?: string;
}

export type MerchantMasterRuleType = 'Need' | 'Want' | 'Saving' | 'Savings';

export interface MerchantMasterUpiRule {
  match: string;
  systemCategoryName: string;
  type: MerchantMasterRuleType;
}

export interface MerchantMasterNamePatternRule {
  pattern: string;
  systemCategoryName: string;
  type: MerchantMasterRuleType;
}

export interface MerchantMasterData {
  meta: {
    lastUpdated: string;
    source: string;
    upiSubstringCount: number;
    namePatternCount: number;
    /** Present when API supports it: LLM auto-categorization can append rules server-side. */
    serverAutoTrainingEnabled?: boolean;
  };
  upiSubstrings: MerchantMasterUpiRule[];
  namePatterns: MerchantMasterNamePatternRule[];
}

export interface SystemCategoryOption {
  id: string;
  name: string;
  type: string;
}

export type TrialSession = 'NONE' | 'FIRST_SESSION';

export interface Agency {
  id: string;
  name: string;
  type: string;
  description?: string | null;
  website?: string | null;
}

export type AdvisorFeeRow = { label: string; value: string };
export type AdvisorCredential = {
  id: string;
  issuer: string;
  role: string;
  number?: string;
};

export interface Expert {
  id: string;
  name: string;
  lastName?: string | null;
  photo?: string | null;
  slug?: string;
  headline?: string;
  pitch?: string;
  specialisation: string[];
  city: string;
  cities?: string[];
  bio: string;
  email?: string | null;
  enquiryFormUrl?: string | null;
  feeModels: string[];
  feeRows?: AdvisorFeeRow[];
  trialSession: TrialSession;
  certification: string[];
  credentials?: AdvisorCredential[] | { name?: string; meta?: string }[];
  registrationNo: string[];
  registrations?: { label: string; value: string }[];
  sessionFeeMin: number;
  sessionFeeMax: number;
  experience: number;
  languages: string[];
  phone?: string | null;
  whatsapp?: string | null;
  website?: string | null;
  linkedin?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  youtube?: string | null;
  consentAt?: string | null;
  isActive: boolean;
  status?: string;
  agency?: Agency | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExpertFormData {
  name: string;
  photo: string;
  headline: string;
  specialisation: string[];
  cities: string;
  bio: string;
  email: string;
  experience: string;
  languages: string;
  phone: string;
  whatsapp: string;
  website: string;
  enquiryFormUrl: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  youtube: string;
  fixedFee: string;
  auaPercent: string;
  consultationFee: string;
  freeSession: "Yes" | "No";
  credentials: AdvisorCredential[];
}

export interface MerchantTag {
  value: string;
  count: number;
  isPrimary: boolean;
}

export interface MerchantCategoryVote {
  id: string;
  points: number;
  systemCategory: SystemCategoryOption;
}

export interface MerchantAlias {
  id: string;
  rawName: string;
  bankSource?: string | null;
  seenCount: number;
}

export interface MerchantIdentifier {
  id: string;
  type: 'UPI' | 'NEFT' | 'ACCOUNT';
  value: string;
  createdAt: string;
}

export interface MerchantProfile {
  id: string;
  canonicalName: string;
  upiId?: string | null;
  accountNumber?: string | null;
  type: string;
  tags?: MerchantTag[] | unknown;
  confidence: number;
  /** KED-1110: merchant identity trust 1–5 */
  identityScore?: number;
  /** Category confidence 1–5 */
  categoryScore?: number;
  verificationLevel: string;
  seenCount: number;
  createdAt: string;
  updatedAt: string;
  systemCategoryId: string;
  systemCategory: SystemCategoryOption;
  categoryVotes?: MerchantCategoryVote[];
  aliases?: MerchantAlias[];
  identifiers?: MerchantIdentifier[];
  _count: {
    aliases: number;
    transactions: number;
    identifiers?: number;
  };
}

export interface MerchantMergeJobResult {
  mergedGroups: number;
  deletedProfiles: number;
}

export interface MerchantAliasCleanupAction {
  type: 'keep' | 'update' | 'delete' | 'merge';
  aliasId?: string;
  sourceAliasId?: string;
  targetAliasId?: string;
  merchantProfileId: string;
  merchantName?: string;
  rawName: string;
  sanitizedName: string | null;
  seenCount?: number;
  bankSource?: string | null;
  reasons: string[];
}

export interface MerchantAliasCleanupCorrection {
  aliasId: string;
  decision:
    | 'accept'
    | 'skip'
    | 'keep_original'
    | 'custom_name'
    | 'force_delete'
    | 'assign_to_merchant';
  customName?: string;
  targetMerchantProfileId?: string;
  remember?: boolean;
}

export interface MerchantAliasCleanupResult {
  mode: 'dry_run' | 'apply';
  applied: boolean;
  summary: {
    scanned: number;
    kept: number;
    normalized: number;
    deleted: number;
    merged: number;
    ambiguous: number;
  };
  actions: MerchantAliasCleanupAction[];
  changes?: MerchantAliasCleanupAction[];
  protectedCount?: number;
  learnedCount?: number;
  appliedSummary?: {
    scanned: number;
    kept: number;
    normalized: number;
    deleted: number;
    merged: number;
    ambiguous: number;
  };
  samples: {
    normalized: MerchantAliasCleanupAction[];
    deleted: MerchantAliasCleanupAction[];
    merged: MerchantAliasCleanupAction[];
    ambiguous: MerchantAliasCleanupAction[];
  };
}

export type EnricherDomain = 'merchant' | 'category' | 'tag';

export interface EnricherSuggestion {
  suggestionId: string;
  domain: EnricherDomain;
  merchantProfileId: string;
  aliasId: string | null;
  rawDescriptor: string;
  currentValue: string;
  suggestedValue: string;
  suggestedTag: string | null;
  confidence: number;
  reasoning: string;
  issues: string[];
  profileConfidence: number;
  currentMerchant: string;
  currentCategory: string;
  currentTags: string[];
  source: 'llm' | 'extractor';
}

export interface EnricherQueueStats {
  pending: number;
  skipped: number;
  resolved: number;
  eligibleTotal: number;
  remainingAfterBatch: number;
}

export interface EnricherScanResult {
  domain: EnricherDomain;
  summary: {
    scanned: number;
    suggested: number;
    skipped: number;
    llmUsed: boolean;
  };
  queue?: EnricherQueueStats;
  suggestions: EnricherSuggestion[];
}

export interface StoredEnricherScan {
  result: EnricherScanResult;
  scannedAt: string;
  trigger: 'cron' | 'manual';
  error: string | null;
}

export interface EnricherApplyDecision {
  suggestionId: string;
  action: 'accept' | 'skip' | 'custom';
  customValue?: string;
}

export interface EnricherApplyResult {
  domain: EnricherDomain;
  applied: number;
  skipped: number;
  errors: Array<{ suggestionId: string; message: string }>;
  transactionSync?: {
    categoriesUpdated: number;
    displayUpdated: number;
    tagsRefreshed: number;
  };
}


/** An icon in the Kedil Planner's own library (Planner API, not kedil_be). */
export interface PlannerIcon {
  slug: string;
  groupTitle: string;
  tags: string[];
  format?: 'svg' | 'png';
  svg?: string;
  png?: string;
  updatedAt: string;
}

export type PlannerIconInput = {
  slug: string;
  groupTitle: string;
  tags: string[];
  svg?: string;
  png?: string;
};

export type UpiReviewStatus = 'open' | 'fixed' | 'kept' | 'undone' | 'cleared';

/** A UPI ID that looks saved on the wrong shop. */
export interface UpiReview {
  id: string;
  upiId: string;
  shopName: string;
  bankName: string | null;
  isPerson: boolean;
  ruleLabel: string;
  judgedByAi: boolean;
  /** move: gets its own record. remove: many shops share it, so nobody gets it. */
  action: 'move' | 'remove';
  confidence: number;
  reason: string;
  payments: number;
  users: number;
  status: UpiReviewStatus;
  fixedAlone: boolean;
  paymentsFixed: number;
  decidedAt: string | null;
  disputedAt: string | null;
}

export interface UpiRuleTrust {
  key: string;
  label: string;
  answers: number;
  right: number;
  fixesAlone: boolean;
}

export type UpiReviewView = 'open' | 'history';

export interface UpiReviewList {
  items: UpiReview[];
  openCount: number;
  rules: UpiRuleTrust[];
  trust: { minAnswers: number; minRight: number };
  isRunning: boolean;
  autoFixPaused: boolean;
  lastRunAt: string | null;
  lastError: string | null;
}

export interface UpiAnswerResult {
  done: number;
  paymentsFixed: number;
  errors: Array<{ id: string; message: string }>;
}
