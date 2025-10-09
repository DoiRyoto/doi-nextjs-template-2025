import { type NextRequest, NextResponse } from "next/server";

import * as userQuery from "@/model/user/query";

export async function GET(_request: NextRequest) {
  try {
    const users = await userQuery.getUsers();
    return NextResponse.json(users);
  } catch (_error) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, email } = await request.json();

    if (!name || !email) {
      return NextResponse.json({ error: "name and email are required" }, { status: 400 });
    }

    const user = await userQuery.createUser({
      name,
      email,
    });

    return NextResponse.json(user, { status: 201 });
  } catch (_error) {
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}
