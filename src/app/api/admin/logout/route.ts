import { NextResponse } from "next/server";
import { adminLogout } from "@/app/actions/admin-auth";

export async function POST() {
  try {
    await adminLogout();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("/api/admin/logout error:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
