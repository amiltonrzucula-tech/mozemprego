import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface HardSkill {
  skill: string;
  reason: string;
}

interface SoftSkill {
  skill: string;
  reason: string;
}

interface Suggestions {
  hardSkills: HardSkill[];
  softSkills: SoftSkill[];
  professionalSummary: string;
  tips: string[];
}

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function AICoachModal({ visible, onClose }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile } = useApp();

  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestions | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setSuggestions(null);
      setError(null);
      return;
    }
    fetchSuggestions();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  async function fetchSuggestions() {
    setLoading(true);
    setError(null);

    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      const apiBase = domain ? `https://${domain}` : "http://localhost:8080";
      const res = await fetch(`${apiBase}/api/ai/optimize-profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            name: profile.name,
            profession: profile.profession,
            category: profile.category,
            location: profile.location,
            experienceYears: profile.experienceYears,
          },
        }),
        signal: AbortSignal.timeout(90_000),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erro ao obter sugestoes.");
        return;
      }
      setSuggestions(data.suggestions as Suggestions);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        setError("A ligacao demorou demasiado. Tenta novamente.");
      } else {
        setError("Sem ligacao ao servidor. Verifica a tua internet.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    onClose();
  }

  function handleRetry() {
    setSuggestions(null);
    fetchSuggestions();
  }

  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View
          style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}
        >
          <View style={{ flex: 1 }}>
            <View style={styles.titleRow}>
              <View style={[styles.iconBox, { backgroundColor: colors.primary + "22" }]}>
                <Feather name="cpu" size={16} color={colors.primary} />
              </View>
              <Text style={[styles.title, { color: colors.foreground }]}>
                Coach IA
              </Text>
            </View>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Sugestoes personalizadas para o mercado de Mocambique
            </Text>
          </View>
          <TouchableOpacity onPress={handleClose} activeOpacity={0.7} style={styles.closeBtn}>
            <Feather name="x" size={22} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.mutedForeground }]}>
              A analisar o teu perfil...
            </Text>
            <Text style={[styles.loadingSubText, { color: colors.mutedForeground }]}>
              A considerar o mercado de trabalho actual em Mocambique
            </Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Feather name="alert-circle" size={40} color={colors.destructive} />
            <Text style={[styles.errorTitle, { color: colors.foreground }]}>
              Algo correu mal
            </Text>
            <Text style={[styles.errorText, { color: colors.mutedForeground }]}>
              {error}
            </Text>
            <TouchableOpacity
              onPress={handleRetry}
              activeOpacity={0.8}
              style={[
                styles.retryBtn,
                { backgroundColor: colors.primary, borderRadius: colors.radius },
              ]}
            >
              <Feather name="refresh-cw" size={14} color={colors.primaryForeground} />
              <Text style={[styles.retryBtnText, { color: colors.primaryForeground }]}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
        ) : suggestions ? (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 24 }]}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.primary + "15", borderColor: colors.primary + "44" },
              ]}
            >
              <Text style={[styles.sectionLabel, { color: colors.primary }]}>
                Sumario Profissional Sugerido
              </Text>
              <Text style={[styles.summaryText, { color: colors.foreground }]}>
                {suggestions.professionalSummary}
              </Text>
            </View>

            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Feather name="tool" size={14} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Competencias Tecnicas a Destacar
                </Text>
              </View>
              {suggestions.hardSkills.map((hs, i) => (
                <View
                  key={i}
                  style={[
                    styles.skillItem,
                    i < suggestions.hardSkills.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.skillBullet}>
                    <Text style={[styles.skillNum, { color: colors.primary }]}>
                      {i + 1}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.skillName, { color: colors.foreground }]}>
                      {hs.skill}
                    </Text>
                    <Text style={[styles.skillReason, { color: colors.mutedForeground }]}>
                      {hs.reason}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Feather name="users" size={14} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Competencias Comportamentais
                </Text>
              </View>
              {suggestions.softSkills.map((ss, i) => (
                <View
                  key={i}
                  style={[
                    styles.skillItem,
                    i < suggestions.softSkills.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <Feather name="check-circle" size={16} color={colors.success} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.skillName, { color: colors.foreground }]}>
                      {ss.skill}
                    </Text>
                    <Text style={[styles.skillReason, { color: colors.mutedForeground }]}>
                      {ss.reason}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Feather name="target" size={14} color={colors.warning} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Dicas para o Mercado Mocambicano
                </Text>
              </View>
              {suggestions.tips.map((tip, i) => (
                <View
                  key={i}
                  style={[
                    styles.tipItem,
                    i < suggestions.tips.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.tipBullet,
                      { backgroundColor: colors.warning + "22" },
                    ]}
                  >
                    <Feather name="zap" size={11} color={colors.warning} />
                  </View>
                  <Text style={[styles.tipText, { color: colors.foreground }]}>
                    {tip}
                  </Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              onPress={handleRetry}
              activeOpacity={0.7}
              style={[
                styles.refreshBtn,
                { borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <Feather name="refresh-cw" size={14} color={colors.mutedForeground} />
              <Text style={[styles.refreshBtnText, { color: colors.mutedForeground }]}>
                Actualizar analise
              </Text>
            </TouchableOpacity>
          </ScrollView>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 20,
    paddingTop: 24,
    borderBottomWidth: 1,
    gap: 12,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 18, fontWeight: "800" },
  subtitle: { fontSize: 13, marginLeft: 40 },
  closeBtn: { padding: 4 },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 14,
  },
  loadingText: { fontSize: 16, fontWeight: "600", textAlign: "center" },
  loadingSubText: { fontSize: 13, textAlign: "center", lineHeight: 19 },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
  },
  errorTitle: { fontSize: 18, fontWeight: "700" },
  errorText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 8,
  },
  retryBtnText: { fontSize: 14, fontWeight: "700" },
  scroll: { padding: 16, gap: 12 },
  summaryCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  sectionLabel: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  summaryText: { fontSize: 14, lineHeight: 21, fontStyle: "italic" },
  section: { borderWidth: 1, borderRadius: 12, overflow: "hidden" },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  sectionTitle: { fontSize: 14, fontWeight: "700" },
  skillItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  skillBullet: { width: 22, height: 22, alignItems: "center", justifyContent: "center" },
  skillNum: { fontSize: 14, fontWeight: "800" },
  skillName: { fontSize: 14, fontWeight: "600", marginBottom: 2 },
  skillReason: { fontSize: 12, lineHeight: 17 },
  tipItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  tipBullet: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  tipText: { fontSize: 13, lineHeight: 19, flex: 1 },
  refreshBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    paddingVertical: 12,
    marginTop: 4,
  },
  refreshBtnText: { fontSize: 13 },
});
