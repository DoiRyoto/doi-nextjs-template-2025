import { type NextRequest, NextResponse } from "next/server";

import * as todoQuery from "@/model/todo/query";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const todos = await todoQuery.getTodos(userId);
    return NextResponse.json(todos);
  } catch (_error) {
    return NextResponse.json({ error: "Failed to fetch todos" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId, title } = await request.json();

    if (!userId || !title) {
      return NextResponse.json({ error: "userId and title are required" }, { status: 400 });
    }

    const todo = await todoQuery.createTodo({
      userId,
      title,
      completed: false,
    });

    return NextResponse.json(todo, { status: 201 });
  } catch (_error) {
    return NextResponse.json({ error: "Failed to create todo" }, { status: 500 });
  }
}