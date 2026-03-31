const formatMoney = (value) => `Rs. ${Number(value || 0).toFixed(2)}`;

const escapeHtml = (value) =>
  String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const buildAddress = (address = {}) =>
  [address.fullName, address.phone, address.street, address.landmark, `${address.city}, ${address.state}`, address.postalCode]
    .filter(Boolean)
    .map(escapeHtml)
    .join("<br />");

const buildInvoiceMarkup = (order) => {
  const createdAt = new Date(order.createdAt).toLocaleString("en-IN");
  const invoiceNumber = `INV-${String(order._id || "").slice(-8).toUpperCase()}`;
  const itemsMarkup = order.items
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.name)}</td>
          <td>${Number(item.quantity)}</td>
          <td>${formatMoney(item.unitPrice)}</td>
          <td>${formatMoney(Number(item.quantity) * Number(item.unitPrice))}</td>
        </tr>
      `,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${invoiceNumber}</title>
    <style>
      body { font-family: Arial, sans-serif; margin: 32px; color: #1e293b; }
      .header, .meta, .totals { display: flex; justify-content: space-between; gap: 24px; }
      .header { align-items: center; margin-bottom: 32px; }
      .brand { font-size: 28px; font-weight: 700; color: #ef4444; }
      .panel { border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px; margin-bottom: 24px; }
      .label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: #64748b; margin-bottom: 8px; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border-bottom: 1px solid #e2e8f0; padding: 12px 0; text-align: left; }
      th { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; }
      .totals { margin-top: 20px; justify-content: flex-end; }
      .totals table { width: 320px; }
      .totals td { padding: 8px 0; border-bottom: none; }
      .grand-total td { font-weight: 700; font-size: 18px; padding-top: 12px; border-top: 1px solid #cbd5e1; }
    </style>
  </head>
  <body>
    <div class="header">
      <div>
        <div class="brand">QuickBite</div>
        <div>Food order invoice</div>
      </div>
      <div>
        <div><strong>${invoiceNumber}</strong></div>
        <div>${createdAt}</div>
      </div>
    </div>

    <div class="meta">
      <div class="panel" style="flex: 1;">
        <div class="label">Restaurant</div>
        <div><strong>${escapeHtml(order.restaurant?.name || "QuickBite Partner")}</strong></div>
        <div style="margin-top: 12px;">Order ID: ${escapeHtml(order._id)}</div>
        <div>Status: ${escapeHtml(order.status?.replaceAll("_", " ") || "placed")}</div>
      </div>
      <div class="panel" style="flex: 1;">
        <div class="label">Delivery Address</div>
        <div>${buildAddress(order.deliveryAddress)}</div>
      </div>
    </div>

    <div class="panel">
      <div class="label">Items</div>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsMarkup}
        </tbody>
      </table>

      <div class="totals">
        <table>
          <tbody>
            <tr><td>Subtotal</td><td>${formatMoney(order.subtotal)}</td></tr>
            <tr><td>Delivery Fee</td><td>${formatMoney(order.deliveryFee)}</td></tr>
            <tr><td>Tax</td><td>${formatMoney(order.taxAmount)}</td></tr>
            <tr><td>Payment</td><td>${escapeHtml(order.paymentMethod?.toUpperCase() || "")} / ${escapeHtml(order.paymentStatus?.toUpperCase() || "")}</td></tr>
            <tr class="grand-total"><td>Grand Total</td><td>${formatMoney(order.totalAmount)}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </body>
</html>`;
};

const downloadInvoice = (order) => {
  const markup = buildInvoiceMarkup(order);
  const blob = new Blob([markup], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `invoice-${String(order._id || "order").slice(-8)}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

export default downloadInvoice;
