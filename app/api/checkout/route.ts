import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2023-10-16" as any,
});

export async function POST(req: Request) {
  try {
    const { items, orderId, shippingFee, discountAmount = 0 } = await req.json();

    const itemsSubtotal = items.reduce(
      (sum: number, item: any) => sum + Math.round(Number(item.price)) * (item.quantity || 1),
      0
    );

    let remainingDiscount = Math.max(0, Math.round(Number(discountAmount)));

    // 1. Termékek átalakítása Stripe formátumra a kupon arányos levonásával
    const line_items = items.map((item: any, index: number) => {
      const qty = item.quantity || 1;
      const lineTotal = Math.round(Number(item.price)) * qty;

      let lineDiscount = 0;
      if (remainingDiscount > 0 && itemsSubtotal > 0) {
        if (index === items.length - 1) {
          lineDiscount = Math.min(remainingDiscount, lineTotal);
        } else {
          lineDiscount = Math.min(
            remainingDiscount,
            Math.round((lineTotal / itemsSubtotal) * Number(discountAmount))
          );
        }
        remainingDiscount -= lineDiscount;
      }

      const discountedUnitPrice = Math.max(0, (lineTotal - lineDiscount) / qty);
      const correctedPrice = Math.round(discountedUnitPrice * 100);

      return {
        price_data: {
          currency: "huf",
          product_data: {
            name: item.name,
          },
          unit_amount: correctedPrice,
        },
        quantity: qty,
      };
    });

    // 2. Szállítási díj hozzáadása külön tételként, ha van
    if (shippingFee && shippingFee > 0) {
      line_items.push({
        price_data: {
          currency: "huf",
          product_data: {
            name: "Szállítási díj",
          },
          unit_amount: Math.round(shippingFee * 100),
        },
        quantity: 1,
      });
    }

    // 3. Stripe Checkout session létrehozása
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/penztar/siker`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/kosar`,
      metadata: { orderId: orderId },
    });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error("Stripe hiba:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}