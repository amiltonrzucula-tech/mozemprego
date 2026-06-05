import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { ALL_COMPANY_TYPES, ALL_PROVINCES, type CompanyType, type Province } from "@/utils/geoClassifier";

export interface FilterState {
  province: Province | null;
  companyType: CompanyType | null;
  onlyNewspaper: boolean;
}

export const EMPTY_FILTERS: FilterState = {
  province: null,
  companyType: null,
  onlyNewspaper: false,
};

export function countActiveFilters(f: FilterState): number {
  let n = 0;
  if (f.province) n++;
  if (f.companyType) n++;
  if (f.onlyNewspaper) n++;
  return n;
}

interface Props {
  visible: boolean;
  initialFilters: FilterState;
  onApply: (filters: FilterState) => void;
  onClose: () => void;
}

export function FilterSheet({ visible, initialFilters, onApply, onClose }: Props) {
  const colors = useColors();
  const t = useTranslation();
  const insets = useSafeAreaInsets();

  const [draft, setDraft] = useState<FilterState>(initialFilters);

  function handleOpen() {
    setDraft(initialFilters);
  }

  function handleApply() {
    onApply(draft);
    onClose();
  }

  function handleClear() {
    setDraft(EMPTY_FILTERS);
  }

  const activeCount = countActiveFilters(draft);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onShow={handleOpen}
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.background,
            paddingBottom: Math.max(insets.bottom, 24),
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          },
        ]}
      >
        {/* Header */}
        <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} hitSlop={8}>
            <Feather name="x" size={20} color={colors.mutedForeground} />
          </TouchableOpacity>
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
            {t.explore.filtersTitle}
          </Text>
          <TouchableOpacity onPress={handleClear} hitSlop={8}>
            <Text style={[styles.clearBtn, { color: colors.primary }]}>
              {t.explore.filtersClear}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Province section */}
          <SectionHeader
            icon="map"
            label={t.explore.filterProvince}
            colors={colors}
          />
          <View style={styles.chipGrid}>
            <FilterChip
              label={t.explore.filterProvinceAll}
              active={draft.province === null}
              onPress={() => setDraft((d) => ({ ...d, province: null }))}
              colors={colors}
            />
            {ALL_PROVINCES.map((p) => (
              <FilterChip
                key={p}
                label={p}
                active={draft.province === p}
                onPress={() =>
                  setDraft((d) => ({ ...d, province: d.province === p ? null : p }))
                }
                colors={colors}
              />
            ))}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Company type section */}
          <SectionHeader
            icon="briefcase"
            label={t.explore.filterCompanyType}
            colors={colors}
          />
          <View style={styles.chipRow}>
            <FilterChip
              label={t.explore.filterCompanyAll}
              active={draft.companyType === null}
              onPress={() => setDraft((d) => ({ ...d, companyType: null }))}
              colors={colors}
            />
            {ALL_COMPANY_TYPES.map((ct) => (
              <FilterChip
                key={ct}
                label={t.explore.companyTypes[ct] ?? ct}
                active={draft.companyType === ct}
                onPress={() =>
                  setDraft((d) => ({ ...d, companyType: d.companyType === ct ? null : ct }))
                }
                colors={colors}
              />
            ))}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Newspaper toggle */}
          <View style={styles.toggleRow}>
            <View style={styles.toggleLeft}>
              <Feather name="file-text" size={16} color={colors.primary} />
              <View style={styles.toggleTextCol}>
                <Text style={[styles.toggleLabel, { color: colors.foreground }]}>
                  {t.explore.filterNewspaper}
                </Text>
                <Text style={[styles.toggleDesc, { color: colors.mutedForeground }]}>
                  {t.explore.filterNewspaperDesc}
                </Text>
              </View>
            </View>
            <Switch
              value={draft.onlyNewspaper}
              onValueChange={(v) => setDraft((d) => ({ ...d, onlyNewspaper: v }))}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={Platform.OS === "android" ? colors.primaryForeground : undefined}
            />
          </View>
        </ScrollView>

        {/* Apply button */}
        <View style={[styles.applyWrapper, { borderTopColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.applyBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={handleApply}
            activeOpacity={0.85}
          >
            <Text style={[styles.applyBtnText, { color: colors.primaryForeground }]}>
              {activeCount > 0
                ? `${t.explore.filtersApply} (${activeCount})`
                : t.explore.filtersApply}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function SectionHeader({
  icon,
  label,
  colors,
}: {
  icon: string;
  label: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Feather name={icon as any} size={14} color={colors.primary} />
      <Text style={[styles.sectionLabel, { color: colors.foreground }]}>{label}</Text>
    </View>
  );
}

function FilterChip({
  label,
  active,
  onPress,
  colors,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.secondary,
          borderColor: active ? colors.primary : colors.border,
          borderRadius: 20,
        },
      ]}
      activeOpacity={0.75}
    >
      {active && (
        <Feather name="check" size={12} color={colors.primaryForeground} />
      )}
      <Text
        style={[
          styles.chipText,
          { color: active ? colors.primaryForeground : colors.secondaryForeground,
            fontWeight: active ? "600" : "400" },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    maxHeight: "88%",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  sheetTitle: { fontSize: 16, fontWeight: "700" },
  clearBtn: { fontSize: 14, fontWeight: "500" },
  scrollContent: { padding: 20, gap: 0 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionLabel: { fontSize: 13, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  chipGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  chipText: { fontSize: 13 },
  divider: { height: 1, marginBottom: 20 },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 8,
  },
  toggleLeft: { flexDirection: "row", alignItems: "flex-start", gap: 12, flex: 1 },
  toggleTextCol: { flex: 1, gap: 3 },
  toggleLabel: { fontSize: 14, fontWeight: "600" },
  toggleDesc: { fontSize: 12, lineHeight: 17 },
  applyWrapper: {
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  applyBtn: {
    paddingVertical: 14,
    alignItems: "center",
  },
  applyBtnText: { fontSize: 15, fontWeight: "700" },
});
