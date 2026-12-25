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
      <div className="bg-[#F9FAFB] border-b border-[#E5E7EB] px-6 sm:px-7 h-[62px] flex items-center justify-between gap-3">
        <h2 className="text-[16px] font-extrabold text-[#111827] truncate">
          Class Files · Grade {paddedId}
        </h2>

        <div className="flex items-center gap-2 shrink-0">
          {driveFolderUrl && (
            <a
              href={driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 px-3 h-[30px] rounded-full bg-white border border-[#E5E7EB] text-[12px] font-bold text-[#111827] hover:border-[#FECACA] hover:text-[#B91C1C] transition-colors"
            >
              Open Drive
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
          <span className="inline-flex items-center px-3.5 h-[30px] rounded-full bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-extrabold">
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
            <div key={folder.key} className="rounded-[12px] bg-[#F9FAFB] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFolder(isOpen ? null : folder.key)}
                aria-expanded={isOpen}
                className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F3F4F6] transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-[30px] h-[30px] rounded-[8px] bg-[#FEF2F2] text-[#B91C1C] text-[13px] font-black flex items-center justify-center shrink-0">
                    {folder.number}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold text-[#111827] truncate">
                      {folder.label}
                    </p>
                    <p className="text-[11px] font-semibold text-[#6B7280]">
                      {folderFiles.length} {folderFiles.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#B91C1C] shrink-0">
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
                <div className="border-t border-[#E5E7EB] bg-white px-4 py-3 space-y-2">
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
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2 px-3 rounded-[10px] bg-[#F9FAFB] border border-[#E5E7EB]"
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
                            className="inline-flex items-center justify-center gap-1.5 px-4 h-8 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[12px] font-bold shrink-0 transition-colors"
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
          <div className="rounded-[12px] bg-white border-[1.5px] border-[#E5E7EB] min-h-[58px] px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#111827] truncate">
                {featuredFile.title}
              </p>
              {featuredFile.sizeLabel && (
                <p className="text-[11px] text-[#6B7280] sm:hidden">
                  {featuredFile.sizeLabel}
                </p>
              )}
            </div>

            <a
              href={featuredFile.url}
              target={featuredFile.kind === "link" ? "_blank" : undefined}
              rel={featuredFile.kind === "link" ? "noopener noreferrer" : undefined}
              download={featuredFile.kind !== "link" ? featuredFile.fileName || true : undefined}
              className="w-full sm:w-[114px] h-[30px] rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[12px] font-bold inline-flex items-center justify-center shrink-0 transition-colors"
            >
              {featuredFile.kind === "link" ? "Open Link" : "Download"}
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
