export interface OrderEmailPayload {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalAmount: number;
  items: { productName: string; variantName: string; quantity: number; unitPrice: number }[];
  giftWrap?: boolean;
  giftMessage?: string | null;
}

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Zaheed Perfumes <orders@zaheedperfumes.com>";

  if (!apiKey) {
    console.log(`[Email Preview] To: ${to} | Subject: ${subject}`);
    return { sent: false, mode: "preview" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });
    return { sent: res.ok, mode: "resend" };
  } catch (err) {
    console.error("Email send failed:", err);
    return { sent: false, mode: "error" };
  }
}

export async function sendOrderConfirmationEmail(order: OrderEmailPayload) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #26231D;">${i.productName} (${i.variantName}) × ${i.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #26231D;text-align:right;">₹${i.unitPrice * i.quantity}</td></tr>`
    )
    .join("");

  const html = `
    <div style="background:#08080A;color:#F5EFE2;padding:32px;font-family:Georgia,serif;max-width:600px;margin:0 auto;border:1px solid #D4AF37;">
      <h1 style="color:#D4AF37;margin:0 0 8px;">ZAHEED PERFUMES</h1>
      <p style="color:#A99F8C;font-size:13px;margin:0 0 24px;">Order Confirmed • ${order.orderNumber}</p>
      <p>Dear ${order.customerName},</p>
      <p>Thank you for your order with Zaheed Perfumes Mumbai. Your fragrances are being prepared for dispatch.</p>
      <table style="width:100%;border-collapse:collapse;margin:20px 0;font-size:14px;">${rows}</table>
      ${order.giftWrap ? `<p style="color:#D4AF37;">✦ Royal Gold Gift Wrap included${order.giftMessage ? `: "${order.giftMessage}"` : ""}</p>` : ""}
      <p style="font-size:18px;color:#D4AF37;"><strong>Total Paid: ₹${order.totalAmount}</strong></p>
      <hr style="border:none;border-top:1px solid #26231D;margin:24px 0;" />
      <p style="font-size:12px;color:#A99F8C;">Jogeshwari East, Mumbai 400060 • +91 86938 23006 • zaheedperfumes@gmail.com</p>
    </div>
  `;

  if (order.customerEmail && !order.customerEmail.includes("guest@")) {
    await sendEmail({
      to: order.customerEmail,
      subject: `Order Confirmed ${order.orderNumber} | Zaheed Perfumes`,
      html,
    });
  }

  // Notify Store Owner
  await sendEmail({
    to: "zaheedperfumes@gmail.com",
    subject: `New Paid Order ${order.orderNumber} (₹${order.totalAmount})`,
    html,
  });
}
