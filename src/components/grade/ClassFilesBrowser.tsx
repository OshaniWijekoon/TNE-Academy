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
    <div className="tne-card border-t-[3px] border-t-[#C41E2A] flex flex-col">
      {/* Header */}
      <div className="bg-[#FBF8F6] border-b border-[#E6DFDB] px-6 sm:px-7 py-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-editorial italic text-[12.5px] text-[#C41E2A]">
            Study Library
          </p>
          <h2 className="font-display text-[18px] font-extrabold text-[#1C1917] truncate">
            Class Files · Grade {paddedId}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {driveFolderUrl && (
            <a
              href={driveFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 h-8 rounded-none bg-white border border-[#1C1917] text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#1C1917] hover:bg-[#C41E2A] hover:border-[#C41E2A] hover:text-white transition-colors"
            >
              Open Drive
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
          <span className="inline-flex items-center px-3 h-7 rounded-none bg-[#C41E2A] text-white text-[10px] font-bold uppercase tracking-[0.14em]">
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
            <div
              key={folder.key}
              className="rounded-none bg-[#FBF8F6] border border-[#E6DFDB] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenFolder(isOpen ? null : folder.key)}
                aria-expanded={isOpen}
                className="w-full min-h-[64px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FDF4F4] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-9 h-9 rounded-none bg-white border border-[#EBC8CB] text-[#C41E2A] text-[12px] font-extrabold flex items-center justify-center shrink-0">
                    {folder.number}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[14.5px] font-bold text-[#1C1917] truncate">
                      {folder.label}
                    </p>
                    <p className="font-editorial italic text-[12.5px] text-[#57534E]">
                      {folderFiles.length} {folderFiles.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#C41E2A] shrink-0">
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
                <div className="tne-accordion-open border-t border-[#E6DFDB] bg-white px-4 py-3.5 space-y-2.5">
                  {folderFiles.length === 0 ? (
                    <p className="font-editorial italic text-[13.5px] text-[#57534E] py-2">
                      No files uploaded to this folder yet. Check back after class!
                    </p>
                  ) : (
                    folderFiles.map((file) => {
                      const isExternal = file.kind === "link";
                      return (
                        <div
                          key={file.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 px-4 rounded-none bg-[#FBF8F6] border border-[#E6DFDB]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText
                              className="w-4 h-4 text-[#C41E2A] shrink-0"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-bold text-[#1C1917] truncate">
                                {file.title}
                              </p>
                              {file.sizeLabel && (
                                <p className="font-editorial italic text-[11.5px] text-[#57534E]">
                                  {file.sizeLabel}
                                </p>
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
          <div className="rounded-none bg-[#FDF4F4] border border-[#EBC8CB] border-l-[3px] border-l-[#C41E2A] min-h-[70px] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="min-w-0 flex items-center gap-3.5">
              <span className="w-9 h-9 rounded-none bg-white border border-[#EBC8CB] text-[#C41E2A] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[14px] font-bold text-[#1C1917] truncate">
                  {featuredFile.title}
                </p>
                {featuredFile.sizeLabel && (
                  <p className="font-editorial italic text-[12px] text-[#57534E]">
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

        <p className="pt-2 font-editorial italic text-[12.5px] text-[#57534E]">
          Files sync automatically when your teacher uploads notes or updates Google Drive links in
          the Teacher Portal.
        </p>
      </div>
    </div>
  );
}
