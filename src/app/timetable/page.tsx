import type { Metadata } from "next";
import { buildWhatsAppUrl, readPublicAcademyData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Timetable & Contact",
};

export default async function TimetablePage() {
  const data = await readPublicAcademyData();
  const whatsappUrl = buildWhatsAppUrl(
    data.contact,
    "Hello TNE! I would like to ask about English classes."
  );
  const isExternalWa = whatsappUrl.startsWith("https://");

  return (
    <div className="tne-container pt-12 pb-8">
      {/* Page Header */}
      <div className="mb-10">
        <p className="text-[13px] font-extrabold text-[#B91C1C] tracking-wide mb-3">
          TNE SCHEDULE &amp; HELP
        </p>
        <h1 className="text-[32px] sm:text-[40px] font-black text-[#111827] tracking-tight leading-tight">
          Timetable &amp; Contact
        </h1>
        <p className="mt-2.5 text-[16px] text-[#4B5563]">
          View weekly class times for Grades 1–11 or reach out directly on WhatsApp.
        </p>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Timetable Card */}
        <div className="lg:col-span-7 tne-card flex flex-col">
          <div className="h-[62px] bg-[#F9FAFB] border-b border-[#E5E7EB] px-7 flex items-center">
            <h2 className="text-[16px] font-extrabold text-[#111827]">
              Weekly Class Schedule
            </h2>
          </div>

          <div className="p-6 sm:p-7 flex-1 flex flex-col">
            <div className="overflow-x-auto flex-1">
              <div className="min-w-[460px]">
                <div className="grid grid-cols-12 px-4 pb-3 border-b border-[#E5E7EB] text-[12px] font-extrabold text-[#B91C1C] tracking-wide">
                  <div className="col-span-3">DAY</div>
                  <div className="col-span-5">CLASS GROUP</div>
                  <div className="col-span-4">TIME</div>
                </div>

                <div className="mt-3.5 space-y-3">
                  {data.timetable.map((slot, idx) => {
                    const rowBg = slot.highlighted
                      ? "bg-[#FEF2F2]"
                      : idx % 2 === 0
                        ? "bg-[#F9FAFB]"
                        : "bg-white";
                    return (
                      <div
                        key={slot.id}
                        className={`grid grid-cols-12 items-center min-h-[52px] px-4 rounded-[10px] text-[15px] ${rowBg}`}
                      >
                        <div
                          className={`col-span-3 font-extrabold ${
                            slot.highlighted ? "text-[#B91C1C]" : "text-[#111827]"
                          }`}
                        >
                          {slot.day}
                        </div>
                        <div
                          className={`col-span-5 ${
                            slot.highlighted
                              ? "font-semibold text-[#111827]"
                              : "text-[#4B5563]"
                          }`}
                        >
                          {slot.classGroup}
                        </div>
                        <div
                          className={`col-span-4 ${
                            slot.highlighted
                              ? "font-extrabold text-[#B91C1C]"
                              : "font-bold text-[#111827]"
                          }`}
                        >
                          {slot.time}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <p className="mt-8 text-[12px] text-[#6B7280]">
              Schedule updates made in the Teacher Portal appear here immediately.
            </p>
          </div>
        </div>

        {/* Contact Card */}
        <div
          id="contact"
          className="lg:col-span-5 rounded-[18px] bg-[#B91C1C] p-9 flex flex-col justify-between text-white scroll-mt-24"
        >
          <div>
            <h2 className="text-[24px] font-black">Contact TNE</h2>
            <p className="mt-2 text-[14px] text-[#FEE2E2]">
              Questions about classes, homework, or joining?
            </p>
            <div className="my-6 border-t-[1.5px] border-[#DC2626]" />

            <div className="space-y-7">
              <div>
                <p className="text-[12px] font-extrabold text-[#FECACA] tracking-wide">
                  WHATSAPP
                </p>
                <p className="mt-1.5 text-[20px] font-extrabold">
                  {data.contact.whatsappDisplay}
                </p>
              </div>

              <div>
                <p className="text-[12px] font-extrabold text-[#FECACA] tracking-wide">
                  EMAIL
                </p>
                <a
                  href={`mailto:${data.contact.email}`}
                  className="mt-1.5 inline-block text-[18px] font-bold hover:underline break-all"
                >
                  {data.contact.email}
                </a>
              </div>

              <div>
                <p className="text-[12px] font-extrabold text-[#FECACA] tracking-wide">
                  MODE
                </p>
                <p className="mt-1.5 text-[16px] font-bold">{data.contact.mode}</p>
              </div>
            </div>
          </div>

          <a
            href={isExternalWa ? whatsappUrl : `mailto:${data.contact.email}`}
            target={isExternalWa ? "_blank" : undefined}
            rel={isExternalWa ? "noopener noreferrer" : undefined}
            className="mt-10 w-full h-12 rounded-full bg-white hover:bg-[#FEF2F2] transition-colors text-[#B91C1C] text-[14px] font-extrabold inline-flex items-center justify-center"
          >
            {isExternalWa ? "Chat on WhatsApp →" : "Email Teacher to Chat →"}
          </a>
        </div>
      </div>
    </div>
  );
}
