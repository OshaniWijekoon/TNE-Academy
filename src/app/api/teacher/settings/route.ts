import { NextResponse } from "next/server";
import { getCurrentSession, getTeacherAuthError } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { updateAcademyData, updateUserPassword } from "@/lib/store";
import type { ContactSettings } from "@/lib/types";

export async function PUT(request: Request) {
  const authErr = await getTeacherAuthError();
  if (authErr) {
    return NextResponse.json({ error: authErr.error }, { status: authErr.status });
  }

  const session = await getCurrentSession();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const payload = body as {
    contact?: Partial<ContactSettings>;
    newPin?: string;
    newPassword?: string;
  };

  const newPinRaw = typeof payload.newPin === "string" ? payload.newPin.trim() : "";
  if (newPinRaw && (newPinRaw.length < 4 || newPinRaw.length > 20)) {
    return NextResponse.json(
      { error: "Teacher Access Code must be between 4 and 20 characters" },
      { status: 400 }
    );
  }

  const newPasswordRaw =
    typeof payload.newPassword === "string" ? payload.newPassword : "";
  if (newPasswordRaw && newPasswordRaw.length < 6) {
    return NextResponse.json(
      { error: "New login password must be at least 6 characters" },
      { status: 400 }
    );
  }

  let savedContact: ContactSettings | null = null;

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

    return {
      ...current,
      contact,
      teacherPin: newPinRaw || current.teacherPin,
    };
  });

  if (newPasswordRaw && session?.userId) {
    await updateUserPassword(session.userId, hashPassword(newPasswordRaw));
  }

  return NextResponse.json({
    ok: true,
    contact: savedContact,
    pinChanged: Boolean(newPinRaw),
    passwordChanged: Boolean(newPasswordRaw),
  });
}
