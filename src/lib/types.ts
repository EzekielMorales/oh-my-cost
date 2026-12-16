export type TransactionType = "deposit_to_me" | "friend_expense";

export const SLIP_CATEGORIES = [
  "อาหารและเครื่องดื่ม",
  "ช้อปปิ้ง",
  "เดินทาง",
  "บิลและสาธารณูปโภค",
  "โอนเงิน / ฝากเงิน",
  "บันเทิง",
  "สุขภาพ",
  "อื่นๆ",
] as const;

export type SlipCategory = (typeof SLIP_CATEGORIES)[number];

export interface ParsedSlip {
  is_slip: boolean;
  date: string | null;
  time: string | null;
  amount: number | null;
  sender_name: string | null;
  sender_bank: string | null;
  receiver_name: string | null;
  receiver_account: string | null;
  receiver_bank: string | null;
  memo: string | null;
  suggested_category: SlipCategory;
  confidence_note: string | null;
}

export interface AccountProfile {
  names: string[];
  accountSuffixes: string[];
}

export interface ClassificationResult {
  transactionType: TransactionType;
  label: string;
  matchedBy: string | null;
}

export interface ParseSlipResponse {
  parsed: ParsedSlip;
  classification: ClassificationResult;
}

export interface MyAccountRow {
  id: string;
  label: string;
  account_name: string;
  account_suffix: string | null;
  created_at: string;
}

export interface TransactionRow {
  id: string;
  created_at: string;
  tx_date: string | null;
  tx_time: string | null;
  amount: number;
  transaction_type: TransactionType;
  category: string;
  sender_name: string | null;
  sender_bank: string | null;
  receiver_name: string | null;
  receiver_account: string | null;
  receiver_bank: string | null;
  memo: string | null;
  caption: string | null;
  confidence_note: string | null;
  matched_by: string | null;
  slip_image_path: string | null;
  slip_image_url: string | null;
  source: string;
}

export interface DashboardSummary {
  totalDeposit: number;
  totalExpense: number;
  netBalance: number;
  depositCount: number;
  expenseCount: number;
}
