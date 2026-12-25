import { NextResponse } from "next/server";
import { createSessionCookieOptions, isTeacherAuthenticated } from "@/lib/auth";
import { updateAcademyData } from "@/lib/store";
import type { ContactSettings } from "@/lib/types";

export async function PUT(request: Request) {
  if (!(await isTeacherAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = body as {
    contact?: Partial<ContactSettings>;
    newPin?: string;
  };

  const newPinRaw = typeof payload.newPin === "string" ? payload.newPin.trim() : "";
  if (newPinRaw && (newPinRaw.length < 4 || newPinRaw.length > 20)) {
    return NextResponse.json(
      { error: "New PIN must be between 4 and 20 characters" },
      { status: 400 }
    );
  }

  let savedContact: ContactSettings | null = null;
  let updatedPin = "";

  await updateAcademyData((current) => {
    const contact: ContactSettings = payload.contact
      ? {
          whatsappDisplay:
            String(payload.contact.whatsappDisplay ?? current.contact.whatsappDisplay).trim() ||
            "+94 XX XXX XXXX",
          whatsappDigits: String(payload.contact.whatsappDigits ?? "")
            .replace(/\D/g, "")
            .slice(0, 18),
          email:
            String(payload.contact.email ?? current.contact.email).trim() ||
            "tnenglish@example.com",
          mode:
            String(payload.contact.mode ?? current.contact.mode).trim() ||
            "Online (Zoom) & Physical Classes",
        }
      : current.contact;

    savedContact = contact;
    updatedPin = newPinRaw || current.teacherPin;

    return {
      ...current,
      contact,
      teacherPin: updatedPin,
    };
  });

  const response = NextResponse.json({
    ok: true,
    contact: savedContact,
    pinChanged: Boolean(newPinRaw),
  });

  if (newPinRaw) {
    response.cookies.set(createSessionCookieOptions(updatedPin));
  }

  return response;
}
