// MonthlyInvoice.tsx
import { useRef, useState } from "react";
import {
  Modal,
  Button,
  Typography,
  message,
} from "antd";
import {
  DownloadOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import type { Customer } from "../services/customerService";
import type { AutoStatus } from "../services/customerService";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const { Text } = Typography;

interface MonthlyInvoiceProps {
  customer: Customer;
  monthData: any;
  autoStatus: AutoStatus;
  open: boolean;
  onClose: () => void;
}

export default function MonthlyInvoice({
  customer,
  monthData,
  autoStatus,
  open,
  onClose,
}: MonthlyInvoiceProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [api, contextHolder] = message.useMessage();

  // -----------------------
  // Helpers for oklch fix
  // -----------------------
  const findOklchUsage = (root: HTMLElement | null) => {
    if (!root) return null;
    const els = [root, ...Array.from(root.querySelectorAll<HTMLElement>("*"))];
    for (const el of els) {
      const cs = window.getComputedStyle(el);
      for (let i = 0; i < cs.length; i++) {
        const prop = cs[i];
        const val = cs.getPropertyValue(prop);
        if (val && val.includes("oklch(")) {
          console.warn("Found oklch in computed styles:", { el, prop, val });
          return { el, prop, val };
        }
      }
    }
    return null;
  };

 // Safer replacement: convert each oklch(...) to the browser-resolved color (rgb/rgba)
// Works only for stylesheets that are accessible (CORS-protected stylesheets will be skipped).
const replaceOklchInStylesheets = () => {
  const oklchRegex = /oklch\([^)]*\)/g;

  // Helper: convert an oklch(...) string to computed color string using a temp element
  const resolveColor = (colorStr: string) => {
    try {
      const temp = document.createElement("div");
      temp.style.position = "fixed";
      temp.style.left = "-99999px";
      temp.style.top = "-99999px";
      temp.style.visibility = "hidden";
      // set the color property — browser will compute it (if supported)
      temp.style.color = colorStr;
      document.body.appendChild(temp);
      const resolved = getComputedStyle(temp).color; // e.g. "rgb(....)" or "rgba(...)"
      document.body.removeChild(temp);
      // If browser couldn't parse it, resolved may be "rgb(0, 0, 0)" — but it's still safer than blind black.
      return resolved || colorStr;
    } catch (e) {
      return colorStr;
    }
  };

  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const cssSheet = sheet as CSSStyleSheet;
      const rules = cssSheet.cssRules;
      if (!rules) continue;
      // we'll gather replacements to avoid messing up rule indices during iteration
      const replacements: Array<{ index: number, newText: string }> = [];

      for (let i = 0; i < rules.length; i++) {
        const r = rules[i] as CSSStyleRule | any;
        if (!r || !r.cssText) continue;
        const matches = Array.from(String(r.cssText).matchAll(oklchRegex));
        if (matches.length === 0) continue;

        let newCssText = r.cssText;
        // For each match, compute resolved color and replace that specific occurrence
        // Use unique replacement for each occurrence to preserve other oklch values
        for (const m of matches) {
          const oklchStr = m[0]; // e.g. "oklch(97.1% 0.013 17.38)"
          const resolved = resolveColor(oklchStr);
          // Replace ONLY the first occurrence of that exact substring in the rule text
          newCssText = newCssText.replace(oklchStr, resolved);
        }

        replacements.push({ index: i, newText: newCssText });
      }

      // Apply replacements (delete+insert in reverse order to keep indices stable)
      for (let k = replacements.length - 1; k >= 0; k--) {
        const { index, newText } = replacements[k];
        try {
          cssSheet.deleteRule(index);
          cssSheet.insertRule(newText, index);
          console.info("Safely replaced oklch in stylesheet:", sheet.href || "inline <style>");
        } catch (innerErr) {
          console.warn("Could not replace rule at index", index, "in", sheet.href, innerErr);
        }
      }
    } catch (e) {
      // Cross-origin stylesheet or inaccessible - skip it
      // console.warn("Cannot access stylesheet (CORS):", (sheet as CSSStyleSheet).href, e);
    }
  }
};

  // -----------------------
  // inline clone helper
  // -----------------------
  const inlineClone = (node: HTMLElement) => {
    const clone = node.cloneNode(true) as HTMLElement;
    const origEls = [node, ...Array.from(node.querySelectorAll<HTMLElement>("*"))];
    const cloneEls = [clone, ...Array.from(clone.querySelectorAll<HTMLElement>("*"))];

    origEls.forEach((origEl, i) => {
      const cloneEl = cloneEls[i];
      if (!cloneEl) return;
      const cs = window.getComputedStyle(origEl);
      for (let j = 0; j < cs.length; j++) {
        const prop = cs[j];
        const val = cs.getPropertyValue(prop);
        cloneEl.style.setProperty(prop, val);
      }
    });

    return clone;
  };

  // -----------------------
  // generatePDF (updated)
  // -----------------------
  const generatePDF = async () => {
    if (!invoiceRef.current) return;

    setGeneratingPDF(true);
    try {
      // ---------- Configuration ----------
      // Raise fontScalePercent to make fonts larger/bolder relative to previous tiny output
      const fontScalePercent = 0.7;   // 0.7 = 70% of original rem sizes (tweak as needed)
      const captureDpiScale = 3;      // 2 or 3 for crispness
      const pdfMarginMM = 8;          // margins in mm
      // -----------------------------------

      // 1) replace modern color tokens best-effort
      replaceOklchInStylesheets();

      // 2) debug check
      const found = findOklchUsage(invoiceRef.current);
      if (found) console.warn("oklch found in computed styles:", found);

      // 3) clone + inline
      const node = invoiceRef.current!;
      const clone = inlineClone(node);

      // 4) Make overall font weight bolder and increase some base sizes:
      //    We apply root font-size scaling and also bump header/table font sizes for readability.
      clone.style.fontSize = `${fontScalePercent * 100}%`;
      clone.style.transformOrigin = "top left";

      // Increase weight and specific sizes: target common elements
      // Header
      const h1 = clone.querySelector("h1");
      if (h1) {
        (h1 as HTMLElement).style.fontSize = "28px";
        (h1 as HTMLElement).style.fontWeight = "700";
        (h1 as HTMLElement).style.marginBottom = "6px";
      }
      // Subtitle / small heading
      const subParas = clone.querySelectorAll("p");
      subParas.forEach((p, idx) => {
        const el = p as HTMLElement;
        // make the top header paragraph larger and bolder
        if (idx === 0) {
          el.style.fontSize = "15px";
          el.style.fontWeight = "600";
        } else {
          // general paragraphs a bit larger
          el.style.fontSize = (el.style.fontSize || "13px");
        }
      });

      // Table header and body adjustments
      const tableHeaders = clone.querySelectorAll("div[style*='fontWeight: 600'], th, .table-header");
      tableHeaders.forEach(th => {
        (th as HTMLElement).style.fontSize = "13px";
        (th as HTMLElement).style.fontWeight = "700";
      });

      // tighten paddings and sizes in cloned tree to reduce whitespace
      clone.querySelectorAll<HTMLElement>('*').forEach(el => {
        // reduce large paddings where present
        const ptop = el.style.paddingTop;
        const pbottom = el.style.paddingBottom;
        if (ptop) el.style.paddingTop = (parseFloat(ptop) > 12 ? "8px" : ptop);
        if (pbottom) el.style.paddingBottom = (parseFloat(pbottom) > 12 ? "8px" : pbottom);
        // tighten margins
        const mt = el.style.marginTop;
        const mb = el.style.marginBottom;
        if (mt && parseFloat(mt) > 12) el.style.marginTop = "8px";
        if (mb && parseFloat(mb) > 12) el.style.marginBottom = "8px";
      });

      // Also scale px-specified font sizes (so inline px fonts shrink/grow by same percentage)
      const allCloneEls = Array.from(clone.querySelectorAll<HTMLElement>("*"));
      allCloneEls.forEach(el => {
        const f = el.style.fontSize;
        if (f) {
          const m = f.match(/^([\d.]+)px$/);
          if (m) {
            const newPx = Math.max(8, Math.round(parseFloat(m[1]) * fontScalePercent));
            el.style.fontSize = `${newPx}px`;
          }
        }
        // strengthen font weight where it's text-heavy (like table amounts)
        const text = el.textContent || "";
        if (text && /₹|\d{2,}/.test(text)) {
          // make numeric/amounts slightly bolder
          const current = el.style.fontWeight || "";
          if (!current || Number(current) < 600) el.style.fontWeight = "600";
        }
      });

      // 5) replace the header logo src to use /logo.jpeg if present (so PDF uses that)
      const imgInClone = clone.querySelector("img");
      if (imgInClone) {
        (imgInClone as HTMLImageElement).src = "/logo.jpeg";
        // size the logo slightly bigger and keep it tight
        (imgInClone as HTMLImageElement).style.width = "72px";
        (imgInClone as HTMLImageElement).style.height = "72px";
        (imgInClone as HTMLImageElement).style.objectFit = "cover";
        (imgInClone as HTMLImageElement).style.marginRight = "10px";
      }

      // 6) Reduce some large container paddings on the clone so overall height reduces
      const rootCloneStyle = (clone as HTMLElement).style;
      // reduce overall padding
      if (rootCloneStyle.padding) {
        // if already using px value, reduce it
        const m = rootCloneStyle.padding.match(/^([\d.]+)px/);
        if (m) {
          const p = Math.max(8, Math.round(parseFloat(m[1]) * 0.6));
          rootCloneStyle.padding = `${p}px`;
        } else {
          rootCloneStyle.padding = "12px";
        }
      } else {
        rootCloneStyle.padding = "12px";
      }

      // 7) Put clone off-screen with adjusted width so layout renders based on scaled fonts
      const originalRect = node.getBoundingClientRect();
      const originalWidthPx = Math.round(originalRect.width || node.clientWidth || 800);
      const scaledWidthPx = Math.max(350, Math.round(originalWidthPx * fontScalePercent));

      const wrapper = document.createElement("div");
      wrapper.style.position = "fixed";
      wrapper.style.left = "-9999px";
      wrapper.style.top = "0";
      wrapper.style.pointerEvents = "none";
      wrapper.style.zIndex = "999999";
      wrapper.style.width = `${scaledWidthPx}px`;
      wrapper.appendChild(clone);
      document.body.appendChild(wrapper);

      // allow fonts/images to load
      await new Promise(res => setTimeout(res, 80));

      // 8) Capture canvas
      const scaledHeightPx = Math.max(200, Math.round(originalRect.height * fontScalePercent));
      const canvas = await html2canvas(clone, {
        scale: captureDpiScale,
        useCORS: true,
        logging: false,
        allowTaint: false,
        windowWidth: scaledWidthPx,
        windowHeight: scaledHeightPx,
      });

      // cleanup clone wrapper
      try { document.body.removeChild(wrapper); } catch (e) {}

      if (!canvas) throw new Error("Failed to capture canvas");

      // 9) Create PDF and fit content to single A4 if possible (or slice if necessary)
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const a4WidthMM = 210;
      const a4HeightMM = 297;
      const contentWidthMM = a4WidthMM - pdfMarginMM * 2;
      const contentHeightMM = a4HeightMM - pdfMarginMM * 2;

      const imgWidthPx = canvas.width;
      const imgHeightPx = canvas.height;

      // compute px per mm
      const pxPerMm = imgWidthPx / contentWidthMM;
      const imgHeightMM = imgHeightPx / pxPerMm;

      if (imgHeightMM <= contentHeightMM) {
        // fits single page
        pdf.addImage(imgData, "PNG", pdfMarginMM, pdfMarginMM, contentWidthMM, imgHeightMM);
      } else {
        // scale down uniformly so whole invoice fits on one page (preferred by you)
        const scaleToOnePage = contentHeightMM / imgHeightMM;
        const scaledWidthMM = contentWidthMM * scaleToOnePage;
        const scaledHeightMM = imgHeightMM * scaleToOnePage;
        const offsetX = pdfMarginMM + (contentWidthMM - scaledWidthMM) / 2;
        const offsetY = pdfMarginMM;
        pdf.addImage(imgData, "PNG", offsetX, offsetY, scaledWidthMM, scaledHeightMM);
      }

      // 10) Save PDF
      const safeName = `${(customer.name || "customer").replace(/\s+/g, "_")}_${monthData.month || "month"}_${monthData.year || "year"}_Invoice.pdf`;
      pdf.save(safeName);

      api.success("Invoice downloaded successfully!");
    } catch (error: any) {
      console.error("Error generating PDF:", error);
      if (String(error).toLowerCase().includes("oklch")) {
        api.error("Failed to generate PDF due to modern CSS color (oklch). Try rebuilding or remove modern color tokens.");
      } else {
        api.error("Failed to generate PDF. Check console for details.");
      }
    } finally {
      setGeneratingPDF(false);
    }
  };

  // Format date for invoice
  const invoiceDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  // Invoice number (you can generate this from your backend)
  const invoiceNumber = `INV-${customer._id?.slice(-6) ?? "000000"}-${(monthData.month ?? "").slice(0, 3).toUpperCase()}-${monthData.year ?? ""}`;

  return (
    <Modal
      title={
        <div className="flex items-center space-x-2">
          <FileTextOutlined className="text-red-500" />
          <span>Generate Invoice - {monthData.month} {monthData.year}</span>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="download"
          type="primary"
          icon={<DownloadOutlined />}
          loading={generatingPDF}
          onClick={generatePDF}
          className="bg-red-600 hover:bg-red-700"
        >
          Download PDF
        </Button>,
      ]}
      width={820}
      style={{ top: 20 }}
    >
      {contextHolder}

      {/* Invoice Preview */}
      <div
        ref={invoiceRef}
        className="bg-white"
        style={{
          fontFamily: "Arial, sans-serif",
          color: "#333",
          position: "relative",
          padding: "16px", // tightened padding
          margin: "0 auto",
          boxSizing: "border-box",
          width: "700px", // fixed preview width for consistent capture
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "12px" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <img
              src="/logo.jpeg"
              alt="Suvan Dairy Logo"
              style={{ width: "72px", height: "72px", borderRadius: "8px", marginRight: "10px", objectFit: "cover" }}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = "none";
              }}
            />
            <div>
              <h1 style={{ margin: "0 0 4px 0", fontSize: "28px", fontWeight: 700, color: "#1e40af" }}>
                Suvan Dairy Farm
              </h1>
              <p style={{ margin: 0, fontSize: "15px", color: "#6b7280", fontWeight: 600 }}>
                Fresh Milk & Dairy Products
              </p>
              <div style={{ marginTop: "6px", fontSize: "13px", color: "#9ca3af" }}>
                Contact: +91 9876543210 | Email: info@suvandairy.com
              </div>
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 700, fontSize: "14px" }}>Invoice</div>
            <div style={{ marginTop: "6px", fontSize: "13px" }}>No: <strong>{invoiceNumber}</strong></div>
            <div style={{ fontSize: "13px", marginTop: "4px" }}>{invoiceDate}</div>
            <div style={{ fontSize: "13px", marginTop: "4px" }}>{monthData.month} {monthData.year}</div>
          </div>
        </div>

        {/* Invoice Details */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: "14px", color: "#1e40af", marginBottom: "6px" }}>From:</div>
            <div style={{ padding: "10px", backgroundColor: "#dbeafe", borderRadius: "6px", fontSize: "13px" }}>
              <div style={{ fontWeight: 700 }}>Suvan Dairy Farm</div>
              <div>123 Dairy Street</div>
              <div>Milk Colony, Mumbai</div>
              <div>Maharashtra - 400001</div>
              <div>GSTIN: 27ABCDE1234F1Z5</div>
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: "14px", color: "#166534", marginBottom: "6px" }}>Bill To:</div>
            <div style={{ padding: "10px", backgroundColor: "#dcfce7", borderRadius: "6px", fontSize: "13px" }}>
              <div style={{ fontWeight: 700 }}>{customer.name}</div>
              <div>Mobile: {customer.mobile}</div>
              {customer.address && <div>Address: {customer.address}</div>}
              {customer.houseNo && <div>House No: {customer.houseNo}</div>}
            </div>
          </div>
        </div>

        {/* Invoice Table */}
        <div style={{ marginBottom: "12px" }}>
          <div style={{ border: "1px solid #d1d5db", borderRadius: "8px", overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", backgroundColor: "#f3f4f6", padding: "8px", fontWeight: 700, borderBottom: "1px solid #d1d5db", fontSize: "13px" }}>
              <div>Description</div>
              <div style={{ textAlign: "center" }}>Quantity</div>
              <div style={{ textAlign: "center" }}>Rate</div>
              <div style={{ textAlign: "center" }}>Days</div>
              <div style={{ textAlign: "right" }}>Amount</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", padding: "8px", borderBottom: "1px solid #e5e7eb", fontSize: "12px" }}>
              <div>Fresh Milk Supply</div>
              <div style={{ textAlign: "center" }}>{monthData.totalLitres} Litres</div>
              <div style={{ textAlign: "center" }}>₹{monthData.ratePerLitre}/L</div>
              <div style={{ textAlign: "center" }}>{monthData.presentDays} days</div>
              <div style={{ textAlign: "right", fontWeight: 700 }}>₹{monthData.totalAmount.toLocaleString()}</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", padding: "8px", backgroundColor: "#f9fafb", fontWeight: 700, fontSize: "13px" }}>
              <div style={{ gridColumn: "span 4", textAlign: "right" }}>Total Amount:</div>
              <div style={{ textAlign: "right", color: "#16a34a" }}>₹{monthData.totalAmount.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Summary + Payment */} 
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "8px" }}>
          <div style={{ padding: "10px", backgroundColor: "#fef3c7", borderRadius: "8px", fontSize: "13px" }}>
            <div style={{ fontWeight: 700, color: "#92400e", marginBottom: "6px" }}>Supply Summary:</div>
            <div style={{ fontSize: "12px", lineHeight: 1.3 }}>
              <div>• Total Days in Month: {monthData.totalDays}</div>
              <div>• Present Days: {monthData.presentDays}</div>
              <div>• Absent Days: {monthData.absentDays}</div>
              <div>• Daily Supply: {autoStatus.morningLitres}L morning + {autoStatus.eveningLitres}L evening</div>
            </div>
          </div>

          <div style={{ padding: "10px", backgroundColor: "#dbeafe", borderRadius: "8px", fontSize: "13px" }}>
            <div style={{ fontWeight: 700, color: "#1e40af", marginBottom: "6px" }}>Payment Terms:</div>
            <div style={{ fontSize: "12px", lineHeight: 1.3 }}>
              <div>• Payment Due: Within 7 days</div>
              <div>• Mode: Cash/Bank Transfer</div>
              <div>• Late Fee: ₹50 per day after due date</div>
            </div>
          </div>
        </div>

        {/* Footer - tightened */}
        <div style={{ marginTop: "12px", borderTop: "1px solid #e5e7eb", paddingTop: "10px", textAlign: "center", fontSize: "12px", color: "#6b7280" }}>
          <div style={{ fontWeight: 600 }}>Thank you for your business!</div>
          <div style={{ marginTop: "6px" }}>For any queries, contact: +91 9876543210 | Email: billing@suvandairy.com</div>
          <div style={{ marginTop: "6px", fontSize: "11px", color: "#9ca3af" }}>
            This is a computer-generated invoice. No signature required.
          </div>
        </div>

        {/* subtle watermark */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%) rotate(45deg)", opacity: 0.06, pointerEvents: "none" }}>
          <div style={{ fontSize: "42px", fontWeight: 700, color: "#d1d5db" }}>
            SUVAN DAIRY
          </div>
        </div>
      </div>

      {/* Print Instructions */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <Text className="text-blue-700 text-sm">
          💡 <strong>Note:</strong> Click "Download PDF" to generate and download the invoice in A4 format.
        </Text>
      </div>
    </Modal>
  );
}
