import Home from "@/components/Home";
import { catalog } from "@/content/catalog";
export const revalidate = 60;
export default async function Page() {
  return <Home data={await catalog()} />;
}
