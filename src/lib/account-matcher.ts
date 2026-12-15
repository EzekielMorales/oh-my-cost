import type { AccountProfile, ClassificationResult, ParsedSlip } from "./types";

const THAI_AND_ENG_PREFIXES = [
  "นางสาว",
  "น.ส.",
  "นส.",
  "เด็กหญิง",
  "ด.ญ.",
  "เด็กชาย",
  "ด.ช.",
  "นาย",
  "นาง",
  "คุณ",
  "mr.",
  "mrs.",
  "ms.",
  "miss",
  "mr",
  "mrs",
  "ms",
  "khun",
];

/**
 * Normalizes a person/account name by lowercasing, stripping common Thai/English
 * honorifics/prefixes, and collapsing whitespace.
 */
export function normalizeAccountName(raw: string): string {
  let normalized = raw.trim().toLowerCase().replace(/\s+/g, " ");

  for (const prefix of THAI_AND_ENG_PREFIXES) {
    const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`^${escaped}\\s*`, "i");
    if (regex.test(normalized)) {
      normalized = normalized.replace(regex, "").trim();
      break;
    }
  }

  return normalized.replace(/\s+/g, " ");
}

/**
 * Extracts only digits from an account/PromptPay string (e.g. "xxx-x-x1234-x" -> "1234").
 */
export function extractDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

/**
 * Parses comma-separated or JSON-array environment/form values into a trimmed string array.
 */
export function parseListInput(raw: string | undefined | null): string[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => String(item).trim())
          .filter(Boolean);
      }
    } catch {
      // Fallback to comma-separated parsing below
    }
  }

  return trimmed
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Computes Levenshtein edit distance between two strings for fuzzy Thai/Eng OCR matching.
 */
function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);

  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function isFuzzyNameMatch(receiver: string, mine: string): boolean {
  const maxLen = Math.max(receiver.length, mine.length);
  if (maxLen < 6) return false;
  const distance = levenshteinDistance(receiver, mine);
  const similarity = 1 - distance / maxLen;
  return distance <= 2 && similarity >= 0.82;
}

/**
 * Classifies a parsed slip as `deposit_to_me` if receiver name or account suffix
 * matches the user's configured profile; otherwise `friend_expense`.
 */
export function classifySlip(
  parsed: ParsedSlip,
  profile: AccountProfile,
): ClassificationResult {
  const receiverDigits = parsed.receiver_account
    ? extractDigits(parsed.receiver_account)
    : "";

  for (const rawSuffix of profile.accountSuffixes) {
    const suffixDigits = extractDigits(rawSuffix);
    if (suffixDigits.length < 3 || !receiverDigits) continue;

    if (
      receiverDigits.endsWith(suffixDigits) ||
      (suffixDigits.length >= 4 && receiverDigits.includes(suffixDigits))
    ) {
      return {
        transactionType: "deposit_to_me",
        label: "เงินฝากคุณ",
        matchedBy: `เลขบัญชีตรงกับ "${suffixDigits}"`,
      };
    }
  }

  const normalizedReceiver = parsed.receiver_name
    ? normalizeAccountName(parsed.receiver_name)
    : "";

  if (normalizedReceiver) {
    for (const rawName of profile.names) {
      const normalizedMine = normalizeAccountName(rawName);
      if (!normalizedMine) continue;

      if (
        normalizedReceiver === normalizedMine ||
        normalizedReceiver.includes(normalizedMine) ||
        normalizedMine.includes(normalizedReceiver)
      ) {
        return {
          transactionType: "deposit_to_me",
          label: "เงินฝากคุณ",
          matchedBy: `ชื่อผู้รับตรงกับ "${rawName}"`,
        };
      }

      if (isFuzzyNameMatch(normalizedReceiver, normalizedMine)) {
        return {
          transactionType: "deposit_to_me",
          label: "เงินฝากคุณ",
          matchedBy: `ชื่อผู้รับใกล้เคียง "${rawName}"`,
        };
      }
    }
  }

  return {
    transactionType: "friend_expense",
    label: "รายจ่ายเพื่อน",
    matchedBy: null,
  };
}
