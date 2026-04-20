import { redirect } from "next/navigation";

export default function Home() {
  // send users to main app
  redirect("/feed");
}