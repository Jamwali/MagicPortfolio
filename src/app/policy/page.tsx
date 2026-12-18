import type { Metadata } from "next";
import { Policy } from "@/components/policy/policy";

export const metadata: Metadata = {
  title: "Policy No. IJ-2026-0001",
  description: "Ishaan Jamwal's resume, issued as an insurance policy: declarations, a working quote, a schedule of experience and the fine print.",
};

export default function PolicyPage() {
  return <Policy />;
}
