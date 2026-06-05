import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import CategoryPillRow from "@/components/CategoryPill";
import JobCard from "@/components/JobCard";
import OnboardingModal from "@/components/OnboardingModal";
import PremiumModal from "@/components/PremiumModal";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { ALL_PROVINCES, inferProvince, type Province } from "@/utils/geoClassifier";

type SourceFilter = "all" | "mozemprego" | "facebook" | "linkedin" | "jornal" | "web";

const SOURCE_CHIPS: Array<{ id: SourceFilter; labelKey: string; icon: React.ReactNode }> = [
  { id: "all", labelKey: "allSources", icon: <Feather name="layers" size={12} color="inherit" /> },
  { id: "mozemprego", labelKey: "sourceMoz", icon: <Feather name="check-circle" size={12} color="inherit" /> },
  { id: "facebook", labelKey: "sourceFacebook", icon: <MaterialCommunityIcons name="facebook" size={12} color="inherit" /> },
  { id: "linkedin", labelKey: "sourceLinkedIn", icon: <MaterialCommunityIcons name="linkedin" size={12} color="inherit" /> },
  { id: "jornal", labelKey: "sourceJornal", icon: <Feather name="file-text" size={12} color="inherit" /> },
  { id: "web", labelKey: "sourceWeb", icon: <Feather name="globe" size={12} color="inherit" /> },
];

