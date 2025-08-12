"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ToggleLockButton({ internshipId, initialIsOpen }:{
  internshipId: string; initialIsOpen: boolean;
}) {
  const [isOpen, setIsOpen] = useState(initialIsOpen);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function toggle() {
    setLoading(true);
    const res = await fetch(`/api/internships/${internshipId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOpen: !isOpen }),
    });
    setLoading(false);
    if (res.ok) {
      setIsOpen(!isOpen);
      router.refresh();
    } else {
      alert("Failed to update status");
    }
  }

  return (
    <button onClick={toggle} disabled={loading}
      className={`px-3 py-1 rounded text-sm ${isOpen ? "bg-yellow-600" : "bg-green-700"} text-white`}>
      {loading ? "Saving…" : isOpen ? "Lock Applications" : "Unlock Applications"}
    </button>
  );
}
