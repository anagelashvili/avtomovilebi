import { RootShell, siteMetadata } from "@/components/root-shell";

export const metadata = siteMetadata("ka");

/** The partner panel and the password link from our emails: Georgian only. */
export default function KaLayout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="ka">{children}</RootShell>;
}
