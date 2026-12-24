import type { ComponentProps } from "react";
import Link from "next/link";
import clsx from "clsx";

interface ButtonLinkProps extends ComponentProps<"a"> {
  href: string;
  kind?: "primary" | "secondary"; // orange for the one thing to do; outlined beside it
}

const KINDS = {
  primary: "bg-accent-bold text-bg-primary hover:bg-accent-bold-hover",
  secondary: "border border-border text-text-primary hover:bg-bg-secondary",
};

// A link that looks like a button
export function ButtonLink({ kind = "primary", className, ...props }: ButtonLinkProps) {
  const Tag = props.href.startsWith("/") ? Link : "a";
  return <Tag {...props} className={clsx("inline-flex items-center rounded-sm px-20 py-10 text-body font-bold transition-colors", KINDS[kind], className)} />;
}
