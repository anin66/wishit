"use client";

import React, { memo, useId } from "react";
import { WishItMark } from "@/lib/brandMark";

export const WishItLogo = memo(function WishItLogo({
  size = 34,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  return (
    <WishItMark
      size={size}
      idPrefix={`logo-${uid}`}
      className={className}
      title="WishIt"
    />
  );
});
