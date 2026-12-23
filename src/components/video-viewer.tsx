"use client";

import { useEffect, useRef } from "react";

interface VideoViewerProps {
  file?: string;
  loomId: string;
  title: string;
  onClose: () => void;
}

// Full-screen Loom player. Nothing on it but the video and a way out. Closing
// puts people back where they were, with focus on the video they opened.
export function VideoViewer({ loomId, file, title, onClose }: VideoViewerProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    // React removes the dialog without closing it, so focus is returned by hand.
    const opener = document.querySelector<HTMLElement>(`[data-video="${loomId}"]`);
    return () => {
      document.body.style.overflow = "";
      dialog.close();
      opener?.focus({ preventScroll: true });
    };
  }, [loomId]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-black p-0 text-white open:flex open:flex-col"
    >
      <div className="flex h-[56px] shrink-0 items-center justify-end px-10 md:px-20">
        <button
          type="button"
          onClick={onClose}
          className="flex min-h-[44px] items-center gap-10 rounded-sm px-10 text-body font-bold hover:text-white/70 focus-visible:outline-2 focus-visible:outline-white"
        >
          Close
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {file ? (
        <video src={file} autoPlay controls playsInline className="min-h-0 w-full flex-1" />
      ) : (
        <iframe
          src={`https://www.loom.com/embed/${loomId}?autoplay=1&hide_owner=true&hide_share=true&hide_title=true&hideEmbedTopBar=true`}
          title={title}
          allow="autoplay; fullscreen"
          allowFullScreen
          className="min-h-0 w-full flex-1"
        />
      )}
    </dialog>
  );
}
