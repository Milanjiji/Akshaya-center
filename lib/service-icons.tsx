import React from "react";
import {
  FileText,
  Globe,
  GraduationCap,
  HeartHandshake,
  IdCard,
  Zap,
} from "lucide-react";

export function getCategoryIcon(iconName: string, size = 22): React.ReactNode {
  switch (iconName) {
    case "IdCard":
      return <IdCard size={size} aria-hidden="true" />;
    case "Zap":
      return <Zap size={size} aria-hidden="true" />;
    case "HeartHandshake":
      return <HeartHandshake size={size} aria-hidden="true" />;
    case "GraduationCap":
      return <GraduationCap size={size} aria-hidden="true" />;
    case "Globe":
      return <Globe size={size} aria-hidden="true" />;
    default:
      return <FileText size={size} aria-hidden="true" />;
  }
}
