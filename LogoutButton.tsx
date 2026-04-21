"use client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  async function onClick() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
    router.push("/");
  }
  return (
    <button onClick={onClick} className="btn-ghost text-sm">
      Log out
    </button>
  );
}
