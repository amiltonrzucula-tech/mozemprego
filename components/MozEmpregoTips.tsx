import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { buildJobInsights, type SummaryItem, type TipItem } from "@/utils/localInsights";
import type { Job } from "@/context/AppContext";

interface Props {
  job: Job;
}

export function MozEmpregoTips({ job }: Props) {
  const colors = useColors();
  const { profile } = useApp();
  const [expanded, setExpanded] = useState(true);

  const sourceName: string = (job as any).sourceName ?? "MozEmprego";
  const sourceUrl: string = (job as any).sourceUrl ?? "";
  const sourceUrls: Array<{ name: string; url: string }> = (job as any).sourceUrls ?? [{ name: sourceName, url: sourceUrl }];

  const lang = profile.language;

  const insights = buildJobInsights({
    company: job.company,
    location: job.location,
    salary: job.salary,
    salaryEstimated: job.salaryEstimated,
    category: job.category,
    requirements: job.requirements,
    description: job.description,
    postedHoursAgo: job.postedHoursAgo,
    sourceName,
    sourceUrl,
    sourceUrls,
    userLocation: profile.location,
  });

  function tipText(tip: TipItem) {
    return lang === "en" ? tip.textEn : tip.textPt;
  }

  function summaryLabel(s: SummaryItem) {
    return lang === "en" ? s.labelEn : s.labelPt;
  }

  function summaryValue(s: SummaryItem) {
    return lang === "en" ? s.valueEn : s.valuePt;
  }

  return (
    <View style={styles.wrapper}>
      {/* Quick 4-point summary */}
      <View
        style={[
          styles.summaryCard,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
          {lang === "en" ? "Quick Summary" : "Resumo Rapido"}
        </Text>
        {insights.quickSummary.map((item) => (
          <View key={item.labelPt} style={styles.summaryRow}>
            <View style={[styles.iconBox, { backgroundColor: colors.accent }]}>
              <Feather name={item.icon as any} size={13} color={colors.primary} />
            </View>
            <View style={styles.summaryTextCol}>
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                {summaryLabel(item)}
              </Text>
              <Text style={[styles.summaryValue, { color: colors.foreground }]} numberOfLines={2}>
                {summaryValue(item)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* MozEmprego contextual tips */}
      <View
        style={[
          styles.tipsCard,
          { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
        ]}
      >
        <TouchableOpacity
          style={styles.tipsHeader}
          onPress={() => setExpanded((v) => !v)}
          activeOpacity={0.7}
          hitSlop={8}
        >
          <View style={styles.tipsHeaderLeft}>
            <Feather name="bar-chart-2" size={15} color={colors.primary} />
            <Text style={[styles.tipsHeaderTitle, { color: colors.foreground }]}>
              {lang === "en" ? "MozEmprego Insights" : "Dicas MozEmprego"}
            </Text>
          </View>
          <Feather
            name={expanded ? "chevron-up" : "chevron-down"}
            size={16}
            color={colors.mutedForeground}
          />
        </TouchableOpacity>

        {expanded && (
          <View style={styles.tipsList}>
            {insights.tips.map((tip, i) => (
              <View
                key={i}
                style={[
                  styles.tipRow,
                  i < insights.tips.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <Feather name={tip.icon as any} size={13} color={colors.mutedForeground} />
                <Text style={[styles.tipText, { color: colors.foreground }]}>
                  {tipText(tip)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Multiple source chips */}
        {expanded && sourceUrls.length > 1 && (
          <View style={[styles.sourceLinksRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.sourceLinksLabel, { color: colors.mutedForeground }]}>
              {lang === "en" ? "Also on:" : "Tambem em:"}
            </Text>
            {sourceUrls.map((s) => (
              <TouchableOpacity
                key={s.url}
                onPress={() => s.url && Linking.openURL(s.url)}
                style={[styles.sourceChip, { backgroundColor: colors.accent, borderRadius: 6 }]}
              >
                <Text style={[styles.sourceChipText, { color: colors.primary }]}>{s.name}</Text>
                <Feather name="external-link" size={11} color={colors.primary} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* View on original source */}
      {sourceUrl && !sourceUrl.includes("mozemprego") && (
        <TouchableOpacity
          style={[styles.sourceBtn, { borderColor: colors.border, borderRadius: colors.radius }]}
          onPress={() => Linking.openURL(sourceUrl)}
          activeOpacity={0.75}
        >
          <Feather name="external-link" size={14} color={colors.mutedForeground} />
          <Text style={[styles.sourceBtnText, { color: colors.mutedForeground }]}>
            {lang === "en" ? `View on ${sourceName}` : `Ver em ${sourceName}`}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 12, marginBottom: 20 },

  summaryCard: { borderWidth: 1, padding: 14, gap: 12 },
  sectionLabel: { fontSize: 14, fontWeight: "700", marginBottom: 2 },
  summaryRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  iconBox: {
    width: 26,
    height: 26,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 1,
  },
  summaryTextCol: { flex: 1, gap: 1 },
  summaryLabel: { fontSize: 11, fontWeight: "500", textTransform: "uppercase", letterSpacing: 0.4 },
  summaryValue: { fontSize: 13, fontWeight: "600", lineHeight: 18 },

  tipsCard: { borderWidth: 1, overflow: "hidden" },
  tipsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  tipsHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  tipsHeaderTitle: { fontSize: 14, fontWeight: "700" },
  tipsList: { paddingHorizontal: 14, paddingBottom: 4 },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 10,
  },
  tipText: { fontSize: 13, lineHeight: 19, flex: 1 },

  sourceLinksRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sourceLinksLabel: { fontSize: 12 },
  sourceChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  sourceChipText: { fontSize: 12, fontWeight: "600" },

  sourceBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderWidth: 1,
  },
  sourceBtnText: { fontSize: 13 },
});