function matchesSourceFilter(sourceName: string, isNewspaper: boolean | undefined, filter: SourceFilter): boolean {
  if (filter === "all") return true;
  const src = (sourceName ?? "").toLowerCase();
  if (filter === "jornal") return !!isNewspaper || src.includes("jornal") || src.includes("noticias") || src.includes("domingo") || src.includes("pais") || src.includes("savana");
  if (filter === "linkedin") return src.includes("linkedin");
  if (filter === "facebook") return src.includes("facebook") || src.includes("fb.com");
  if (filter === "web") return src.includes("emprego.co.mz") || src.includes("mmo");
  if (filter === "mozemprego") {
    const isExternalSource =
      src.includes("facebook") || src.includes("fb.com") ||
      src.includes("linkedin") ||
      src.includes("emprego.co.mz") || src.includes("mmo") ||
      !!isNewspaper || src.includes("jornal") || src.includes("noticias") ||
      src.includes("domingo") || src.includes("pais") || src.includes("savana");
    return src.includes("mozemprego") || !isExternalSource;
  }
  return true;
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const t = useTranslation();
  const { profile, jobs, hasApplied, refreshJobs } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");
  const [selectedSource, setSelectedSource] = useState<SourceFilter>("all");
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);
  const [provinceOpen, setProvinceOpen] = useState(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showPremium, setShowPremium] = useState<boolean>(false);

  const firstName = profile.name.split(" ")[0];

  const compatibleJobs = jobs
    .filter((j) => {
      if (hasApplied(j.id)) return false;
      if (selectedCategory !== "Todos" && j.category !== selectedCategory) return false;
      if (!matchesSourceFilter(j.sourceName ?? "MozEmprego", j.isNewspaper, selectedSource)) return false;
      if (selectedProvince) {
        const p = j.province ?? inferProvince(j.location, j.description ?? "");
        if (p !== selectedProvince) return false;
      }
      return true;
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  const topMatches = compatibleJobs.slice(0, 3);
  const matchCount = jobs.filter((j) => !hasApplied(j.id) && j.matchScore >= 70).length;

  function handleRefresh() {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    refreshJobs();
    setTimeout(() => setRefreshing(false), 1200);
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  // Province button label
  const provinceBtnLabel = selectedProvince ?? t.home.allProvinces;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <OnboardingModal />
      <PremiumModal visible={showPremium} onClose={() => setShowPremium(false)} />

      {/* Province picker overlay */}
      {provinceOpen && (
        <Pressable style={styles.provinceOverlay} onPress={() => setProvinceOpen(false)}>
          <Pressable
            style={[
              styles.provincePicker,
              { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.provincePickerTitle, { color: colors.foreground }]}>
              {t.home.provinceFilterLabel}
            </Text>
            <ScrollView style={styles.provinceScroll} showsVerticalScrollIndicator={false}>
              <TouchableOpacity
                style={[
                  styles.provinceItem,
                  selectedProvince === null && { backgroundColor: colors.accent, borderRadius: 8 },
                ]}
                onPress={() => { setSelectedProvince(null); setProvinceOpen(false); }}
              >
                <Text style={[styles.provinceItemText, { color: selectedProvince === null ? colors.primary : colors.foreground, fontWeight: selectedProvince === null ? "700" : "400" }]}>
                  {t.home.allProvinces}
                </Text>
              </TouchableOpacity>
              {ALL_PROVINCES.map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.provinceItem,
                    selectedProvince === p && { backgroundColor: colors.accent, borderRadius: 8 },
                  ]}
                  onPress={() => { setSelectedProvince(p); setProvinceOpen(false); }}
                >
                  <Text style={[styles.provinceItemText, { color: selectedProvince === p ? colors.primary : colors.foreground, fontWeight: selectedProvince === p ? "700" : "400" }]}>
                    {p}
                  </Text>
                  {selectedProvince === p && <Feather name="check" size={14} color={colors.primary} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      )}

      <FlatList
        data={compatibleJobs}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!compatibleJobs.length}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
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
              <View style={styles.headerTop}>
                <View>
                  <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
                    {t.home.greeting(firstName)}
                  </Text>
                  <Text style={[styles.headerTitle, { color: colors.foreground }]}>
                    {t.home.matchCount(matchCount)}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setShowPremium(true)}
                  style={[
                    styles.premiumBtn,
                    { backgroundColor: "#fef3c7", borderRadius: 20 },
                  ]}
                  activeOpacity={0.8}
                >
                  <Feather name="star" size={13} color="#d97706" />
                  <Text style={[styles.premiumBtnText, { color: "#d97706" }]}>
                    {profile.isPremium
                      ? t.home.premium
                      : t.home.trialLeft(profile.freeTrialDaysLeft)}
                  </Text>
                </TouchableOpacity>
              </View>

              {!profile.isPremium && (
                <Pressable
                  onPress={() => setShowPremium(true)}
                  style={[
                    styles.trialBanner,
                    {
                      backgroundColor: colors.accent,
                      borderRadius: colors.radius,
                      borderColor: colors.primary,
                    },
                  ]}
                >
                  <Feather name="zap" size={14} color={colors.primary} />
                  <Text style={[styles.trialText, { color: colors.accentForeground }]}>
                    {t.home.trialBanner(profile.freeTrialDaysLeft)}
                  </Text>
                </Pressable>
              )}

              {/* Province quick-filter */}
              <TouchableOpacity
                onPress={() => setProvinceOpen(true)}
                style={[
                  styles.provinceBtn,
                  {
                    backgroundColor: selectedProvince ? colors.accent : colors.secondary,
                    borderColor: selectedProvince ? colors.primary : colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
                activeOpacity={0.8}
              >
                <Feather name="map" size={13} color={selectedProvince ? colors.primary : colors.mutedForeground} />
                <Text
                  style={[
                    styles.provinceBtnText,
                    { color: selectedProvince ? colors.primary : colors.secondaryForeground, fontWeight: selectedProvince ? "700" : "400" },
                  ]}
                  numberOfLines={1}
                >
                  {provinceBtnLabel}
                </Text>
                <Feather name="chevron-down" size={13} color={selectedProvince ? colors.primary : colors.mutedForeground} />
                {selectedProvince && (
                  <TouchableOpacity
                    onPress={() => setSelectedProvince(null)}
                    hitSlop={8}
                  >
                    <Feather name="x" size={13} color={colors.primary} />
                  </TouchableOpacity>
                )}
              </TouchableOpacity>

              {/* Source filter chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.sourceScroll}
                contentContainerStyle={styles.sourceRow}
              >
                {SOURCE_CHIPS.map((chip) => {
                  const active = selectedSource === chip.id;
                  const chipColor = active ? colors.primaryForeground : colors.secondaryForeground;
                  return (
                    <TouchableOpacity
                      key={chip.id}
                      onPress={() => setSelectedSource(chip.id)}
                      style={[
                        styles.sourceChip,
                        {
                          backgroundColor: active ? colors.primary : colors.secondary,
                          borderColor: active ? colors.primary : colors.border,
                          borderRadius: 20,
                        },
                      ]}
                      activeOpacity={0.8}
                    >
                      <View style={{ opacity: 1 }}>
                        {chip.id === "mozemprego" && <Feather name="check-circle" size={12} color={chipColor} />}
                        {chip.id === "facebook" && <MaterialCommunityIcons name="facebook" size={12} color={chipColor} />}
                        {chip.id === "linkedin" && <MaterialCommunityIcons name="linkedin" size={12} color={chipColor} />}
                        {chip.id === "jornal" && <Feather name="file-text" size={12} color={chipColor} />}
                        {chip.id === "web" && <Feather name="globe" size={12} color={chipColor} />}
                        {chip.id === "all" && <Feather name="layers" size={12} color={chipColor} />}
                      </View>
                      <Text
                        style={[
                          styles.sourceChipText,
                          { color: chipColor, fontWeight: active ? "700" : "400" },
                        ]}
                      >
                        {t.home[chip.labelKey as keyof typeof t.home] as string}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {topMatches.length > 0 && selectedCategory === "Todos" && selectedSource === "all" && !selectedProvince && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                    {t.home.topMatches}
                  </Text>
                  <TouchableOpacity onPress={() => router.push("/explore")} hitSlop={8}>
                    <Text style={[styles.sectionLink, { color: colors.primary }]}>
                      {t.home.seeAll}
                    </Text>
                  </TouchableOpacity>
                </View>

                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push(`/job/${topMatches[0].id}`);
                  }}
                  style={({ pressed }) => [
                    styles.topMatchCard,
                    {
                      backgroundColor: colors.card,
                      borderRadius: colors.radius,
                      borderColor: colors.border,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <View style={styles.topMatchHeader}>
                    <View
                      style={[
                        styles.matchCircle,
                        {
                          backgroundColor:
                            topMatches[0].matchScore >= 85 ? "#dcfce7" : colors.accent,
                          borderRadius: 32,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.matchCircleText,
                          {
                            color:
                              topMatches[0].matchScore >= 85
                                ? "#16a34a"
                                : colors.primary,
                          },
                        ]}
                      >
                        {topMatches[0].matchScore}%
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.topMatchTitle, { color: colors.foreground }]}>
                        {topMatches[0].title}
                      </Text>
                      <Text
                        style={[styles.topMatchCompany, { color: colors.mutedForeground }]}
                      >
                        {topMatches[0].company} · {topMatches[0].location}
                      </Text>
                    </View>
                    <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
                  </View>
                  <Text style={[styles.topMatchSalary, { color: colors.primary }]}>
                    {topMatches[0].salary}
                    {topMatches[0].salaryEstimated ? ` (${t.home.estimated})` : ""}
                  </Text>
                  <Text style={[styles.topMatchHint, { color: colors.success }]}>
                    {t.home.highChance}
                  </Text>
                </Pressable>
              </View>
            )}

            <View style={styles.categorySection}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.foreground, paddingHorizontal: 16 },
                ]}
              >
                {t.home.exploreByArea}
              </Text>
            </View>

            <CategoryPillRow
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />

            <View style={[styles.feedHeader, { paddingHorizontal: 16 }]}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                {selectedCategory === "Todos"
                  ? t.home.recommended
                  : t.categories[selectedCategory] ?? selectedCategory}
              </Text>
              <Text style={[styles.jobCount, { color: colors.mutedForeground }]}>
                {t.home.jobCount(compatibleJobs.length)}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.jobCardWrapper}>
            <JobCard job={item} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="search" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {t.home.noJobs}
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {t.home.noJobsHint}
            </Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: Platform.OS === "web" ? 34 + 84 : 100 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 0,
    gap: 10,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  greeting: { fontSize: 14 },
  headerTitle: { fontSize: 22, fontWeight: "800", marginTop: 2 },
  premiumBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
  },
  premiumBtnText: { fontSize: 12, fontWeight: "700" },
  trialBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
  },
  trialText: { fontSize: 12, flex: 1, lineHeight: 18 },
  provinceBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    alignSelf: "flex-start",
    maxWidth: "100%",
  },
  provinceBtnText: { fontSize: 13, flex: 1 },
  sourceScroll: { marginHorizontal: -16 },
  sourceRow: { flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingBottom: 2 },
  sourceChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderWidth: 1,
  },
  sourceChipText: { fontSize: 12 },
  section: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700" },
  sectionLink: { fontSize: 13, fontWeight: "600" },
  topMatchCard: { padding: 14, borderWidth: 1, gap: 8 },
  topMatchHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  matchCircle: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  matchCircleText: { fontSize: 15, fontWeight: "800" },
  topMatchTitle: { fontSize: 15, fontWeight: "700" },
  topMatchCompany: { fontSize: 12, marginTop: 2 },
  topMatchSalary: { fontSize: 14, fontWeight: "700" },
  topMatchHint: { fontSize: 12, fontWeight: "600" },
  categorySection: { paddingTop: 16, paddingBottom: 4 },
  feedHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
    paddingBottom: 8,
  },
  jobCount: { fontSize: 13 },
  jobCardWrapper: { paddingHorizontal: 16 },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 8,
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 17, fontWeight: "700", textAlign: "center" },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  // Province picker overlay
  provinceOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    zIndex: 100,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  provincePicker: {
    width: "100%",
    maxHeight: 420,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  provincePickerTitle: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
  provinceScroll: { flexGrow: 0 },
  provinceItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  provinceItemText: { fontSize: 14 },
});
