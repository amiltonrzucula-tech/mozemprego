import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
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

import { useColors } from "@/hooks/useColors";

interface Gap {
  gap: string;
  suggestion: string;
}

interface Improvement {
  section: string;
  tip: string;
}

interface MatchingJob {
  title: string;
  company: string;
  matchReason: string;
}

interface CVAnalysis {
  score: number;
  scoreLabel: string;
  strengths: string[];
  gaps: Gap[];
  improvements: Improvement[];
  matchingJobs: MatchingJob[];
  overallAssessment: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
}

function ScoreRing({ score, label, colors }: { score: number; label: string; colors: ReturnType<typeof useColors> }) {
  const color =
    score >= 80 ? colors.success :
    score >= 60 ? colors.primary :
    score >= 40 ? colors.warning :
    colors.destructive;

  return (
    <View style={[scoreRingStyles.wrapper, { borderColor: color + "33", backgroundColor: color + "11" }]}>
      <Text style={[scoreRingStyles.number, { color }]}>{score}</Text>
      <Text style={[scoreRingStyles.label, { color }]}>{label}</Text>
      <Text style={[scoreRingStyles.sub, { color: colors.mutedForeground }]}>em 100</Text>
    </View>
  );
}

const scoreRingStyles = StyleSheet.create({
  wrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    gap: 0,
  },
  number: { fontSize: 28, fontWeight: "800", lineHeight: 32 },
  label: { fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  sub: { fontSize: 10 },
});

