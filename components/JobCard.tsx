import { useUser } from "@clerk/expo";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import {
  Pressable,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useApp, type Job } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";
import { SourceBadge } from "@/components/SourceBadge";

interface JobCardProps {
  job: Job;
  compact?: boolean;
}

function MatchBar({ score }: { score: number }) {
  const colors = useColors();
  const color =
    score >= 85
      ? colors.success
      : score >= 70
        ? colors.warning
        : colors.primary;

  return (
    <View style={styles.matchBarContainer}>
      <View style={[styles.matchBarBg, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.matchBarFill,
            { width: `${score}%` as `${number}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

export default function JobCard({ job, compact = false }: JobCardProps) {
  const colors = useColors();
  const router = useRouter();
  const t = useTranslation();
  const { applyToJob, hasApplied, savedJobs, toggleSavedJob } = useApp();
  const { user } = useUser();

  const applied = hasApplied(job.id);
  const saved = savedJobs.includes(job.id);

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
      applyToJob(job, email);
    }
  }

  function handleSave() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleSavedJob(job.id);
  }

  function handlePress() {
    router.push({ pathname: "/job/[id]", params: { id: job.id } });
  }

  async function handleShare() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const domain = process.env.EXPO_PUBLIC_DOMAIN;
    const url = domain
      ? `https://${domain}/job/${job.id}`
      : `https://mozemprego.co.mz/vagas/${job.id}`;
    const message = t.jobDetail.shareMessage(
      job.title,
      job.company,
      job.location,
      job.salary,
      job.matchScore,
      url,
    );
    await Share.share({ message, title: job.title, url });
  }

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.95 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.logoBox, { backgroundColor: colors.accent }]}>
          <Text style={[styles.logoText, { color: colors.accentForeground }]}>
            {job.company.charAt(0)}
          </Text>
        </View>

        <View style={styles.headerInfo}>
          <Text
            style={[styles.jobTitle, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {job.title}
          </Text>
          <Text
            style={[styles.companyName, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {job.company}
          </Text>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={11} color={colors.mutedForeground} />
            <Text style={[styles.location, { color: colors.mutedForeground }]}>
              {job.location}
            </Text>
          </View>
        </View>

        <TouchableOpacity onPress={handleSave} style={styles.saveBtn} hitSlop={8}>
          <Feather
            name="bookmark"
            size={18}
            color={saved ? colors.primary : colors.mutedForeground}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.badgeRow}>
        {job.sourceName && job.sourceName !== "MozEmprego" && (
          <SourceBadge sourceName={job.sourceName} isNewspaper={job.isNewspaper} />
        )}
        {job.isVerified && (
          <View style={[styles.badge, { backgroundColor: "#dcfce7" }]}>
            <Feather name="check-circle" size={10} color="#16a34a" />
            <Text style={[styles.badgeText, { color: "#16a34a" }]}>
              {t.jobCard.verified}
            </Text>
          </View>
        )}
        {job.isNew && (
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <Text style={[styles.badgeText, { color: colors.accentForeground }]}>
              {t.jobCard.newJob}
            </Text>
          </View>
        )}
        {job.isUrgent && (
          <View style={[styles.badge, { backgroundColor: "#fee2e2" }]}>
            <Feather name="alert-circle" size={10} color="#dc2626" />
            <Text style={[styles.badgeText, { color: "#dc2626" }]}>
              {t.jobCard.urgent}
            </Text>
          </View>
        )}
        {job.applicantsToday >= 15 && (
          <View style={[styles.badge, { backgroundColor: "#fff1f2" }]}>
            <Feather name="trending-up" size={10} color="#e11d48" />
            <Text style={[styles.badgeText, { color: "#e11d48" }]}>
              {t.jobCard.highDemand}
            </Text>
          </View>
        )}
        {!job.isUrgent && job.applicantsToday < 5 && job.postedHoursAgo < 24 && (
          <View style={[styles.badge, { backgroundColor: "#fff7ed" }]}>
            <Feather name="alert-triangle" size={10} color="#ea580c" />
            <Text style={[styles.badgeText, { color: "#ea580c" }]}>
              {t.jobCard.fewSpots}
            </Text>
          </View>
        )}
        {job.isFastApply && (
          <View style={[styles.badge, { backgroundColor: "#fef9c3" }]}>
            <Feather name="zap" size={10} color="#ca8a04" />
            <Text style={[styles.badgeText, { color: "#ca8a04" }]}>
              {t.jobCard.fastApply}
            </Text>
          </View>
        )}
      </View>

      <View style={[styles.salaryRow, { borderTopColor: colors.border }]}>
        <View>
          <Text style={[styles.salary, { color: colors.foreground }]}>
            {job.salary}
          </Text>
          {job.salaryEstimated && (
            <Text style={[styles.estimated, { color: colors.mutedForeground }]}>
              {t.jobCard.estimated}
            </Text>
          )}
        </View>

        <View style={styles.matchContainer}>
          <Text style={[styles.matchScore, { color: matchColor }]}>
            {job.matchScore}%
          </Text>
          <Text style={[styles.matchLabel, { color: colors.mutedForeground }]}>
            {t.jobCard.compatible}
          </Text>
        </View>
      </View>

      {!compact && <MatchBar score={job.matchScore} />}

      {!compact && (
        <View style={styles.footer}>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Feather name="clock" size={11} color={colors.mutedForeground} />
              <Text style={[styles.statText, { color: colors.mutedForeground }]}>
                {t.jobCard.postedAgo(job.postedHoursAgo)}
              </Text>
            </View>
            <View style={styles.stat}>
              <MaterialCommunityIcons
                name="account-multiple"
                size={12}
                color={job.applicantsToday >= 15 ? "#e11d48" : colors.mutedForeground}
              />
              <Text style={[styles.statText, { color: job.applicantsToday >= 15 ? "#e11d48" : colors.mutedForeground, fontWeight: job.applicantsToday >= 15 ? "700" : "400" }]}>
                {t.jobCard.applicantsCount(job.applicantsToday)}
              </Text>
            </View>
            {job.closingSoon && (
              <View style={styles.stat}>
                <Feather name="alert-circle" size={11} color="#f59e0b" />
                <Text style={[styles.statText, { color: "#f59e0b" }]}>
                  {t.jobCard.closingSoon}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.footerRight}>
            <TouchableOpacity
              onPress={handleShare}
              style={[styles.shareBtn, { borderColor: colors.border }]}
              hitSlop={8}
            >
              <Feather name="share-2" size={15} color={colors.mutedForeground} />
            </TouchableOpacity>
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
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.applyBtnText,
                  { color: applied ? colors.mutedForeground : colors.primaryForeground },
                ]}
              >
                {applied ? t.jobCard.applied : t.jobCard.apply}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 10,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  logoText: { fontSize: 18, fontWeight: "700" },
  headerInfo: { flex: 1, gap: 2 },
  jobTitle: { fontSize: 15, fontWeight: "600" },
  companyName: { fontSize: 13 },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  location: { fontSize: 12 },
  saveBtn: { padding: 4 },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: { fontSize: 10, fontWeight: "600" },
  salaryRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingTop: 10,
    marginBottom: 6,
  },
  salary: { fontSize: 14, fontWeight: "700" },
  estimated: { fontSize: 10, marginTop: 1 },
  matchContainer: { alignItems: "flex-end" },
  matchScore: { fontSize: 18, fontWeight: "800" },
  matchLabel: { fontSize: 10 },
  matchBarContainer: { marginBottom: 10 },
  matchBarBg: { height: 4, borderRadius: 2, overflow: "hidden" },
  matchBarFill: { height: 4, borderRadius: 2 },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  statsRow: { flexDirection: "row", gap: 10, flex: 1 },
  stat: { flexDirection: "row", alignItems: "center", gap: 3 },
  statText: { fontSize: 11 },
  footerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  shareBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  applyBtn: { paddingHorizontal: 14, paddingVertical: 8 },
  applyBtnText: { fontSize: 13, fontWeight: "600" },
});
