import { NextResponse } from "next/server";
import { checkAdminAuth } from "@/app/actions/admin-auth";

export async function GET() {
  try {
    const isAuth = await checkAdminAuth();
    return NextResponse.json({ authenticated: !!isAuth });
  } catch (error) {
    console.error("/api/admin/check error:", error);
    return NextResponse.json({ authenticated: false });
  }
}
