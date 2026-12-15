import { SlipTester } from "@/components/SlipTester";

export default function HomePage() {
  const defaultNames =
    process.env.MY_ACCOUNT_NAMES ?? "สมชาย ใจดี, SOMCHAI JAIDEE";
  const defaultSuffixes = process.env.MY_ACCOUNT_SUFFIXES ?? "1234, 5678";

  return (
    <SlipTester
      defaultNames={defaultNames}
      defaultSuffixes={defaultSuffixes}
    />
  );
}
