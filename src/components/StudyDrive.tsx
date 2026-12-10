"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  BookMarked,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Film,
  Folder,
  FolderPlus,
  HardDrive,
  Home,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { formatFileSize } from "@/lib/media";
import { useWishIt } from "@/lib/store";
import type {
  StudyFile,
  StudyFolder,
  StudyFolderCategory,
} from "@/types/wishit";

const CATEGORY_OPTIONS: Array<{
  id: StudyFolderCategory;
  label: string;
  emoji: string;
}> = [
  { id: "subject", label: "Subject", emoji: "📘" },
  { id: "assignment", label: "Assignments", emoji: "📝" },
  { id: "textbook", label: "Textbooks", emoji: "📚" },
  { id: "notes", label: "Class Notes", emoji: "🗒️" },
  { id: "syllabus", label: "Syllabus", emoji: "📋" },
  { id: "general", label: "General", emoji: "📁" },
];

const COLOR_OPTIONS: Array<{
  id: StudyFolder["colorTag"];
  bg: string;
  dot: string;
}> = [
  { id: "lime", bg: "bg-[var(--tint-lime)]", dot: "bg-[var(--accent-lime)]" },
  {
    id: "purple",
    bg: "bg-[var(--tint-purple)]",
    dot: "bg-[var(--accent-purple)]",
  },
  { id: "pink", bg: "bg-[var(--tint-pink)]", dot: "bg-[var(--accent-pink)]" },
  { id: "cyan", bg: "bg-[var(--tint-cyan)]", dot: "bg-[var(--accent-cyan)]" },
];

