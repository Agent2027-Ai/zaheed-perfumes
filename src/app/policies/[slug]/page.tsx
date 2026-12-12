import Link from "next/link";
import { notFound } from "next/navigation";

const POLICIES: Record<string, { title: string; updated: string; sections: { h: string; p: string }[] }> = {
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      {
        h: "Information We Collect",
        p: "When you place an order or create an account with Zaheed Perfumes, we collect your name, phone number, email address, and shipping address solely to process and deliver your fragrances.",
      },
      {
        h: "Payment Security",
        p: "All online payments are processed securely via Razorpay (PCI-DSS compliant). Zaheed Perfumes never stores your credit/debit card numbers or UPI PINs on our servers.",
      },
      {
        h: "Contact Us",
        p: "For any privacy questions, email zaheedperfumes@gmail.com or call +91 86938 23006 (Jogeshwari East, Mumbai 400060).",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "December 2026",
    sections: [
      {
        h: "Orders & Pricing",
        p: "All prices are listed in Indian Rupees (INR ₹) inclusive of applicable taxes. Orders are confirmed upon successful prepaid Razorpay payment verification.",
      },
      {
        h: "Authenticity",
        p: "Every bottle sold on zaheedperfumes.com is an authentic Zaheed Perfumes formulation dispatched directly from our Mumbai boutique.",
      },
    ],
  },
  shipping: {
    title: "Shipping Policy",
    updated: "December 2026",
    sections: [
      {
        h: "Dispatch & Delivery Timelines",
        p: "Orders are dispatched within 24 business hours from Mumbai. Mumbai orders typically arrive in 1 to 2 business days; Pan India orders arrive in 3 to 5 business days.",
      },
      {
        h: "Shipping Charges",
        p: "Complimentary insured shipping on all orders of ₹499 and above. A flat ₹49 shipping fee applies to orders below ₹499.",
      },
    ],
  },
  refund: {
    title: "Refund & Cancellation Policy",
    updated: "December 2026",
    sections: [
      {
        h: "Damaged or Incorrect Items",
        p: "Due to hygiene and safety standards for personal fragrances, opened bottles cannot be returned. However, if your parcel arrives damaged, leaked, or incorrect, share an unboxing video within 48 hours of delivery on WhatsApp (+91 86938 23006) for an immediate free replacement or full refund.",
      },
      {
        h: "Order Cancellation",
        p: "Orders can be cancelled before dispatch by contacting +91 86938 23006 or zaheedperfumes@gmail.com. Approved refunds are processed back to your original Razorpay payment method within 5 to 7 business days.",
      },
    ],
  },
};

export default async function PolicyPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Link href="/" className="text-xs uppercase tracking-widest underline" style={{ color: "var(--gold)" }}>
        ← Back to Store
      </Link>
      <h1 className="mt-4 font-serif text-4xl gold-text">{policy.title}</h1>
      <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
        Zaheed Perfumes • Last Updated: {policy.updated}
      </p>

      <div className="lux-card mt-8 space-y-6 p-6 sm:p-8">
        {policy.sections.map((s) => (
          <div key={s.h}>
            <h2 className="font-serif text-2xl" style={{ color: "var(--gold)" }}>
              {s.h}
            </h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {s.p}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
