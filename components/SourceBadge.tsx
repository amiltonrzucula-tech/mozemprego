import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface Props {
  sourceName: string;
  isNewspaper?: boolean;
  size?: "sm" | "md";
}

type SourceConfig = {
  label: string;
  icon: React.ReactNode;
  bg: string;
  fg: string;
  tip?: string;
};

function useSourceConfig(sourceName: string, isNewspaper: boolean, colors: ReturnType<typeof useColors>): SourceConfig {
  const src = sourceName.toLowerCase();

  if (isNewspaper || src.includes("jornal") || src.includes("domingo") || src.includes("pais") || src.includes("savana") || src.includes("noticias")) {
    return {
      label: sourceName,
      icon: <Feather name="file-text" size={10} color="#7c3aed" />,
      bg: "#ede9fe",
      fg: "#7c3aed",
      tip: "jornal",
    };
  }
  if (src.includes("linkedin")) {
    return {
      label: "LinkedIn",
      icon: <MaterialCommunityIcons name="linkedin" size={10} color="#0a66c2" />,
      bg: "#dbeafe",
      fg: "#0a66c2",
      tip: "linkedin",
    };
  }
  if (src.includes("facebook") || src.includes("fb.com")) {
    return {
      label: "Facebook",
      icon: <MaterialCommunityIcons name="facebook" size={10} color="#1877f2" />,
      bg: "#dbeafe",
      fg: "#1877f2",
      tip: "facebook",
    };
  }
  if (src.includes("emprego.co.mz")) {
    return {
      label: "Emprego.co.mz",
      icon: <Feather name="globe" size={10} color="#0ea5e9" />,
      bg: colors.accent,
      fg: colors.primary,
    };
  }
  if (src.includes("mmo")) {
    return {
      label: "MMO",
      icon: <Feather name="globe" size={10} color="#0ea5e9" />,
      bg: colors.accent,
      fg: colors.primary,
    };
  }
  // Default: MozEmprego curated
  return {
    label: "MozEmprego",
    icon: <Feather name="check-circle" size={10} color={colors.primary} />,
    bg: colors.accent,
    fg: colors.primary,
  };
}

export function SourceBadge({ sourceName, isNewspaper = false, size = "sm" }: Props) {
  const colors = useColors();
  const config = useSourceConfig(sourceName, isNewspaper, colors);

  return (
    <View style={[styles.badge, { backgroundColor: config.bg, borderRadius: 6 }]}>
      {config.icon}
      <Text style={[styles.label, { color: config.fg, fontSize: size === "sm" ? 10 : 11 }]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  label: { fontWeight: "600" },
});
