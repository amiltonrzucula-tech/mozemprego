import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AISpider from "@/components/AISpider";
import JobCard from "@/components/JobCard";
import {
  EMPTY_FILTERS,
  FilterSheet,
  countActiveFilters,
  type FilterState,
} from "@/components/FilterSheet";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { inferCompanyType, inferProvince } from "@/utils/geoClassifier";

export default function ExploreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { jobs } = useApp();

  const [query, setQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"match" | "salary" | "recent">("match");
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showSpider, setShowSpider] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const activeFilterCount = countActiveFilters(filters);

  function parseSalaryLow(s: string | undefined): number {
    if (!s) return 0;
    const digits = s.replace(/\./g, "").match(/\d+/);
    return digits ? parseInt(digits[0], 10) : 0;
  }

  const filtered = jobs
    .filter((j) => {
      // Text search
      if (query) {
        const q = query.toLowerCase();
        const hit =
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          j.category.toLowerCase().includes(q);
        if (!hit) return false;
      }

      // Province filter - use stored province or infer it on the fly
      if (filters.province) {
        const jobProvince =
          j.province ?? inferProvince(j.location, j.description ?? "");
        if (jobProvince !== filters.province) return false;
      }

      // Company type filter
      if (filters.companyType) {
        const ct = j.companyType ?? inferCompanyType(j.company);
        if (ct !== filters.companyType) return false;
      }

      // Newspaper-only filter
      if (filters.onlyNewspaper && !j.isNewspaper) return false;

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "match") return b.matchScore - a.matchScore;
      if (sortBy === "recent") return a.postedHoursAgo - b.postedHoursAgo;
      if (sortBy === "salary") return parseSalaryLow(b.salary) - parseSalaryLow(a.salary);
      return 0;
    });

  const SORT_OPTIONS: { id: typeof sortBy; label: string }[] = [
    { id: "match", label: t.explore.sortMatch },
    { id: "recent", label: t.explore.sortRecent },
    { id: "salary", label: t.explore.sortSalary },
  ];

  function removeFilter(key: keyof FilterState) {
    setFilters((f) => ({ ...f, [key]: key === "onlyNewspaper" ? false : null }));
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        {/* Title row with filter and IA spider buttons */}
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {t.explore.title}
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => setShowSpider((v) => !v)}
              style={[
                styles.filterBtn,
                {
                  backgroundColor: showSpider ? colors.primary + "22" : colors.secondary,
                  borderColor: showSpider ? colors.primary : colors.border,
                  borderRadius: colors.radius,
                },
              ]}
              activeOpacity={0.8}
            >
              <Feather
                name="cpu"
                size={15}
                color={showSpider ? colors.primary : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.filterBtnText,
                  {
                    color: showSpider ? colors.primary : colors.secondaryForeground,
                    fontWeight: showSpider ? "700" : "400",
                  },
                ]}
              >
                Spider IA
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSheetOpen(true)}
              style={[
                styles.filterBtn,
                {
                  backgroundColor:
                    activeFilterCount > 0 ? colors.primary : colors.secondary,
                  borderColor:
                    activeFilterCount > 0 ? colors.primary : colors.border,
                  borderRadius: colors.radius,
                },
              ]}
              activeOpacity={0.8}
            >
              <Feather
                name="sliders"
                size={15}
                color={
                  activeFilterCount > 0
                    ? colors.primaryForeground
                    : colors.mutedForeground
                }
              />
              <Text
                style={[
                  styles.filterBtnText,
                  {
                    color:
                      activeFilterCount > 0
                        ? colors.primaryForeground
                        : colors.secondaryForeground,
                    fontWeight: activeFilterCount > 0 ? "700" : "400",
                  },
                ]}
              >
                {t.explore.filters}
                {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search bar */}
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.secondary,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Feather name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t.explore.searchPlaceholder}
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
          />
          {!!query && (
            <TouchableOpacity onPress={() => setQuery("")} hitSlop={8}>
              <Feather name="x" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        {/* Sort pills */}
        <View style={styles.sortRow}>
          {SORT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.id}
              onPress={() => setSortBy(opt.id)}
              style={[
                styles.sortBtn,
                {
                  backgroundColor:
                    sortBy === opt.id ? colors.primary : colors.secondary,
                  borderRadius: 20,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.sortBtnText,
                  {
                    color:
                      sortBy === opt.id
                        ? colors.primaryForeground
                        : colors.secondaryForeground,
                    fontWeight: sortBy === opt.id ? "600" : "400",
                  },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Active filter chips */}
        {activeFilterCount > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.activeChipsScroll}
            contentContainerStyle={styles.activeChipsRow}
          >
            {filters.province && (
              <ActiveChip
                label={filters.province}
                onRemove={() => removeFilter("province")}
                colors={colors}
              />
            )}
            {filters.companyType && (
              <ActiveChip
                label={t.explore.companyTypes[filters.companyType] ?? filters.companyType}
                onRemove={() => removeFilter("companyType")}
                colors={colors}
              />
            )}
            {filters.onlyNewspaper && (
              <ActiveChip
                label={t.explore.filterNewspaper}
                onRemove={() => removeFilter("onlyNewspaper")}
                colors={colors}
              />
            )}
            <TouchableOpacity
              onPress={() => setFilters(EMPTY_FILTERS)}
              style={styles.clearAllBtn}
              hitSlop={6}
            >
              <Text style={[styles.clearAllText, { color: colors.mutedForeground }]}>
                {t.explore.filtersClear}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </View>

      {showSpider && (
        <AISpider onClose={() => setShowSpider(false)} />
      )}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <JobCard job={item} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="search" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {t.explore.noResults}
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {activeFilterCount > 0
                ? t.explore.filtersClear
                : t.explore.noResultsHint}
            </Text>
            {activeFilterCount > 0 && (
              <TouchableOpacity
                onPress={() => setFilters(EMPTY_FILTERS)}
                style={[
                  styles.clearFiltersBtn,
                  { backgroundColor: colors.secondary, borderRadius: colors.radius },
                ]}
              >
                <Text style={[styles.clearFiltersBtnText, { color: colors.foreground }]}>
                  {t.explore.filtersClear}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        }
        ListFooterComponent={
          <View style={{ height: Platform.OS === "web" ? 34 + 84 : 100 }} />
        }
      />

      <FilterSheet
        visible={sheetOpen}
        initialFilters={filters}
        onApply={setFilters}
        onClose={() => setSheetOpen(false)}
      />
    </View>
  );
}

function ActiveChip({
  label,
  onRemove,
  colors,
}: {
  label: string;
  onRemove: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <TouchableOpacity
      onPress={onRemove}
      style={[
        styles.activeChip,
        {
          backgroundColor: colors.accent,
          borderColor: colors.primary,
          borderRadius: 20,
        },
      ]}
      activeOpacity={0.75}
    >
      <Text style={[styles.activeChipText, { color: colors.primary }]}>{label}</Text>
      <Feather name="x" size={12} color={colors.primary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 22, fontWeight: "800" },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  filterBtnText: { fontSize: 13 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15 },
  sortRow: { flexDirection: "row", gap: 8 },
  sortBtn: { paddingHorizontal: 12, paddingVertical: 6 },
  sortBtnText: { fontSize: 13 },
  activeChipsScroll: { marginTop: -2 },
  activeChipsRow: { flexDirection: "row", gap: 8, paddingRight: 16, alignItems: "center" },
  activeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
  },
  activeChipText: { fontSize: 12, fontWeight: "600" },
  clearAllBtn: { paddingHorizontal: 4, paddingVertical: 5 },
  clearAllText: { fontSize: 12 },
  list: { padding: 16, paddingTop: 12 },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 17, fontWeight: "700", textAlign: "center" },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  clearFiltersBtn: { marginTop: 4, paddingHorizontal: 20, paddingVertical: 10 },
  clearFiltersBtnText: { fontSize: 14, fontWeight: "600" },
});
