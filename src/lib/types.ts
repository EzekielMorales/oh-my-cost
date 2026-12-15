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
