"use client";

import { useState } from "react";
import { ChevronDown, Download, ExternalLink, FileText } from "lucide-react";
import { FOLDER_METAS, type ClassFileItem, type FolderKey } from "@/lib/types";

interface ClassFilesBrowserProps {
  gradeId: number;
  paddedId: string;
  files: ClassFileItem[];
  driveFolderUrl: string;
}

export default function ClassFilesBrowser({
  gradeId,
  paddedId,
  files,
  driveFolderUrl,
}: ClassFilesBrowserProps) {
  const [openFolder, setOpenFolder] = useState<FolderKey | null>(null);

  const featuredFile =
    files.find((f) => f.isFeatured) ??
    files.find((f) => f.kind === "generated" && f.url === `/api/worksheet/${gradeId}`) ??
    files[0];

  return (
    <div className="tne-card flex flex-col">
      {/* Header */}
      <div className="bg-[#F7F7F7] border-b-2 border-[#111827] px-6 sm:px-7 h-[64px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] border border-[#111827]" />
            <span className="w-2.5 h-2.5 rounded-full bg-white border border-[#111827]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#111827]" />
          </div>
          <h2 className="text-[16px] font-black text-[#111827] truncate">
            Class Files · Grade {paddedId}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {driveFolderUrl && (
            <a
              href={driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 px-3 h-[30px] rounded-lg bg-white border-2 border-[#111827] text-[12px] font-extrabold text-[#111827] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors"
            >
              Open Drive
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
          <span className="inline-flex items-center px-3 h-[28px] rounded-lg bg-[#111827] text-white text-[11px] font-black">
            Auto-Synced
          </span>
        </div>
      </div>

      {/* Folder Rows */}
      <div className="p-6 sm:p-7 space-y-3.5 flex-1">
        {FOLDER_METAS.map((folder) => {
          const folderFiles = files.filter((f) => f.folder === folder.key);
          const isOpen = openFolder === folder.key;

          return (
            <div key={folder.key} className="rounded-2xl bg-[#FAFAFA] border border-[#EFE3E3] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFolder(isOpen ? null : folder.key)}
                aria-expanded={isOpen}
                className="w-full min-h-[62px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FEF2F2]/60 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-[34px] h-[34px] rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] font-black flex items-center justify-center shrink-0">
                    {folder.number}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-extrabold text-[#111827] truncate">
                      {folder.label}
                    </p>
                    <p className="text-[11.5px] font-semibold text-[#6B7280]">
                      {folderFiles.length} {folderFiles.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-[13px] font-extrabold text-[#B91C1C] shrink-0">
                  {isOpen ? (
                    <>
                      Hide
                      <ChevronDown className="w-4 h-4 rotate-180 transition-transform" />
                    </>
                  ) : (
                    <>Open →</>
                  )}
                </span>
              </button>

              {isOpen && (
                <div className="tne-accordion-open border-t border-[#EFE3E3] bg-white px-4 py-3 space-y-2.5">
                  {folderFiles.length === 0 ? (
                    <p className="text-[13px] text-[#6B7280] py-2">
                      No files uploaded to this folder yet. Check back after class!
                    </p>
                  ) : (
                    folderFiles.map((file) => {
                      const isExternal = file.kind === "link";
                      return (
                        <div
                          key={file.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 py-2.5 px-3.5 rounded-2xl bg-[#FAFAFA] border border-[#EFE3E3]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText
                              className="w-4 h-4 text-[#B91C1C] shrink-0"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="text-[13px] font-bold text-[#111827] truncate">
                                {file.title}
                              </p>
                              {file.sizeLabel && (
                                <p className="text-[11px] text-[#6B7280]">{file.sizeLabel}</p>
                              )}
                            </div>
                          </div>

                          <a
                            href={file.url}
                            target={isExternal ? "_blank" : undefined}
                            rel={isExternal ? "noopener noreferrer" : undefined}
                            download={!isExternal ? file.fileName || true : undefined}
                            className="tne-btn-primary tne-btn-sm shrink-0"
                          >
                            {isExternal ? (
                              <>
                                Open Link
                                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                              </>
                            ) : (
                              <>
                                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                                Download
                              </>
                            )}
                          </a>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Featured Weekly Worksheet Row */}
        {featuredFile && (
          <div className="rounded-2xl bg-[#FFF8F8] border-2 border-[#FECACA] min-h-[66px] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-white border border-[#FECACA] text-[#B91C1C] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-extrabold text-[#111827] truncate">
                  {featuredFile.title}
                </p>
                {featuredFile.sizeLabel && (
                  <p className="text-[11px] font-semibold text-[#6B7280]">
                    Featured Worksheet · {featuredFile.sizeLabel}
                  </p>
                )}
              </div>
            </div>

            <a
              href={featuredFile.url}
              target={featuredFile.kind === "link" ? "_blank" : undefined}
              rel={featuredFile.kind === "link" ? "noopener noreferrer" : undefined}
              download={featuredFile.kind !== "link" ? featuredFile.fileName || true : undefined}
              className="tne-btn-primary tne-btn-sm shrink-0 w-full sm:w-auto"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {featuredFile.kind === "link" ? "Open Link" : "Download PDF"}
            </a>
          </div>
        )}

        <p className="pt-2 text-[12px] text-[#6B7280]">
          Files sync automatically when your teacher uploads notes or updates Google Drive links in
          the Teacher Portal.
        </p>
      </div>
    </div>
  );
}
