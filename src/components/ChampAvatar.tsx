import React, { useState } from "react";
import { getChampionPortraitUrl } from "../lib/draftEngine";

interface ChampAvatarProps {
  name: string;
  champId?: string;
  ddragonVersion: string;
  size?: "xs" | "sm" | "md" | "lg";
  dimmed?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: "w-6 h-6 text-[9px]",
  sm: "w-8 h-8 text-[10px]",
  md: "w-10 h-10 text-xs",
  lg: "w-12 h-12 text-sm",
};

export const ChampAvatar: React.FC<ChampAvatarProps> = ({
  name,
  champId,
  ddragonVersion,
  size = "sm",
  dimmed = false,
  className = "",
}) => {
  const [failed, setFailed] = useState(false);
  const safeId = champId || name.replace(/[^A-Za-z0-9]/g, "");
  const url = getChampionPortraitUrl(safeId, ddragonVersion);

  if (failed) {
    return (
      <div
        title={name}
        className={`${SIZE_MAP[size]} rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center font-mono font-bold text-sky-300 shrink-0 ${
          dimmed ? "opacity-35 grayscale" : ""
        } ${className}`}
      >
        {name.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={name}
      title={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`${SIZE_MAP[size]} rounded-md object-cover border border-slate-700/80 shrink-0 ${
        dimmed ? "opacity-30 grayscale" : ""
      } ${className}`}
    />
  );
};
