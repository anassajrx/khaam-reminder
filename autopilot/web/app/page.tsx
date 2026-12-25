import { isAuthed } from "@/lib/auth";
import Dashboard from "./dashboard";
import Login from "./login";

export const dynamic = "force-dynamic";
export default async function Page() {
  return (await isAuthed()) ? <Dashboard /> : <Login ready={!!process.env.APP_PASSWORD && !!process.env.APP_SECRET} />;
}
