import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";
import { createDb } from "@/server/db";

type HealthCheckStatus = "ok" | "error" | "skipped";

type HealthPayload = {
  ok: boolean;
  service: "web";
  status: {
    env: HealthCheckStatus;
    db: HealthCheckStatus;
  };
};

function json(payload: HealthPayload, status = 200) {
  return NextResponse.json(payload, { status });
}

export async function GET() {
  try {
    getEnv();
  } catch {
    return json(
      {
        ok: false,
        service: "web",
        status: {
          env: "error",
          db: "skipped",
        },
      },
      503,
    );
  }

  try {
    await createDb().execute("select 1");

    return json({
      ok: true,
      service: "web",
      status: {
        env: "ok",
        db: "ok",
      },
    });
  } catch {
    return json(
      {
        ok: false,
        service: "web",
        status: {
          env: "ok",
          db: "error",
        },
      },
      503,
    );
  }
}
