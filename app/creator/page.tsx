import Studio from "@/components/Studio";
export const metadata = {
  title: "Creator dashboard | CloudCity.ai",
  robots: { index: false, follow: false },
};
export default function Page() {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  return (
    <Studio
      url={url || ""}
      apiKey={key?.startsWith("sb_publishable_") ? key : ""}
    />
  );
}
