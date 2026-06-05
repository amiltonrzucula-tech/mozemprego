import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";

interface ParsedJob {
  title: string;
  company: string;
  location: string;
  province: string;
  salary: string | null;
  deadline: string | null;
  applicationChannel: string;
  applicationContact: string | null;
  category: string;
  companyType: string;
  requirements: string[];
  isUrgent: boolean;
  summary: string;
}

interface Props {
  onClose: () => void;
}

export default function AISpider({ onClose }: Props) {
  const colors = useColors();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ParsedJob | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    if (text.trim().length < 20) {
      setError("Cole o texto completo do anuncio antes de analisar.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      const apiBase = domain ? `https://${domain}` : "http://localhost:8080";
      const res = await fetch(`${apiBase}/api/ai/parse-job`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(90_000),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erro ao analisar.");
        return;
      }
      setResult(data.job as ParsedJob);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setError("Sem ligacao ao servidor. Verifica a tua internet.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setText("");
    setResult(null);
    setError(null);
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={[styles.iconBox, { backgroundColor: colors.primary + "22" }]}>
          <Feather name="cpu" size={16} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Spider IA
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Cola qualquer anuncio do Facebook, WhatsApp ou jornal
          </Text>
        </View>
        <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
          <Feather name="x" size={20} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      {!result ? (
        <>
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: colors.background,
                borderColor: error ? colors.destructive : colors.border,
                color: colors.foreground,
              },
            ]}
            placeholder="Cola aqui o texto do anuncio de emprego..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={6}
            value={text}
            onChangeText={(v) => {
              setText(v);
              if (error) setError(null);
            }}
            textAlignVertical="top"
            maxLength={5000}
          />

          {error ? (
            <Text style={[styles.errorText, { color: colors.destructive }]}>
              {error}
            </Text>
          ) : null}

          <View style={styles.row}>
            <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
              {text.length}/5000
            </Text>
            <TouchableOpacity
              onPress={handleAnalyze}
              disabled={loading || text.trim().length < 20}
              activeOpacity={0.8}
              style={[
                styles.analyzeBtn,
                {
                  backgroundColor:
                    loading || text.trim().length < 20
                      ? colors.primary + "55"
                      : colors.primary,
                  borderRadius: colors.radius,
                },
              ]}
            >
              {loading ? (
                <ActivityIndicator size="small" color={colors.primaryForeground} />
              ) : (
                <Feather name="zap" size={14} color={colors.primaryForeground} />
              )}
              <Text style={[styles.analyzeBtnText, { color: colors.primaryForeground }]}>
                {loading ? "A analisar..." : "Analisar com IA"}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={{ maxHeight: 400 }}
          nestedScrollEnabled
        >
          <View
            style={[
              styles.resultCard,
              { backgroundColor: colors.background, borderColor: colors.border },
            ]}
          >
            <View style={styles.resultTitleRow}>
              {result.isUrgent && (
                <View
                  style={[styles.urgentBadge, { backgroundColor: colors.warning + "22" }]}
                >
                  <Text style={[styles.urgentText, { color: colors.warning }]}>
                    Urgente
                  </Text>
                </View>
              )}
              <Text style={[styles.resultTitle, { color: colors.foreground }]}>
                {result.title}
              </Text>
              <Text style={[styles.resultCompany, { color: colors.primary }]}>
                {result.company}
              </Text>
            </View>

            <Text style={[styles.resultSummary, { color: colors.mutedForeground }]}>
              {result.summary}
            </Text>

            <View style={styles.metaGrid}>
              <InfoRow icon="map-pin" label="Localizacao" value={result.location} colors={colors} />
              <InfoRow icon="layers" label="Provincia" value={result.province} colors={colors} />
              <InfoRow icon="tag" label="Area" value={result.category} colors={colors} />
              <InfoRow icon="building" label="Tipo" value={result.companyType} colors={colors} />
              {result.salary && (
                <InfoRow icon="dollar-sign" label="Salario" value={result.salary} colors={colors} />
              )}
              {result.deadline && (
                <InfoRow icon="calendar" label="Prazo" value={result.deadline} colors={colors} />
              )}
              <InfoRow
                icon="send"
                label="Candidatura"
                value={result.applicationChannel}
                colors={colors}
              />
              {result.applicationContact && (
                <InfoRow
                  icon="phone"
                  label="Contacto"
                  value={result.applicationContact}
                  colors={colors}
                />
              )}
            </View>

            {result.requirements.length > 0 && (
              <View style={{ marginTop: 10 }}>
                <Text
                  style={[styles.reqTitle, { color: colors.foreground }]}
                >
                  Requisitos extraidos:
                </Text>
                {result.requirements.map((r, i) => (
                  <View key={i} style={styles.reqRow}>
                    <Feather name="check" size={12} color={colors.success} />
                    <Text style={[styles.reqText, { color: colors.mutedForeground }]}>
                      {r}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={[styles.row, { marginTop: 10 }]}>
            <TouchableOpacity
              onPress={handleClear}
              activeOpacity={0.7}
              style={[
                styles.clearBtn,
                { borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <Feather name="refresh-cw" size={14} color={colors.mutedForeground} />
              <Text style={[styles.clearBtnText, { color: colors.mutedForeground }]}>
                Analisar outro
              </Text>
            </TouchableOpacity>
            <View
              style={[
                styles.successTag,
                { backgroundColor: colors.success + "22" },
              ]}
            >
              <Feather name="check-circle" size={13} color={colors.success} />
              <Text style={[styles.successTagText, { color: colors.success }]}>
                Vaga estruturada com sucesso
              </Text>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
  colors,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.infoRow}>
      <Feather name={icon} size={12} color={colors.primary} />
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
        {label}:
      </Text>
      <Text
        style={[styles.infoValue, { color: colors.foreground }]}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 15, fontWeight: "700" },
  subtitle: { fontSize: 12 },
  textArea: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 13,
    minHeight: 110,
  },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  charCount: { fontSize: 11 },
  analyzeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  analyzeBtnText: { fontSize: 13, fontWeight: "700" },
  errorText: { fontSize: 12 },
  resultCard: { borderWidth: 1, borderRadius: 12, padding: 14, gap: 8 },
  resultTitleRow: { gap: 2 },
  resultTitle: { fontSize: 17, fontWeight: "800" },
  resultCompany: { fontSize: 13, fontWeight: "600" },
  resultSummary: { fontSize: 13, lineHeight: 19 },
  metaGrid: { gap: 6, marginTop: 6 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  infoLabel: { fontSize: 12, width: 80 },
  infoValue: { fontSize: 12, fontWeight: "600", flex: 1 },
  reqTitle: { fontSize: 13, fontWeight: "700", marginBottom: 4 },
  reqRow: { flexDirection: "row", alignItems: "flex-start", gap: 4, marginBottom: 3 },
  reqText: { fontSize: 12, flex: 1, lineHeight: 18 },
  urgentBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginBottom: 4 },
  urgentText: { fontSize: 11, fontWeight: "700" },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  clearBtnText: { fontSize: 13 },
  successTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  successTagText: { fontSize: 12, fontWeight: "600" },
});
