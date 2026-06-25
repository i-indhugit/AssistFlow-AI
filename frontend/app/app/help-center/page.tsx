"use client";

import React from "react";
import KnowledgeHub from "@/components/KnowledgeHub";
import { useRouter } from "next/navigation";

export default function CustomerHelpCenterPage() {
  const router = useRouter();

  const handleNavigateToChat = (query: string) => {
    localStorage.setItem("pendingPrompt", query);
    router.push("/app/chat");
  };

  return (
    <div className="h-full">
      <KnowledgeHub onNavigateToChat={handleNavigateToChat} />
    </div>
  );
}
