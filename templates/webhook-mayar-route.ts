// Standar BAB C.4 & C.5 MASTER_SOP.md: Webhook Handler Mayar.id + Idempotency + Atomic Transaction
// Letakkan di: app/api/webhooks/mayar/route.ts

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ENV } from "@/lib/config/env";

export async function POST(req: NextRequest) {
  try {
    // 1. Verifikasi signature / callback token resmi dari Mayar.id
    const callbackToken = req.headers.get("x-callback-token");
    if (!callbackToken || callbackToken !== ENV.MAYAR_WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }

    const payload = await req.json();
    const invoiceId = payload?.data?.id || payload?.id;
    const rawStatus = String(payload?.data?.status || payload?.status || "").toUpperCase();

    if (!invoiceId) {
      return NextResponse.json({ error: "Missing invoice identifier" }, { status: 400 });
    }

    // 2. Cari transaksi berdasarkan gatewayRefId
    const existingTx = await prisma.transaction.findFirst({
      where: { gatewayRefId: invoiceId },
    });

    if (!existingTx) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    // 3. Idempotency check: Jika sudah PAID, kembalikan 200 OK tanpa proses ulang
    if (existingTx.status === "PAID") {
      return NextResponse.json({ ok: true, idempotent: true });
    }

    // 4. Tangani status EXPIRED / FAILED
    if (rawStatus === "EXPIRED" || rawStatus === "FAILED") {
      await prisma.transaction.updateMany({
        where: { id: existingTx.id, status: "PENDING" },
        data: { status: "REJECTED" },
      });
      return NextResponse.json({ ok: true, status: rawStatus });
    }

    // 5. Tangani status PAID secara atomik via prisma.$transaction
    if (rawStatus === "PAID" || rawStatus === "SUCCESS") {
      await prisma.$transaction(async (tx) => {
        // Pembaruan atomik: hanya berhasil jika status sebelumnya belum PAID
        const updated = await tx.transaction.updateMany({
          where: {
            id: existingTx.id,
            status: { not: "PAID" },
          },
          data: {
            status: "PAID",
            paidAt: new Date(),
          },
        });

        // Jika count === 0 berarti request lain sudah memprosesnya lebih dulu
        if (updated.count === 0) return;

        // Tambahkan kuota paket atau update status booking/stok di sini secara atomik
        if (existingTx.packageId) {
          const pkg = await tx.package.findUnique({ where: { id: existingTx.packageId } });
          if (pkg) {
            const expiry = new Date();
            expiry.setDate(expiry.getDate() + pkg.validityDays);
            await tx.user.update({
              where: { id: existingTx.userId },
              data: {
                remainingCredits: { increment: pkg.totalSessions },
                activePackageName: pkg.name,
                packageExpiry: expiry,
              },
            });
          }
        }
      });

      // Kirim notifikasi ke Admin hanya setelah transaksi atomik sukses
      return NextResponse.json({ ok: true, status: "PAID" });
    }

    return NextResponse.json({ ok: true, ignoredStatus: rawStatus });
  } catch (error) {
    console.error("Mayar webhook error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
