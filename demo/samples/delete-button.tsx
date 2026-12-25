"use client"

import { DeleteButton } from "../../registry/ui/delete-button"

export default function Example() {
  // Preview only. Replace this delay with your request and reject on failure.
  async function deleteFile() {
    await new Promise((resolve) => setTimeout(resolve, 1650))
  }
  return <DeleteButton onDelete={deleteFile} resetAfter={2000} />
}
