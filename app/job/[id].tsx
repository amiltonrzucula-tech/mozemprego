import { useUser } from "@clerk/expo";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { MozEmpregoTips } from "@/components/MozEmpregoTips";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const t = useTranslation();
  const { jobs, applyToJob, hasApplied, savedJobs, toggleSavedJob } = useApp();
  const { user } = useUser();

  const job = jobs.find((j) => j.id === id);
  const applied = job ? hasApplied(job.id) : false;
  const saved = job ? savedJobs.includes(job.id) : false;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!job) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>
          {t.jobDetail.notFound}
        </Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[styles.backLink, { color: colors.primary }]}>
            {t.jobDetail.back}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const matchColor =
    job.matchScore >= 85
      ? colors.success
      : job.matchScore >= 70
        ? colors.warning
        : colors.primary;

  function handleApply() {
    if (!applied) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const email = user?.primaryEmailAddress?.emailAddress;
      applyToJob(job!, email);
    }
  }

  function handleSave() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleSavedJob(job!.id);
  }

  async function handleShare() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const domain = process.env.EXPO_PUBLIC_DOMAIN;
    const url = domain
      ? `https://${domain}/job/${job!.id}`
      : `https://mozemprego.co.mz/vagas/${job!.id}`;
    const message = t.jobDetail.shareMessage(
      job!.title,
      job!.company,
      job!.location,
      job!.salary,
      job!.matchScore,
      url,
    );
    await Share.share({ message, title: job!.title, url });
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: topPad + 8,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text
          style={[styles.topBarTitle, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {t.jobDetail.title}
        </Text>
        <View style={styles.topBarActions}>
          <TouchableOpacity onPress={handleShare} hitSlop={8}>
            <Feather name="share-2" size={22} color={colors.mutedForeground} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSave} hitSlop={8}>
            <Feather
              name="bookmark"
              size={22}
              color={saved ? colors.primary : colors.mutedForeground}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 100 }]}
      >
        <View style={styles.companyHeader}>
          <View
            style={[styles.logoBox, { backgroundColor: colors.accent, borderRadius: 14 }]}
          >
            <Text style={[styles.logoText, { color: colors.accentForeground }]}>
              {job.company.charAt(0)}
            </Text>
          </View>
          <Text style={[styles.jobTitle, { color: colors.foreground }]}>
            {job.title}
          </Text>
          <Text style={[styles.company, { color: colors.mutedForeground }]}>
            {job.company}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Feather name="map-pin" size={13} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                {job.location}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Feather name="clock" size={13} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                {job.postedHoursAgo < 24
                  ? t.jobDetail.postedHours(job.postedHoursAgo)
                  : t.jobDetail.postedDays(Math.floor(job.postedHoursAgo / 24))}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.badgesGrid}>
          {job.isVerified && (
            <View style={[styles.badge, { backgroundColor: "#dcfce7" }]}>
              <Feather name="check-circle" size={13} color="#16a34a" />
              <Text style={[styles.badgeText, { color: "#16a34a" }]}>
                {t.jobDetail.verified}
              </Text>
            </View>
          )}
          {job.isNew && (
            <View style={[styles.badge, { backgroundColor: colors.accent }]}>
              <Text style={[styles.badgeText, { color: colors.accentForeground }]}>
                {t.jobDetail.newJob}
              </Text>
            </View>
          )}
          {job.isUrgent && (
            <View style={[styles.badge, { backgroundColor: "#fee2e2" }]}>
              <Feather name="alert-circle" size={13} color="#dc2626" />
              <Text style={[styles.badgeText, { color: "#dc2626" }]}>
                {t.jobDetail.urgent}
              </Text>
            </View>
          )}
          {job.closingSoon && (
            <View style={[styles.badge, { backgroundColor: "#fef3c7" }]}>
              <Feather name="clock" size={13} color="#d97706" />
              <Text style={[styles.badgeText, { color: "#d97706" }]}>
                {t.jobDetail.closingSoon}
              </Text>
            </View>
          )}
        </View>

        <View
          style={[
            styles.matchCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <View style={styles.matchRow}>
            <View>
              <Text style={[styles.matchLabel, { color: colors.mutedForeground }]}>
                {t.jobDetail.compatibility}
              </Text>
              <Text style={[styles.matchScore, { color: matchColor }]}>
                {job.matchScore}%
              </Text>
              {job.matchScore >= 85 && (
                <Text style={[styles.matchHint, { color: colors.success }]}>
                  {t.jobDetail.highChance}
                </Text>
              )}
            </View>
            <View>
              <Text style={[styles.matchLabel, { color: colors.mutedForeground }]}>
                {t.jobDetail.salary}
              </Text>
              <Text style={[styles.salaryValue, { color: colors.foreground }]}>
                {job.salary}
              </Text>
              {job.salaryEstimated && (
                <Text style={[styles.estimatedLabel, { color: colors.mutedForeground }]}>
                  {t.jobDetail.estimated}
                </Text>
              )}
            </View>
          </View>
          <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${job.matchScore}%` as `${number}%`,
                  backgroundColor: matchColor,
                },
              ]}
            />
          </View>
          <View style={styles.applicantsRow}>
            <MaterialCommunityIcons
              name="account-multiple"
              size={14}
              color={colors.mutedForeground}
            />
            <Text style={[styles.applicantsText, { color: colors.mutedForeground }]}>
              {t.jobDetail.applicantsToday(job.applicantsToday)}
            </Text>
          </View>
        </View>

        <MozEmpregoTips job={job} />

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {t.jobDetail.descriptionTitle}
          </Text>
          <Text style={[styles.description, { color: colors.foreground }]}>
            {job.description}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {t.jobDetail.requirementsTitle}
          </Text>
          <View style={styles.reqList}>
            {job.requirements.map((req) => (
              <View key={req} style={styles.reqRow}>
                <View style={[styles.reqDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.reqText, { color: colors.foreground }]}>
                  {req}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {t.jobDetail.aboutCompany}
          </Text>
          <View
            style={[
              styles.companyCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: colors.radius,
              },
            ]}
          >
            <View style={[styles.smallLogo, { backgroundColor: colors.accent }]}>
              <Text style={[styles.smallLogoText, { color: colors.accentForeground }]}>
                {job.company.charAt(0)}
              </Text>
            </View>
            <View>
              <Text style={[styles.companyCardName, { color: colors.foreground }]}>
                {job.company}
              </Text>
              <Text style={[styles.companyCardSub, { color: colors.mutedForeground }]}>
                {job.category} · {job.location}
              </Text>
            </View>
            {job.isVerified && (
              <View style={styles.verifiedBadge}>
                <Feather name="check-circle" size={14} color="#16a34a" />
                <Text style={[styles.verifiedText, { color: "#16a34a" }]}>
                  {t.jobDetail.confirmed}
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.border,
            paddingBottom: botPad + 12,
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleApply}
          disabled={applied}
          style={[
            styles.applyBtn,
            {
              backgroundColor: applied ? colors.muted : colors.primary,
              borderRadius: colors.radius,
            },
          ]}
          activeOpacity={0.85}
        >
          <Text
            style={[
              styles.applyBtnText,
              {
                color: applied ? colors.mutedForeground : colors.primaryForeground,
              },
            ]}
          >
            {applied ? t.jobDetail.applied : t.jobDetail.apply}
          </Text>
          {!applied && (
            <Feather name="send" size={16} color={colors.primaryForeground} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notFoundText: { fontSize: 16 },
  backLink: { fontSize: 15, fontWeight: "600" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  topBarActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
    textAlign: "center",
    marginHorizontal: 8,
  },
  scroll: { paddingHorizontal: 16, paddingTop: 16 },
  companyHeader: { alignItems: "center", gap: 6, marginBottom: 16 },
  logoBox: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  logoText: { fontSize: 24, fontWeight: "700" },
  jobTitle: { fontSize: 20, fontWeight: "800", textAlign: "center" },
  company: { fontSize: 14, textAlign: "center" },
  metaRow: { flexDirection: "row", gap: 16, marginTop: 4 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 13 },
  badgesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
    justifyContent: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: { fontSize: 12, fontWeight: "600" },
  matchCard: { padding: 16, borderWidth: 1, gap: 10, marginBottom: 14 },
  matchRow: { flexDirection: "row", justifyContent: "space-between" },
  matchLabel: { fontSize: 12, marginBottom: 2 },
  matchScore: { fontSize: 32, fontWeight: "800" },
  matchHint: { fontSize: 11, fontWeight: "600" },
  salaryValue: { fontSize: 16, fontWeight: "700" },
  estimatedLabel: { fontSize: 11 },
  progressBarBg: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressBarFill: { height: 6, borderRadius: 3 },
  applicantsRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  applicantsText: { fontSize: 12 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 10 },
  description: { fontSize: 14, lineHeight: 22 },
  reqList: { gap: 8 },
  reqRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  reqDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    flexShrink: 0,
  },
  reqText: { fontSize: 14, lineHeight: 22, flex: 1 },
  companyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderWidth: 1,
  },
  smallLogo: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  smallLogoText: { fontSize: 16, fontWeight: "700" },
  companyCardName: { fontSize: 14, fontWeight: "600" },
  companyCardSub: { fontSize: 12, marginTop: 2 },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginLeft: "auto",
  },
  verifiedText: { fontSize: 12, fontWeight: "600" },
  bottomBar: { paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1 },
  applyBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  applyBtnText: { fontSize: 16, fontWeight: "700" },
});
