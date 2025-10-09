import { type NextRequest, NextResponse } from "next/server";

import * as userQuery from "@/model/user/query";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await userQuery.getUserById(id);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (_error) {
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const user = await userQuery.updateUser(id, body);
    return NextResponse.json(user);
  } catch (_error) {
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await userQuery.deleteUser(id);
    return NextResponse.json({ success: true }, { status: 204 });
  } catch (_error) {
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}
