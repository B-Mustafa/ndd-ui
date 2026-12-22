"use client"

import { useState } from "react"
import { PixelHeart } from "../../registry/ui/pixel-heart"

export default function Example() {
  const [liked, setLiked] = useState(false)
  return (
    <PixelHeart
      liked={liked}
      count={liked ? 1300 : 1299}
      onClick={() => setLiked((value) => !value)}
    />
  )
}
