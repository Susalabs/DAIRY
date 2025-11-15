// PurchaseInvoice.tsx
import { useRef, useState } from "react";
import { Modal, Button, message } from "antd";
import { DownloadOutlined, FileTextOutlined } from "@ant-design/icons";
import type { PurchaseOrder } from "../services/purchaseService";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import dayjs from "dayjs";

interface PurchaseInvoiceProps {
  order: PurchaseOrder;
  open: boolean;
  onClose: () => void;
}

export default function PurchaseInvoice({ order, open, onClose }: PurchaseInvoiceProps) {
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [api, contextHolder] = message.useMessage();

  const formatDate = (date: string) => dayjs(date).format("DD MMM YYYY");
  const invoiceNumber = `PINV-${order.orderNumber}`;
  const invoiceDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  // inline computed styles into clone
  const createInlineClone = (node: HTMLElement) => {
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

    clone.style.background = window.getComputedStyle(node).background || "#ffffff";
    clone.style.boxSizing = "border-box";
    return clone;
  };


  const generatePDF = async () => {
    if (!invoiceRef.current) return;
    setGeneratingPDF(true);

    try {
      // tweak these to control final size
      const fontScalePercent = 0.78; // lower = smaller fonts (try 0.72 if still too big)
      const captureDpiScale = 2; // 2 is fine; higher makes bigger canvas
      const pdfMarginMM = 10; // small margin

      // create clone and inline styles
      const node = invoiceRef.current!;
      const clone = createInlineClone(node);

      // apply global scale (smaller fonts) and aggressively reduce padding/margins
      clone.style.transformOrigin = "top left";
      clone.style.fontSize = `${fontScalePercent * 100}%`;

      // reduce root padding if present
      const rootPadMatch = (clone.style.padding || "").match(/^([\d.]+)px/);
      if (rootPadMatch) {
        const p = Math.max(6, Math.round(parseFloat(rootPadMatch[1]) * 0.6));
        clone.style.padding = `${p}px`;
      } else {
        clone.style.padding = "8px";
      }

      // tighten common large blocks in clone
      clone.querySelectorAll<HTMLElement>("div, section, article, p").forEach((el) => {
        // reduce big paddings
        const cs = el.style;
        ["padding", "paddingTop", "paddingBottom"].forEach((k) => {
          const v = (cs as any)[k];
          if (v && v.endsWith("px")) {
            const n = parseFloat(v.replace("px", ""));
            if (n > 12) (cs as any)[k] = `${Math.round(n * 0.6)}px`;
          }
        });
        // reduce margins
        ["margin", "marginTop", "marginBottom"].forEach((k) => {
          const v = (cs as any)[k];
          if (v && v.endsWith("px")) {
            const n = parseFloat(v.replace("px", ""));
            if (n > 12) (cs as any)[k] = `${Math.round(n * 0.6)}px`;
          }
        });
      });

      // replace logo if present to public /logo.jpeg and size smaller
      const imgInClone = clone.querySelector("img");
      if (imgInClone) {
        (imgInClone as HTMLImageElement).src = "/logo.jpeg";
        (imgInClone as HTMLImageElement).style.width = "56px";
        (imgInClone as HTMLImageElement).style.height = "56px";
        (imgInClone as HTMLImageElement).style.marginRight = "8px";
        (imgInClone as HTMLImageElement).style.borderRadius = "6px";
      }

      // reduce header/title sizes
      const h1 = clone.querySelector("h1");
      if (h1) {
        (h1 as HTMLElement).style.fontSize = "20px";
        (h1 as HTMLElement).style.lineHeight = "1.05";
        (h1 as HTMLElement).style.marginBottom = "4px";
      }
      // subtitle/paragrahs
      clone.querySelectorAll("p").forEach((p, idx) => {
        const el = p as HTMLElement;
        if (idx === 0) {
          el.style.fontSize = "12px";
        } else {
          el.style.fontSize = el.style.fontSize || "11px";
        }
        el.style.margin = el.style.margin || "2px 0";
      });

      // reduce table paddings and font sizes
      clone.querySelectorAll<HTMLElement>("[style]").forEach((el) => {
        const s = el.style;
        // if table cell-like padding exists, shrink it
        if (s.padding && s.padding.endsWith("px")) {
          const n = parseFloat(s.padding.replace("px", ""));
          if (n > 8) s.padding = `${Math.max(4, Math.round(n * 0.6))}px`;
        }
        // small font sizes for table rows
        if (s.fontSize && s.fontSize.endsWith("px")) {
          const n = parseFloat(s.fontSize.replace("px", ""));
          s.fontSize = `${Math.max(9, Math.round(n * fontScalePercent))}px`;
        }
      });

      // place clone off-screen with narrower width so layout wraps compactly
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

      await new Promise((res) => setTimeout(res, 80));

      // capture canvas
      const canvas = await html2canvas(clone, {
        scale: captureDpiScale,
        useCORS: true,
        logging: false,
        allowTaint: false,
        backgroundColor: null,
        windowWidth: scaledWidthPx,
        windowHeight: Math.max(400, Math.round(originalRect.height * fontScalePercent)),
      });

      try {
        document.body.removeChild(wrapper);
      } catch (e) {}

      if (!canvas) throw new Error("Failed to capture canvas");

      // Prepare PDF and scale to single A4 page if needed
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const a4WidthMM = 210;
      const a4HeightMM = 297;
      const contentWidthMM = a4WidthMM - pdfMarginMM * 2;
      const contentHeightMM = a4HeightMM - pdfMarginMM * 2;

      const imgWidthPx = canvas.width;
      const imgHeightPx = canvas.height;
      const pxPerMm = imgWidthPx / contentWidthMM;
      const imgHeightMM = imgHeightPx / pxPerMm;

      const imgData = canvas.toDataURL("image/png");

      if (imgHeightMM <= contentHeightMM) {
        // fits single page (draw at full width)
        pdf.addImage(imgData, "PNG", pdfMarginMM, pdfMarginMM, contentWidthMM, imgHeightMM);
      } else {
        // scale uniformly to fit single page height
        const scaleToOnePage = contentHeightMM / imgHeightMM;
        const scaledWidthMM = contentWidthMM * scaleToOnePage;
        const scaledHeightMM = contentHeightMM;
        const offsetX = pdfMarginMM + (contentWidthMM - scaledWidthMM) / 2;
        const offsetY = pdfMarginMM;
        pdf.addImage(imgData, "PNG", offsetX, offsetY, scaledWidthMM, scaledHeightMM);
      }

      // Save file
      const fileName = `Purchase_Invoice_${order.orderNumber}.pdf`;
      pdf.save(fileName);

      api.success("Purchase invoice downloaded successfully!");
    } catch (err) {
      console.error("Error generating PDF:", err);
      api.error("Failed to generate PDF");
    } finally {
      setGeneratingPDF(false);
    }
  };

  return (
    <Modal
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <FileTextOutlined style={{ color: "#dc2626" }} />
          <span>Generate Purchase Invoice - {order.orderNumber}</span>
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
          style={{ backgroundColor: "#dc2626", borderColor: "#dc2626" }}
        >
          Download PDF
        </Button>,
      ]}
      width={800}
      style={{ top: 20 }}
    >
      {contextHolder}

      {/* Invoice Preview */}
      <div
        ref={invoiceRef}
        style={{
          backgroundColor: "white",
          padding: "18px",
          border: "1px solid #e6e6e6",
          fontFamily: "Arial, sans-serif",
          color: "#333",
          position: "relative",
          boxSizing: "border-box",
          maxWidth: "700px",
          margin: "0 auto",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "12px" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <img
              src="/logo.jpeg"
              alt="Suvan Dairy Logo"
              style={{ width: "56px", height: "56px", borderRadius: "6px", marginRight: "8px", objectFit: "cover" }}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = "none";
              }}
            />
            <div>
              <h1 style={{ margin: "0 0 4px 0", fontSize: "20px", fontWeight: 700, color: "#1e40af" }}>
                Suvan Dairy Farm
              </h1>
              <p style={{ margin: 0, fontSize: "12px", color: "#6b7280", fontWeight: 600 }}>
                Fresh Milk & Dairy Products
              </p>
              <div style={{ marginTop: "6px", fontSize: "11px", color: "#9ca3af" }}>
                Contact: +91 9876543210 | Email: info@suvandairy.com
              </div>
            </div>
          </div>

          <div style={{ textAlign: "right", fontSize: "11px" }}>
            <div style={{ fontWeight: 700, fontSize: "13px" }}>Invoice</div>
            <div style={{ marginTop: "6px" }}>No: <strong>{invoiceNumber}</strong></div>
            <div style={{ marginTop: "4px" }}>{invoiceDate}</div>
            <div style={{ marginTop: "4px" }}>{order.orderNumber}</div>
          </div>
        </div>

        {/* Invoice Details */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "10px" }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: "12px", color: "#1e40af", marginBottom: "6px" }}>From:</div>
            <div style={{ padding: "8px", backgroundColor: "#f0f7ff", borderRadius: "6px", fontSize: "11px" }}>
              <div style={{ fontWeight: 700 }}>Suvan Dairy Farm</div>
              <div>123 Dairy Street</div>
              <div>Milk Colony, Mumbai</div>
              <div>Maharashtra - 400001</div>
              <div>GSTIN: 27ABCDE1234F1Z5</div>
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: "12px", color: "#166534", marginBottom: "6px" }}>Vendor:</div>
            <div style={{ padding: "8px", backgroundColor: "#eefcf3", borderRadius: "6px", fontSize: "11px" }}>
              <div style={{ fontWeight: 700 }}>{order.vendor.name}</div>
              <div>Mobile: {order.vendor.mobile}</div>
              {order.vendor.address && <div>Address: {order.vendor.address}</div>}
              {order.vendor.vendorType && <div>Type: {order.vendor.vendorType}</div>}
            </div>
          </div>
        </div>

        {/* Invoice Table */}
        <div style={{ marginBottom: "10px" }}>
          <div style={{ border: "1px solid #e6e6e6", borderRadius: "6px", overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr 1fr", backgroundColor: "#f7f7f8", padding: "8px", fontWeight: 700, borderBottom: "1px solid #e6e6e6", fontSize: "12px" }}>
              <div>Item Description</div>
              <div style={{ textAlign: "center" }}>Quantity</div>
              <div style={{ textAlign: "center" }}>Unit</div>
              <div style={{ textAlign: "center" }}>Rate (₹)</div>
              <div style={{ textAlign: "right" }}>Amount (₹)</div>
            </div>

            {order.items?.map((item, index) => (
              <div key={index} style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr 1fr", padding: "8px", borderBottom: "1px solid #f1f1f1", fontSize: "11px" }}>
                <div>{item.item.name}</div>
                <div style={{ textAlign: "center" }}>{item.quantity}</div>
                <div style={{ textAlign: "center" }}>{item.unit}</div>
                <div style={{ textAlign: "center" }}>₹{item.rate.toFixed(2)}</div>
                <div style={{ textAlign: "right", fontWeight: 700 }}>₹{(item.quantity * item.rate).toFixed(2)}</div>
              </div>
            ))}

            <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 1fr 1fr 1fr", padding: "8px", backgroundColor: "#fafafa", fontWeight: 700 }}>
              <div style={{ gridColumn: "span 4", textAlign: "right", fontSize: "12px" }}>Total Amount:</div>
              <div style={{ textAlign: "right", color: "#16a34a", fontSize: "12px" }}>₹{order.totalAmount.toFixed(2)}</div>
            </div>
          </div>
        </div>

        {/* Summary + Payment */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "8px" }}>
          <div style={{ padding: "8px", backgroundColor: "#fff6e6", borderRadius: "6px", fontSize: "11px" }}>
            <div style={{ fontWeight: 700, color: "#92400e", marginBottom: "6px" }}>Order Summary:</div>
            <div style={{ fontSize: "11px", lineHeight: 1.3 }}>
              <div>• Total Items: {order.items?.length || 0}</div>
              <div>• Total Quantity: {order.totalQuantity} kg</div>
              <div>• Order Status: {order.status}</div>
              {order.deliveryDate && <div>• Delivery Date: {formatDate(order.deliveryDate)}</div>}
            </div>
          </div>

          <div style={{ padding: "8px", backgroundColor: "#eef6ff", borderRadius: "6px", fontSize: "11px" }}>
            <div style={{ fontWeight: 700, color: "#1e40af", marginBottom: "6px" }}>Payment Terms:</div>
            <div style={{ fontSize: "11px", lineHeight: 1.3 }}>
              <div>• Payment Due: Within 15 days</div>
              <div>• Mode: Bank Transfer/Cash</div>
              <div>• GST: Included in amount</div>
            </div>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div style={{ padding: "8px", backgroundColor: "#f7f7f7", borderRadius: "6px", marginBottom: "8px", fontSize: "11px" }}>
            <div style={{ fontWeight: 700, marginBottom: "6px" }}>Notes:</div>
            <div>{order.notes}</div>
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: "8px", borderTop: "1px solid #f1f1f1", paddingTop: "8px", textAlign: "center", fontSize: "11px", color: "#6b7280" }}>
          <div style={{ fontWeight: 600 }}>Thank you for your business!</div>
          <div style={{ marginTop: "6px" }}>For any queries, contact: +91 9876543210 | Email: billing@suvandairy.com</div>
          <div style={{ marginTop: "6px", fontSize: "10px", color: "#9ca3af" }}>
            This is a computer-generated invoice. No signature required.
          </div>
        </div>

        {/* Watermark (tiny) */}
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%) rotate(45deg)", opacity: 0.03, pointerEvents: "none" }}>
          <div style={{ fontSize: "34px", fontWeight: 700, color: "#d1d5db" }}>SUVAN DAIRY</div>
        </div>
      </div>

      {/* Print Instructions */}
      <div style={{ marginTop: "12px", padding: "12px", backgroundColor: "#eef6ff", borderRadius: "6px" }}>
        <p style={{ margin: 0, fontSize: "12px", color: "#1e40af" }}>
          💡 <strong>Note:</strong> Click "Download PDF" to generate and download the purchase invoice in A4 format.
        </p>
      </div>
    </Modal>
  );
}
