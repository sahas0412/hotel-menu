/**
 * @file components/admin/QrLinksPanel.tsx
 * @description Generates copyable guest menu links and printable table QR codes
 *              directly inside the Management Panel.
 */

"use client";

import { useState, useEffect } from "react";
import QRCode from "qrcode";
import { QrCode, Copy, Check, Download, ExternalLink, Sparkles } from "lucide-react";
import { useBranding } from "@/context/BrandingContext";
import { Button } from "@/components/ui/Button";

export function QrLinksPanel() {
  const { branding } = useBranding();
  const [origin, setOrigin] = useState("");
  const [tableNumber, setTableNumber] = useState("1");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const baseMenuUrl = origin ? `${origin}/menu` : "/menu";
  const tableMenuUrl = tableNumber.trim()
    ? `${baseMenuUrl}?table=${encodeURIComponent(tableNumber.trim())}`
    : baseMenuUrl;

  useEffect(() => {
    if (!origin) return;
    QRCode.toDataURL(tableMenuUrl, {
      width: 520,
      margin: 2,
      color: {
        dark: "#1C1C1E",
        light: "#FFFFFF",
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [origin, tableMenuUrl]);

  const copyUrl = async (url: string, key: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard blocked fallback
    }
  };

  const downloadPrintableCard = async () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = "#FAF8F4";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer gold border
    ctx.strokeStyle = branding.primaryColor || "#C9A96E";
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

    // Hotel Title
    ctx.fillStyle = "#1C1C1E";
    ctx.font = "bold 36px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(branding.hotelName, canvas.width / 2, 110);

    // Subtitle
    ctx.fillStyle = "#6B7280";
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillText("SCAN FOR DIGITAL MENU", canvas.width / 2, 150);

    // Draw QR
    const qrImg = new window.Image();
    await new Promise<void>((resolve) => {
      qrImg.onload = () => resolve();
      qrImg.src = qrDataUrl;
    });
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(135, 195, 450, 450);
    ctx.drawImage(qrImg, 155, 215, 410, 410);

    // Table badge
    const label = tableNumber.trim()
      ? `${branding.tablePrefix} ${tableNumber.trim()}`
      : "General Menu";
    ctx.fillStyle = "#1C1C1E";
    ctx.fillRect(210, 700, 300, 64);
    ctx.fillStyle = branding.primaryColor || "#C9A96E";
    ctx.font = "bold 26px system-ui, sans-serif";
    ctx.fillText(label.toUpperCase(), canvas.width / 2, 741);

    // Footer tagline
    ctx.fillStyle = "#6B7280";
    ctx.font = "italic 18px Georgia, serif";
    ctx.fillText(branding.tagline, canvas.width / 2, 830);

    const link = document.createElement("a");
    link.download = `menu-qr-${tableNumber.trim() || "general"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Left: Links & Table Selector */}
      <div className="lg:col-span-3 space-y-5">
        <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-gold" />
            <h3 className="font-body font-semibold text-sm text-brand-charcoal">
              Separate Guest Menu Links
            </h3>
          </div>
          <p className="font-body text-xs text-brand-slate leading-relaxed">
            Customers who open or scan these links only see your Guest Menu Card and
            cannot access or edit anything in the Management Panel.
          </p>

          {/* Main Menu URL */}
          <div className="space-y-1.5">
            <label className="text-xs font-body font-medium text-brand-slate">
              Master Guest Menu URL
            </label>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={baseMenuUrl}
                className="flex-1 border border-brand-ivory-muted rounded-xl px-3.5 py-2.5 text-xs font-mono text-brand-charcoal bg-brand-ivory/40"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyUrl(baseMenuUrl, "master")}
              >
                {copiedKey === "master" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </Button>
              <a
                href={baseMenuUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand-charcoal text-brand-ivory text-xs font-body font-medium hover:bg-brand-charcoal-light transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-brand-gold" />
                Open
              </a>
            </div>
          </div>

          {/* Table-specific QR URL */}
          <div className="pt-3 border-t border-brand-ivory-muted space-y-3">
            <label className="block text-xs font-body font-medium text-brand-charcoal">
              Generate Table-Specific QR Link ({branding.tablePrefix})
            </label>
            <div className="flex items-center gap-3 flex-wrap">
              <input
                type="text"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="e.g. 12 or VIP-1"
                className="w-40 border border-brand-ivory-muted rounded-xl px-3.5 py-2.5 text-sm font-body text-brand-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold"
              />
              <div className="flex flex-wrap gap-1.5">
                {["1", "2", "5", "10", "VIP-1"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTableNumber(preset)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-body border border-brand-ivory-muted bg-brand-ivory/50 hover:border-brand-gold text-brand-charcoal transition-colors"
                  >
                    {branding.tablePrefix} {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                readOnly
                value={tableMenuUrl}
                className="flex-1 border border-brand-ivory-muted rounded-xl px-3.5 py-2.5 text-xs font-mono text-brand-charcoal bg-brand-ivory/40"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyUrl(tableMenuUrl, "table")}
              >
                {copiedKey === "table" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Printable QR Card Preview */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl border border-brand-ivory-muted shadow-card p-6 flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-2 text-xs font-body font-semibold uppercase tracking-wider text-brand-slate">
            <QrCode className="w-4 h-4 text-brand-gold-dark" />
            Table QR Card Preview
          </div>

          <div className="w-full max-w-[260px] bg-brand-ivory rounded-2xl border-2 p-5 space-y-3" style={{ borderColor: branding.primaryColor || "#C9A96E" }}>
            <p className="font-display text-sm text-brand-charcoal truncate">
              {branding.hotelName}
            </p>
            <div className="bg-white p-3 rounded-xl shadow-sm inline-block">
              {qrDataUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${tableMenuUrl}`}
                  className="w-40 h-40"
                />
              ) : (
                <div className="w-40 h-40 flex items-center justify-center text-xs text-brand-slate">
                  Generating QR...
                </div>
              )}
            </div>
            <div className="bg-brand-charcoal text-brand-gold text-xs font-body font-semibold tracking-wider uppercase py-1.5 px-3 rounded-lg">
              {tableNumber.trim()
                ? `${branding.tablePrefix} ${tableNumber.trim()}`
                : "Digital Menu"}
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={downloadPrintableCard}
            disabled={!qrDataUrl}
            className="w-full max-w-[260px]"
          >
            <Download className="w-4 h-4" />
            Download Printable QR Card
          </Button>
        </div>
      </div>
    </div>
  );
}