export default function CVAnalysisModal({ visible, onClose }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<CVAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  async function pickAndAnalyze() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "text/plain"],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setFileName(file.name);
      setAnalysis(null);
      setError(null);
      setLoading(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      const apiBase = domain ? `https://${domain}` : "http://localhost:8080";

      const formData = new FormData();

      if (Platform.OS === "web") {
        const response = await fetch(file.uri);
        const blob = await response.blob();
        formData.append("cv", blob, file.name);
      } else {
        formData.append("cv", {
          uri: file.uri,
          name: file.name,
          type: file.mimeType ?? "application/pdf",
        } as unknown as Blob);
      }

      const res = await fetch(`${apiBase}/api/ai/analyze-cv`, {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(150_000),
      });

      const data = await res.json() as { analysis?: CVAnalysis; error?: string };

      if (!res.ok) {
        setError(data.error ?? "Erro ao analisar o CV.");
        return;
      }

      setAnalysis(data.analysis as CVAnalysis);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setError("A analise demorou demasiado tempo. Tenta novamente com um CV mais pequeno.");
      } else {
        setError("Nao foi possivel analisar o CV. Verifica a tua ligacao.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    onClose();
  }

  function handleReset() {
    setAnalysis(null);
    setError(null);
    setFileName(null);
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
          <View style={{ flex: 1 }}>
            <View style={styles.titleRow}>
              <View style={[styles.iconBox, { backgroundColor: colors.success + "22" }]}>
                <Feather name="file-text" size={16} color={colors.success} />
              </View>
              <Text style={[styles.title, { color: colors.foreground }]}>
                Analisar CV com IA
              </Text>
            </View>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Compara o teu CV com as vagas disponiveis em Mocambique
            </Text>
          </View>
          <TouchableOpacity onPress={handleClose} activeOpacity={0.7} style={styles.closeBtn}>
            <Feather name="x" size={22} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.success} />
            <Text style={[styles.loadingTitle, { color: colors.foreground }]}>
              A analisar o teu CV...
            </Text>
            {fileName ? (
              <Text style={[styles.loadingFile, { color: colors.mutedForeground }]}>
                {fileName}
              </Text>
            ) : null}
            <Text style={[styles.loadingNote, { color: colors.mutedForeground }]}>
              A comparar com vagas actuais e gerar recomendacoes
            </Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Feather name="alert-circle" size={40} color={colors.destructive} />
            <Text style={[styles.errorTitle, { color: colors.foreground }]}>
              Algo correu mal
            </Text>
            <Text style={[styles.errorText, { color: colors.mutedForeground }]}>
              {error}
            </Text>
            <TouchableOpacity
              onPress={handleReset}
              activeOpacity={0.8}
              style={[styles.retryBtn, { backgroundColor: colors.success, borderRadius: colors.radius }]}
            >
              <Feather name="upload" size={14} color="#fff" />
              <Text style={[styles.retryBtnText, { color: "#fff" }]}>
                Tentar com outro ficheiro
              </Text>
            </TouchableOpacity>
          </View>
        ) : analysis ? (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 24 }]}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.scoreRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <ScoreRing score={analysis.score} label={analysis.scoreLabel} colors={colors} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.assessmentText, { color: colors.foreground }]}>
                  {analysis.overallAssessment}
                </Text>
                {fileName ? (
                  <View style={styles.fileRow}>
                    <Feather name="paperclip" size={11} color={colors.mutedForeground} />
                    <Text style={[styles.fileNameText, { color: colors.mutedForeground }]}>
                      {fileName.length > 28 ? fileName.slice(0, 26) + "..." : fileName}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Feather name="check-circle" size={14} color={colors.success} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Pontos Fortes
                </Text>
              </View>
              {analysis.strengths.map((s, i) => (
                <View
                  key={i}
                  style={[
                    styles.listItem,
                    i < analysis.strengths.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                  ]}
                >
                  <View style={[styles.dotBox, { backgroundColor: colors.success + "22" }]}>
                    <Feather name="check" size={11} color={colors.success} />
                  </View>
                  <Text style={[styles.listText, { color: colors.foreground }]}>{s}</Text>
                </View>
              ))}
            </View>

            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Feather name="alert-triangle" size={14} color={colors.warning} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Lacunas Identificadas
                </Text>
              </View>
              {analysis.gaps.map((g, i) => (
                <View
                  key={i}
                  style={[
                    styles.gapItem,
                    i < analysis.gaps.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                  ]}
                >
                  <View style={[styles.dotBox, { backgroundColor: colors.warning + "22" }]}>
                    <Feather name="alert-triangle" size={11} color={colors.warning} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.gapTitle, { color: colors.foreground }]}>{g.gap}</Text>
                    <Text style={[styles.gapSuggestion, { color: colors.mutedForeground }]}>
                      {g.suggestion}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Feather name="edit-3" size={14} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Melhorias Sugeridas
                </Text>
              </View>
              {analysis.improvements.map((imp, i) => (
                <View
                  key={i}
                  style={[
                    styles.impItem,
                    i < analysis.improvements.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.impSection, { color: colors.primary }]}>{imp.section}</Text>
                    <Text style={[styles.impTip, { color: colors.foreground }]}>{imp.tip}</Text>
                  </View>
                </View>
              ))}
            </View>

            {analysis.matchingJobs.length > 0 && (
              <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.sectionHeader}>
                  <Feather name="briefcase" size={14} color={colors.primary} />
                  <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                    Vagas que Combinam Contigo
                  </Text>
                </View>
                {analysis.matchingJobs.map((job, i) => (
                  <View
                    key={i}
                    style={[
                      styles.jobItem,
                      i < analysis.matchingJobs.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                    ]}
                  >
                    <View style={[styles.jobNumBox, { backgroundColor: colors.primary + "18" }]}>
                      <Text style={[styles.jobNum, { color: colors.primary }]}>{i + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.jobTitle, { color: colors.foreground }]}>{job.title}</Text>
                      <Text style={[styles.jobCompany, { color: colors.mutedForeground }]}>{job.company}</Text>
                      <Text style={[styles.jobReason, { color: colors.primary }]}>{job.matchReason}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <TouchableOpacity
              onPress={pickAndAnalyze}
              activeOpacity={0.8}
              style={[styles.uploadAgainBtn, { borderColor: colors.border, borderRadius: colors.radius }]}
            >
              <Feather name="upload" size={14} color={colors.mutedForeground} />
              <Text style={[styles.uploadAgainText, { color: colors.mutedForeground }]}>
                Analisar outro CV
              </Text>
            </TouchableOpacity>
          </ScrollView>
        ) : (
          <View style={styles.center}>
            <View style={[styles.uploadBox, { borderColor: colors.border, backgroundColor: colors.card }]}>
              <View style={[styles.uploadIcon, { backgroundColor: colors.success + "18" }]}>
                <Feather name="upload-cloud" size={36} color={colors.success} />
              </View>
              <Text style={[styles.uploadTitle, { color: colors.foreground }]}>
                Envia o teu CV
              </Text>
              <Text style={[styles.uploadDesc, { color: colors.mutedForeground }]}>
                A IA analisa o teu curriculum e compara com as vagas reais disponiveis no mercado mocambicano.
              </Text>

              <View style={[styles.formatRow, { backgroundColor: colors.accent }]}>
                <Feather name="file" size={13} color={colors.mutedForeground} />
                <Text style={[styles.formatText, { color: colors.mutedForeground }]}>
                  PDF ou ficheiro de texto - maximo 5 MB
                </Text>
              </View>

              <TouchableOpacity
                onPress={pickAndAnalyze}
                activeOpacity={0.85}
                style={[styles.pickBtn, { backgroundColor: colors.success, borderRadius: colors.radius }]}
              >
                <Feather name="upload" size={16} color="#fff" />
                <Text style={styles.pickBtnText}>Seleccionar ficheiro</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.infoBox, { borderColor: colors.border }]}>
              {[
                { icon: "shield" as const, text: "O ficheiro e processado de forma segura e nao e guardado" },
                { icon: "target" as const, text: "Compara o teu CV com vagas reais activas em Mocambique" },
                { icon: "trending-up" as const, text: "Recebe uma pontuacao e sugestoes concretas de melhoria" },
              ].map((item, i) => (
                <View key={i} style={styles.infoItem}>
                  <Feather name={item.icon} size={13} color={colors.primary} />
                  <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                    {item.text}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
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
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  loadingTitle: { fontSize: 17, fontWeight: "700", textAlign: "center" },
  loadingFile: { fontSize: 13, textAlign: "center", fontStyle: "italic" },
  loadingNote: { fontSize: 13, textAlign: "center", lineHeight: 19 },
  errorTitle: { fontSize: 18, fontWeight: "700" },
  errorText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 4,
  },
  retryBtnText: { fontSize: 14, fontWeight: "700" },
  uploadBox: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 24,
    alignItems: "center",
    gap: 12,
  },
  uploadIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  uploadTitle: { fontSize: 20, fontWeight: "800" },
  uploadDesc: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  formatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  formatText: { fontSize: 12 },
  pickBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginTop: 4,
    width: "100%",
    justifyContent: "center",
  },
  pickBtnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
  infoBox: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  infoItem: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  infoText: { fontSize: 13, lineHeight: 18, flex: 1 },
  scroll: { padding: 16, gap: 12 },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  assessmentText: { fontSize: 13, lineHeight: 19, flex: 1 },
  fileRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 8 },
  fileNameText: { fontSize: 11, fontStyle: "italic" },
  section: { borderWidth: 1, borderRadius: 12, overflow: "hidden" },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  sectionTitle: { fontSize: 14, fontWeight: "700" },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  dotBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  listText: { fontSize: 13, lineHeight: 18, flex: 1 },
  gapItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  gapTitle: { fontSize: 13, fontWeight: "600", marginBottom: 2 },
  gapSuggestion: { fontSize: 12, lineHeight: 17 },
  impItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  impSection: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 3 },
  impTip: { fontSize: 13, lineHeight: 18 },
  jobItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  jobNumBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  jobNum: { fontSize: 13, fontWeight: "800" },
  jobTitle: { fontSize: 13, fontWeight: "600" },
  jobCompany: { fontSize: 12, marginBottom: 2 },
  jobReason: { fontSize: 12, fontStyle: "italic" },
  uploadAgainBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    paddingVertical: 12,
    marginTop: 4,
  },
  uploadAgainText: { fontSize: 13 },
});
