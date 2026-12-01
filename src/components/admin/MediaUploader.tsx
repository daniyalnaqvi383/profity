"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadImage } from "./MediaPicker";

export default function MediaUploader() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="flex items-center gap-3">
      {error ? <span role="alert" className="text-sm text-bad">{error}</span> : null}
      <label className="inline-flex h-10 cursor-pointer items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-ink">
        {busy ? "Uploading…" : "Upload images"}
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={busy}
          onChange={async (e) => {
            const files = Array.from(e.target.files ?? []);
            setBusy(true);
            setError("");
            try {
              for (const f of files) await uploadImage(f);
              router.refresh();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Upload failed.");
            } finally {
              setBusy(false);
              e.target.value = "";
            }
          }}
        />
      </label>
    </div>
  );
}
