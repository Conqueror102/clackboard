import Image from "next/image";
import { asset } from "@/content/site";

export function GlassIcon({ name, className = "" }: { name: "Keyboard" | "Lock" | "Feather" | "Signal" | "Laptop" | "Key" | "CircleCheck" | "EyeClosed" | "Sparkle" | "Connect"; className?: string }) {
  return <Image className={`glass-icon ${className}`} src={asset(`/icons/${name}.svg`)} alt="" width={28} height={28} aria-hidden />;
}
