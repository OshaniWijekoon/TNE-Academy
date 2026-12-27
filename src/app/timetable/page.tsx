import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MessageCircle } from "lucide-react";
import MotionReveal from "@/components/MotionReveal";
import { getCurrentSession } from "@/lib/auth";
import { buildWhatsAppUrl, readPublicAcademyData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Timetable & Contact",
};

export default async function TimetablePage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=/timetable");

  const data = await readPublicAcademyData();
  const whatsappUrl = buildWhatsAppUrl(
    data.contact,
    "Hello TNE! I would like to ask about English classes."
  );
  const isExternalWa = whatsappUrl.startsWith("https://");

  return (
    <div>
      {/* Editorial Crimson Banner */}
      <section className="tne-crimson-canvas py-14 sm:py-16 text-white">
        <div className="tne-container">
          <MotionReveal variant="up">
            <p className="font-editorial italic text-[14.5px] text-white/90">
              TNE Schedule &amp; Help
            </p>
            <h1 className="mt-1.5 font-display text-[34px] sm:text-[42px] font-extrabold tracking-tight leading-tight">
              Timetable &amp; Contact
            </h1>
            <p className="mt-2.5 font-editorial text-[16px] text-white/90 max-w-2xl">
              View weekly class times for Grades 1–11 or reach out directly on WhatsApp.
            </p>
          </MotionReveal>
        </div>
      </section>

      <div className="tne-container py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Timetable Card */}
          <MotionReveal variant="left" className="lg:col-span-7 flex">
            <div className="tne-card border-t-[3px] border-t-[#C41E2A] flex flex-col w-full">
              <div className="bg-[#FBF8F6] border-b border-[#E6DFDB] px-7 py-5 flex items-center justify-between">
                <div>
                  <p className="font-editorial italic text-[12.5px] text-[#C41E2A]">
                    Classes
                  </p>
                  <h2 className="font-display text-[18px] font-extrabold text-[#1C1917]">
                    Weekly Class Schedule
                  </h2>
                </div>
                <span className="px-3 py-1 bg-white border border-[#E6DFDB] text-[10px] font-bold uppercase tracking-[0.14em] text-[#57534E]">
                  Live
                </span>
              </div>

              <div className="p-6 sm:p-7 flex-1 flex flex-col">
                <div className="overflow-x-auto flex-1">
                  <div className="min-w-[460px]">
                    <div className="grid grid-cols-12 px-4 pb-3 border-b border-[#E6DFDB] text-[11px] font-bold uppercase tracking-[0.14em] text-[#C41E2A]">
                      <div className="col-span-3">Day</div>
                      <div className="col-span-5">Class Group</div>
                      <div className="col-span-4">Time</div>
                    </div>

                    <div className="divide-y divide-[#EFEAE6]">
                      {data.timetable.map((slot) => (
                        <div
                          key={slot.id}
                          className={`grid grid-cols-12 items-center min-h-[56px] px-4 text-[14.5px] transition-colors ${
                            slot.highlighted
                              ? "bg-[#FDF4F4] border-l-[3px] border-l-[#C41E2A]"
                              : "hover:bg-[#FBF8F6]"
                          }`}
                        >
                          <div
                            className={`col-span-3 font-display text-[13.5px] font-bold ${
                              slot.highlighted ? "text-[#C41E2A]" : "text-[#1C1917]"
                            }`}
                          >
                            {slot.day}
                          </div>
                          <div
                            className={`col-span-5 font-editorial ${
                              slot.highlighted
                                ? "font-semibold text-[#1C1917]"
                                : "text-[#57534E]"
                            }`}
                          >
                            {slot.classGroup}
                          </div>
                          <div
                            className={`col-span-4 font-display text-[13px] ${
                              slot.highlighted
                                ? "font-extrabold text-[#C41E2A]"
                                : "font-semibold text-[#1C1917]"
                            }`}
                          >
                            {slot.time}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="mt-8 font-editorial italic text-[13px] text-[#57534E]">
                  Schedule updates made in the Teacher Portal appear here immediately.
                </p>
              </div>
            </div>
          </MotionReveal>

          {/* Contact Panel (Crimson Chalk-Doodle Canvas) */}
          <MotionReveal variant="right" delay={90} className="lg:col-span-5 flex">
            <div
              id="contact"
              className="w-full rounded-none tne-crimson-canvas p-9 flex flex-col justify-between text-white scroll-mt-24 shadow-[0_18px_40px_-20px_rgba(153,21,32,0.45)]"
            >
              <div>
                <p className="font-editorial italic text-[14px] text-white/85">
                  Get in Touch
                </p>
                <h2 className="mt-1 font-display text-[26px] font-extrabold tracking-tight">
                  Contact TNE
                </h2>
                <p className="mt-2 font-editorial text-[14.5px] text-white/90">
                  Questions about classes, homework, or joining?
                </p>
                <div className="my-6 border-t border-white/25" />

                <div className="space-y-6">
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/75">
                      WhatsApp
                    </p>
                    <p className="mt-1 font-display text-[20px] font-extrabold">
                      {data.contact.whatsappDisplay}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/75">
                      Email
                    </p>
                    <a
                      href={`mailto:${data.contact.email}`}
                      className="mt-1 inline-block font-editorial text-[18px] hover:underline break-all"
                    >
                      {data.contact.email}
                    </a>
                  </div>

                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/75">
                      Mode
                    </p>
                    <p className="mt-1 font-editorial text-[16px]">{data.contact.mode}</p>
                  </div>
                </div>
              </div>

              <a
                href={isExternalWa ? whatsappUrl : `mailto:${data.contact.email}`}
                target={isExternalWa ? "_blank" : undefined}
                rel={isExternalWa ? "noopener noreferrer" : undefined}
                className="tne-btn-white mt-10 w-full"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                {isExternalWa ? "Chat on WhatsApp →" : "Email Teacher to Chat →"}
              </a>
            </div>
          </MotionReveal>
        </div>
      </div>
    </div>
  );
}
