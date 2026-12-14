import { redirect } from "@/i18n/navigation";

export const metadata = {
  title: "Password recovery",
  robots: { index: false, follow: false },
};

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = raw === "de" ? "de" : "uz";

  return redirect({
    href: "/?auth=forgot",
    locale,
  });
}
