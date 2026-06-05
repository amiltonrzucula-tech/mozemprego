import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Application, ApplicationStatus } from "@/context/AppContext";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";

const STATUS_CONFIG: Record<
  ApplicationStatus,
  { color: string; bg: string; icon: string }
> = {
  Enviado: { color: "#2563eb", bg: "#dbeafe", icon: "send" },
  "Em análise": { color: "#d97706", bg: "#fef3c7", icon: "clock" },
  Rejeitado: { color: "#dc2626", bg: "#fee2e2", icon: "x-circle" },
  Aceite: { color: "#16a34a", bg: "#dcfce7", icon: "check-circle" },
};

function PulsingDot({ color }: { color: string }) {
  const anim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 0.2, duration: 700, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);
  return (
    <Animated.View
      style={{
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: color,
        opacity: anim,
        marginRight: 4,
      }}
    />
  );
}

function ApplicationCard({ application }: { application: Application }) {
  const colors = useColors();
  const router = useRouter();
  const t = useTranslation();
  const { profile } = useApp();
  const cfg = STATUS_CONFIG[application.status];
  const date = new Date(application.appliedAt);
  const locale = profile.language === "en" ? "en-US" : "pt-MZ";
  const dateStr = date.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
  });

  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: "/job/[id]",
          params: { id: application.job.id },
        })
      }
      style={({ pressed }) => [
        styles.appCard,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.95 : 1,
        },
      ]}
    >
      <View style={styles.appCardHeader}>
        <View style={[styles.logoBox, { backgroundColor: colors.accent }]}>
          <Text style={[styles.logoText, { color: colors.accentForeground }]}>
            {application.job.company.charAt(0)}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={[styles.appTitle, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {application.job.title}
          </Text>
          <Text
            style={[styles.appCompany, { color: colors.mutedForeground }]}
            numberOfLines={1}
          >
            {application.job.company}
          </Text>
        </View>
        <Text style={[styles.appDate, { color: colors.mutedForeground }]}>
          {dateStr}
        </Text>
      </View>

      <View style={styles.appCardFooter}>
        <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
          {application.status === "Em análise" ? (
            <PulsingDot color={cfg.color} />
          ) : (
            <Feather name={cfg.icon as "send"} size={11} color={cfg.color} />
          )}
          <Text style={[styles.statusText, { color: cfg.color }]}>
            {t.applications.statuses[application.status] ?? application.status}
          </Text>
        </View>
        <Text style={[styles.appSalary, { color: colors.primary }]}>
          {application.job.salary}
        </Text>
      </View>
    </Pressable>
  );
}

export default function ApplicationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { applications } = useApp();
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | "Todos">("Todos");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered =
    filterStatus === "Todos"
      ? applications
      : applications.filter((a) => a.status === filterStatus);

  const counts: Record<string, number> = {
    Todos: applications.length,
    Enviado: applications.filter((a) => a.status === "Enviado").length,
    "Em análise": applications.filter((a) => a.status === "Em análise").length,
    Aceite: applications.filter((a) => a.status === "Aceite").length,
    Rejeitado: applications.filter((a) => a.status === "Rejeitado").length,
  };

  const filterOptions: (ApplicationStatus | "Todos")[] = [
    "Todos",
    "Enviado",
    "Em análise",
    "Aceite",
    "Rejeitado",
  ];

  function filterLabel(opt: ApplicationStatus | "Todos") {
    if (opt === "Todos") return t.applications.filterAll;
    return t.applications.statuses[opt] ?? opt;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        ListHeaderComponent={
          <View>
            <View
              style={[
                styles.header,
                {
                  paddingTop: topPad + 12,
                  backgroundColor: colors.background,
                },
              ]}
            >
              <Text style={[styles.title, { color: colors.foreground }]}>
                {t.applications.title}
              </Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                {t.applications.subtitle(applications.length)}
              </Text>
            </View>

            <FlatList
              horizontal
              data={filterOptions}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => setFilterStatus(item)}
                  style={[
                    styles.filterBtn,
                    {
                      backgroundColor:
                        filterStatus === item ? colors.primary : colors.secondary,
                      borderRadius: 20,
                    },
                  ]}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.filterBtnText,
                      {
                        color:
                          filterStatus === item
                            ? colors.primaryForeground
                            : colors.secondaryForeground,
                        fontWeight: filterStatus === item ? "600" : "400",
                      },
                    ]}
                  >
                    {filterLabel(item)} ({counts[item] ?? 0})
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <ApplicationCard application={item} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="inbox" size={48} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {t.applications.noApplications}
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {t.applications.noApplicationsHint}
            </Text>
          </View>
        }
        ListFooterComponent={
          <View style={{ height: Platform.OS === "web" ? 34 + 84 : 100 }} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12 },
  title: { fontSize: 22, fontWeight: "800" },
  subtitle: { fontSize: 14, marginTop: 2 },
  filterRow: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 7 },
  filterBtnText: { fontSize: 13 },
  cardWrapper: { paddingHorizontal: 16, marginBottom: 10 },
  appCard: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 10 },
  appCardHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { fontSize: 16, fontWeight: "700" },
  appTitle: { fontSize: 14, fontWeight: "600" },
  appCompany: { fontSize: 12, marginTop: 2 },
  appDate: { fontSize: 11, flexShrink: 0 },
  appCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: { fontSize: 12, fontWeight: "600" },
  appSalary: { fontSize: 13, fontWeight: "700" },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 17, fontWeight: "700", textAlign: "center" },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
});