export function StudyDrive() {
  const {
    partners,
    driveFolders,
    driveFiles,
    createDriveFolder,
    renameDriveFolder,
    deleteDriveFolder,
    uploadDriveFile,
    deleteDriveFile,
  } = useWishIt();

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [folderCategory, setFolderCategory] =
    useState<StudyFolderCategory>("subject");
  const [folderColor, setFolderColor] =
    useState<StudyFolder["colorTag"]>("lime");

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const [uploadingState, setUploadingState] = useState<{
    name: string;
    pct: number;
  } | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<StudyFile | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Build ancestor breadcrumb trail from Root -> ... -> currentFolder
  const breadcrumbs = useMemo(() => {
    const chain: StudyFolder[] = [];
    const byId = new Map(driveFolders.map((f) => [f.id, f]));
    let cursor = currentFolderId ? byId.get(currentFolderId) : undefined;
    const guard = new Set<string>();
    while (cursor && !guard.has(cursor.id)) {
      guard.add(cursor.id);
      chain.unshift(cursor);
      cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
    }
    return chain;
  }, [driveFolders, currentFolderId]);

  const currentFolder =
    breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1] : null;

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const visibleFolders = useMemo(() => {
    if (trimmedQuery) {
      return driveFolders.filter((f) =>
        f.name.toLowerCase().includes(trimmedQuery)
      );
    }
    return driveFolders.filter((f) => (f.parentId ?? null) === currentFolderId);
  }, [driveFolders, currentFolderId, trimmedQuery]);

  const visibleFiles = useMemo(() => {
    if (trimmedQuery) {
      return driveFiles.filter(
        (file) =>
          file.name.toLowerCase().includes(trimmedQuery) ||
          (file.note || "").toLowerCase().includes(trimmedQuery)
      );
    }
    return driveFiles.filter((file) => (file.folderId ?? null) === currentFolderId);
  }, [driveFiles, currentFolderId, trimmedQuery]);

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    createDriveFolder(folderName, currentFolderId, folderCategory, folderColor);
    setFolderName("");
    setCreatingFolder(false);
  };

  const handleFilesUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    for (const file of files) {
      setUploadingState({ name: file.name, pct: 5 });
      await uploadDriveFile({
        file,
        folderId: currentFolderId,
        onProgress: (pct) => setUploadingState({ name: file.name, pct }),
      });
    }
    setUploadingState(null);
  };

  const handleDownloadFile = async (file: StudyFile) => {
    if (downloadingId === file.id) return;
    setDownloadingId(file.id);
    try {
      const res = await fetch(file.url);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = file.name || "study-note";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
    } catch {
      const fallbackUrl = file.url.includes("/upload/")
        ? file.url.replace("/upload/", "/upload/fl_attachment/")
        : file.url;
      window.open(fallbackUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadingId(null);
    }
  };

  const countDirectChildren = (folderId: string) => {
    const subCount = driveFolders.filter((f) => f.parentId === folderId).length;
    const fileCount = driveFiles.filter((f) => f.folderId === folderId).length;
    return { subCount, fileCount };
  };

  return (
    <div
      className={`space-y-4 transition-colors ${
        dragOver ? "ring-2 ring-[var(--accent-purple)] rounded-[28px]" : ""
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        void handleFilesUpload(e.dataTransfer.files);
      }}
    >
      {/* Hidden Multi-File Upload Input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.csv,.zip,image/*,video/*,application/*"
        className="hidden"
        onChange={(e) => {
          void handleFilesUpload(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Top Drive Banner + Quick Stats */}
      <div className="rounded-[28px] theme-surface p-4 sm:p-5 sticker-card space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-[var(--accent-cyan)] text-[#181920] border border-[var(--border-ink)] flex items-center justify-center shrink-0">
              <HardDrive className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold leading-tight">
                Shared Study Drive 📚
              </h2>
              <p className="text-[11px] font-semibold theme-muted">
                {driveFolders.length} folders · {driveFiles.length} saved notes
                &amp; textbooks (stays until deleted)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCreatingFolder((v) => !v)}
              className="px-3 py-2 rounded-2xl bg-[var(--tint-purple)] text-[var(--ink)] border border-[var(--border-strong)] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer hover:bg-[var(--accent-purple)] hover:text-[#181920] transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
              New Folder
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 rounded-2xl bg-[var(--surface-dark)] text-[var(--accent-lime)] border border-[var(--border-strong)] text-xs font-extrabold sticker-btn flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Upload File
            </button>
          </div>
        </div>

        {/* Search + Breadcrumbs */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 theme-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all notes, textbooks, or folders..."
              className="w-full pl-8 pr-8 py-2 rounded-2xl theme-surface-soft border border-[var(--border-ink)] text-xs font-semibold outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 theme-muted cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Infinite Nested Folder Breadcrumb Bar */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-0.5 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setCurrentFolderId(null);
            }}
            className={`px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0 border border-[var(--border-ink)] cursor-pointer transition-colors ${
              currentFolderId === null && !trimmedQuery
                ? "bg-[var(--surface-dark)] text-[var(--accent-lime)]"
                : "theme-surface-soft hover:bg-[var(--tint-lime)]"
            }`}
          >
            <Home className="w-3 h-3" />
            Drive Home
          </button>

          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={crumb.id}>
                <ChevronRight className="w-3.5 h-3.5 theme-muted shrink-0" />
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCurrentFolderId(crumb.id);
                  }}
                  className={`px-2.5 py-1 rounded-full shrink-0 border border-[var(--border-ink)] cursor-pointer max-w-[160px] truncate transition-colors ${
                    isLast && !trimmedQuery
                      ? "bg-[var(--accent-lime)] text-[#181920]"
                      : "theme-surface-soft hover:bg-[var(--tint-lime)]"
                  }`}
                >
                  {crumb.name}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Inline Create Folder / Subfolder Form */}
        {creatingFolder && (
          <form
            onSubmit={handleCreateFolder}
            className="rounded-2xl theme-surface-soft border border-[var(--border-strong)] p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[#9D7BFF]">
                {currentFolder
                  ? `Create Subfolder inside "${currentFolder.name}"`
                  : "Create Root Folder"}
              </span>
              <button
                type="button"
                onClick={() => setCreatingFolder(false)}
                className="theme-muted hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                autoFocus
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder="e.g. Physics, Module 2 Notes, Assignments..."
                className="flex-1 min-w-0 px-3 py-2 rounded-xl theme-surface border border-[var(--border-strong)] text-xs font-bold outline-none focus:ring-2 focus:ring-[var(--accent-purple)]"
              />
              <select
                value={folderCategory}
                onChange={(e) =>
                  setFolderCategory(e.target.value as StudyFolderCategory)
                }
                className="px-2.5 py-2 rounded-xl theme-surface border border-[var(--border-strong)] text-xs font-extrabold cursor-pointer"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold theme-muted mr-1">
                  Color:
                </span>
                {COLOR_OPTIONS.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setFolderColor(c.id)}
                    className={`w-6 h-6 rounded-full ${c.dot} border-2 cursor-pointer ${
                      folderColor === c.id
                        ? "border-[#181920] scale-110"
                        : "border-transparent opacity-70"
                    }`}
                    aria-label={`Color ${c.id}`}
                  />
                ))}
              </div>

              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-[var(--accent-lime)] text-[#181920] border border-[var(--border-strong)] text-xs font-black flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Create Folder
              </button>
            </div>
          </form>
        )}

        {/* Active Upload Progress Bar */}
        {uploadingState && (
          <div className="rounded-2xl bg-[var(--tint-lime)] text-[#181920] border border-[var(--border-ink)] p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="truncate">
                Uploading {uploadingState.name}...
              </span>
              <span>{uploadingState.pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-black/10 overflow-hidden">
              <div
                className="h-full bg-[#181920] transition-all duration-200"
                style={{ width: `${uploadingState.pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Quick Starter Presets when Drive is Completely Empty */}
      {driveFolders.length === 0 &&
        driveFiles.length === 0 &&
        currentFolderId === null &&
        !trimmedQuery && (
          <div className="rounded-[26px] bg-[var(--tint-purple)] p-4 sm:p-5 sticker-card space-y-3">
            <div className="flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-[#7E22CE]" />
              <span className="text-xs font-black uppercase tracking-wider">
                Quick-Start Folders
              </span>
            </div>
            <p className="text-xs font-semibold theme-muted">
              Tap to auto-create starter folders, or make your own subjects &amp;
              infinite nested subfolders!
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { name: "Subjects", cat: "subject" as const, color: "lime" as const },
                { name: "Assignments", cat: "assignment" as const, color: "pink" as const },
                { name: "Textbooks", cat: "textbook" as const, color: "cyan" as const },
                { name: "Class Notes", cat: "notes" as const, color: "purple" as const },
              ].map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    createDriveFolder(preset.name, null, preset.cat, preset.color)
                  }
                  className="px-3 py-1.5 rounded-full theme-surface border border-[var(--border-strong)] text-xs font-extrabold cursor-pointer hover:bg-[var(--accent-lime)] hover:text-[#181920] transition-colors"
                >
                  + {preset.name}
                </button>
              ))}
            </div>
          </div>
        )}

      {/* Folders Grid */}
      {visibleFolders.length > 0 && (
        <div className="space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider theme-muted px-1">
            Folders ({visibleFolders.length})
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {visibleFolders.map((folder) => {
              const catInfo =
                CATEGORY_OPTIONS.find((c) => c.id === folder.category) ||
                CATEGORY_OPTIONS[5];
              const colorObj =
                COLOR_OPTIONS.find((c) => c.id === folder.colorTag) ||
                COLOR_OPTIONS[1];
              const { subCount, fileCount } = countDirectChildren(folder.id);
              const isRenaming = renamingId === folder.id;

              return (
                <div
                  key={folder.id}
                  className={`rounded-[22px] ${colorObj.bg} p-3.5 border border-[var(--border-strong)] shadow-xs flex items-start justify-between gap-2 transition-transform hover:-translate-y-0.5`}
                >
                  {isRenaming ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        renameDriveFolder(folder.id, renameText);
                        setRenamingId(null);
                      }}
                      className="flex-1 flex items-center gap-1.5"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        className="flex-1 min-w-0 px-2.5 py-1 rounded-xl theme-surface border border-[var(--border-strong)] text-xs font-bold"
                      />
                      <button
                        type="submit"
                        className="px-2.5 py-1 rounded-xl bg-[var(--surface-dark)] text-[var(--accent-lime)] text-[11px] font-black cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenamingId(null)}
                        className="p-1 theme-muted cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setCurrentFolderId(folder.id);
                        }}
                        className="flex items-start gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <span
                          className={`w-10 h-10 rounded-2xl ${colorObj.dot} text-[#181920] border border-[var(--border-ink)] flex items-center justify-center shrink-0`}
                        >
                          <Folder className="w-5 h-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="font-extrabold text-sm truncate">
                            {folder.name}
                          </div>
                          <div className="text-[11px] font-bold theme-muted truncate">
                            {catInfo.emoji} {catInfo.label} · {subCount} folders,{" "}
                            {fileCount} files
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(folder.id);
                            setRenameText(folder.name);
                          }}
                          className="w-7 h-7 rounded-xl theme-surface/80 hover:bg-[var(--surface)] flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
                          title="Rename folder"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDriveFolder(folder.id)}
                          className="w-7 h-7 rounded-xl theme-surface/80 hover:bg-[#FFE4EC] hover:text-[#E11D48] flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
                          title="Delete folder and contents"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Files List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-black uppercase tracking-wider theme-muted">
            Files in {currentFolder ? `"${currentFolder.name}"` : "Drive Home"}{" "}
            ({visibleFiles.length})
          </span>
          <span className="text-[10px] font-bold theme-muted">
            Drag &amp; drop files anywhere here
          </span>
        </div>

        {visibleFiles.length === 0 ? (
          <div className="rounded-[26px] theme-surface p-6 text-center sticker-card space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[var(--tint-cyan)] border border-[var(--border-ink)] flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6 text-[#0284C7]" />
            </div>
            <p className="font-extrabold text-sm">
              {trimmedQuery
                ? `No files matched "${searchQuery}"`
                : visibleFolders.length > 0
                  ? "No files directly inside this folder yet"
                  : "This folder is empty"}
            </p>
            <p className="text-xs font-semibold theme-muted max-w-sm mx-auto">
              Upload notes, PDFs, slides, textbooks, or create a nested
              subfolder — everything stays saved for both of you!
            </p>
            <div className="pt-1 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-2xl bg-[var(--accent-lime)] text-[#181920] text-xs font-black sticker-btn flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Notes / PDF
              </button>
              <button
                type="button"
                onClick={() => setCreatingFolder(true)}
                className="px-4 py-2 rounded-2xl theme-surface-soft border border-[var(--border-strong)] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                Add Subfolder
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {visibleFiles.map((file) => {
              const uploader = partners[file.uploadedBy];
              const isDownloading = downloadingId === file.id;

              return (
                <div
                  key={file.id}
                  className="rounded-2xl theme-surface p-3 border border-[var(--border-strong)] shadow-xs flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewFile(file)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <span
                      className={`w-10 h-10 rounded-xl border border-[var(--border-ink)] flex items-center justify-center shrink-0 ${
                        file.kind === "image"
                          ? "bg-[var(--tint-lime)] text-[#181920]"
                          : file.kind === "video"
                            ? "bg-[var(--tint-pink)] text-[#E11D48]"
                            : "bg-[var(--tint-purple)] text-[#7E22CE]"
                      }`}
                    >
                      {file.kind === "image" ? (
                        <ImageIcon className="w-5 h-5" />
                      ) : file.kind === "video" ? (
                        <Film className="w-5 h-5" />
                      ) : (
                        <FileText className="w-5 h-5" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="font-extrabold text-xs sm:text-sm truncate">
                        {file.name}
                      </div>
                      <div className="text-[11px] font-semibold theme-muted truncate">
                        {formatFileSize(file.size) || "Saved"} · by{" "}
                        {uploader?.name || "Partner"} ·{" "}
                        {new Date(file.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownloadFile(file)}
                      disabled={isDownloading}
                      className="px-3 py-1.5 rounded-xl bg-[var(--accent-lime)] text-[#181920] border border-[var(--border-ink)] text-[11px] font-black flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                      title="Download file"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">
                        {isDownloading ? "Saving..." : "Download"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteDriveFile(file.id)}
                      className="w-8 h-8 rounded-xl theme-surface-soft hover:bg-[#FFE4EC] hover:text-[#E11D48] border border-[var(--border-ink)] flex items-center justify-center cursor-pointer"
                      title="Delete file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Preview Modal for Images / Videos / Docs */}
      {previewFile && (
        <div
          onClick={() => setPreviewFile(null)}
          className="fixed inset-0 z-[80] bg-black/80 p-4 flex flex-col items-center justify-center gap-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[28px] bg-[var(--bg-canvas)] text-[var(--ink)] border-2 border-[var(--border-strong)] p-4 sm:p-5 space-y-3 max-h-[88dvh] flex flex-col"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-extrabold text-sm truncate">
                  {previewFile.name}
                </div>
                <div className="text-[11px] theme-muted font-semibold">
                  {formatFileSize(previewFile.size)} · Uploaded by{" "}
                  {partners[previewFile.uploadedBy]?.name}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                className="w-8 h-8 rounded-full theme-surface-soft flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-auto rounded-2xl bg-black/5 flex items-center justify-center p-2">
              {previewFile.kind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewFile.url}
                  alt={previewFile.name}
                  className="max-h-[60dvh] w-auto object-contain rounded-xl"
                />
              ) : previewFile.kind === "video" ? (
                <video
                  src={previewFile.url}
                  controls
                  className="max-h-[60dvh] w-full rounded-xl"
                />
              ) : (
                <div className="py-10 px-4 text-center space-y-3">
                  <FileText className="w-12 h-12 mx-auto text-[#7E22CE]" />
                  <p className="text-xs font-bold theme-muted">
                    Download or open in browser to view full textbook/document.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <a
                href={previewFile.url}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl theme-surface-soft border border-[var(--border-ink)] text-xs font-extrabold flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open
              </a>
              <button
                type="button"
                onClick={() => handleDownloadFile(previewFile)}
                className="px-4 py-2 rounded-xl bg-[var(--accent-lime)] text-[#181920] text-xs font-black sticker-btn flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
