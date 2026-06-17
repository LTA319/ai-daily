"use client";

import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";
import { useState } from "react";

export function ScreenshotButton() {
  const [loading, setLoading] = useState(false);

  const handleScreenshot = async () => {
    setLoading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const element = document.getElementById("daily-content");
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#fafaf9",
      });

      const today = new Date().toISOString().slice(0, 10);
      const link = document.createElement("a");
      link.download = `ai-daily-${today}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      console.error("Screenshot failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleScreenshot}
      disabled={loading}
      className="font-serif"
    >
      <Camera className="h-4 w-4 mr-1.5" />
      {loading ? "导出中..." : "截图"}
    </Button>
  );
}
