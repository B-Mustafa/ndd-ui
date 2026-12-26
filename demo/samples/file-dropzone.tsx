"use client"

import { useState } from "react"
import { FileDropzone } from "../../registry/ui/file-dropzone"

export default function Example() {
  const [files, setFiles] = useState<File[]>([])
  return (
    <div style={{ width: "100%", maxWidth: 438, minWidth: 0 }}>
      <FileDropzone
        label="Attachments"
        files={files}
        onFilesChange={setFiles}
        accept=".pdf,.png,.jpg,.jpeg"
        maxFiles={5}
        maxSize={5_000_000}
        maxTotalSize={12_000_000}
      />
      <p
        style={{
          color: "var(--ndd-muted,#62656b)",
          fontSize: 12,
          margin: "1.2em 0 0",
          textAlign: "center",
        }}
      >
        Files stay in this browser.
      </p>
    </div>
  )
}
