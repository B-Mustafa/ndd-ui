"use client"

import { DeleteButton } from "../../registry/ui/delete-button"

export default function Example() {
  // Preview only. Replace this delay with your request and reject on failure.
  async function deleteFile() {
    await new Promise((resolve) => setTimeout(resolve, 1050))
  }
  return <DeleteButton onDelete={deleteFile} holdDuration={1200} resetAfter={2000} />
}
