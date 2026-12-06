import type { ReactNode } from "react";

type AvatarSize = "sm" | "md" | "lg";

type AvatarProps = {
  src?: string | null;
  name?: string | null;
  size?: AvatarSize;
  className?: string;
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-lg",
};

function getInitials(name?: string | null): string {
  const clean = (name ?? "").trim();
  if (!clean) return "U";
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Avatar({ src, name, size = "md", className = "" }: AvatarProps): ReactNode {
  const label = name ? `Foto de ${name}` : "Avatar do usuário";

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={label}
        className={`shrink-0 rounded-full border border-line object-cover ${sizeClasses[size]} ${className}`}
      />
    );
  }

  return (
    <span
      aria-label={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-line bg-brand text-white font-semibold ${sizeClasses[size]} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
