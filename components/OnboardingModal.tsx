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
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { JobCategory } from "@/context/AppContext";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";

const CATEGORIES: JobCategory[] = [
  "Tecnologia",
  "Saúde",
  "Educação",
  "Engenharia",
  "Construção",
  "Vendas",
  "Marketing",
  "Redes Sociais",
  "Design Gráfico",
  "Finanças",
  "Banco",
  "Contabilidade",
  "Recursos Humanos",
  "Administrativo",
  "Direito",
  "Logística",
  "Turismo",
  "Mineração",
  "Energia",
  "Telecomunicações",
  "Agricultura",
  "Pesca",
  "ONG",
];

const STEPS_ICONS = [
  "user" as const,
  "briefcase" as const,
  "map-pin" as const,
];

export default function OnboardingModal() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { profile, updateProfile } = useApp();

  const [step, setStep] = useState<number>(0);
  const [name, setName] = useState<string>("");
  const [profession, setProfession] = useState<string>("");
  const [cvFileName, setCvFileName] = useState<string | null>(null);
  const [cvUri, setCvUri] = useState<string | null>(null);
  const [cvMimeType, setCvMimeType] = useState<string | null>(null);
  const [cvSize, setCvSize] = useState<number | null>(null);
  const [location, setLocation] = useState<string>("Maputo");
  const [category, setCategory] = useState<JobCategory>("Tecnologia");
  const [experience, setExperience] = useState<number>(1);
  const [cvExtracting, setCvExtracting] = useState<boolean>(false);
  const [cvSuggestions, setCvSuggestions] = useState<{ name: string | null; profession: string | null } | null>(null);

  if (profile.onboardingCompleted) return null;

  const STEPS = [
    {
      icon: STEPS_ICONS[0],
      title: t.onboarding.step0Title,
      subtitle: t.onboarding.step0Subtitle,
    },
    {
      icon: STEPS_ICONS[1],
      title: t.onboarding.step1Title,
      subtitle: t.onboarding.step1Subtitle,
    },
    {
      icon: STEPS_ICONS[2],
      title: t.onboarding.step2Title,
      subtitle: t.onboarding.step2Subtitle,
    },
  ];

  async function pickCV() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "text/plain"],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) return;
      const file = result.assets[0];
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCvFileName(file.name);
      setCvUri(file.uri);
      setCvMimeType(file.mimeType ?? "application/pdf");
      setCvSize(file.size ?? null);
      setCvSuggestions(null);

      // Extract name + profession from CV in background
      setCvExtracting(true);
      try {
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
        const res = await fetch(`${apiBase}/api/ai/extract-cv-info`, {
          method: "POST",
          body: formData,
          signal: AbortSignal.timeout(30_000),
        });
        if (res.ok) {
          const data = await res.json() as { extracted?: { name?: string | null; profession?: string | null } };
          const ext = data.extracted;
          if (ext && (ext.name || ext.profession)) {
            setCvSuggestions({
              name: typeof ext.name === "string" && ext.name !== "null" ? ext.name : null,
              profession: typeof ext.profession === "string" && ext.profession !== "null" ? ext.profession : null,
            });
          }
        }
      } catch {
        // extraction is optional, ignore errors
      } finally {
        setCvExtracting(false);
      }
    } catch {
      // ignore picker errors
    }
  }

  function removeCV() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCvFileName(null);
    setCvUri(null);
    setCvMimeType(null);
    setCvSize(null);
    setCvSuggestions(null);
  }

  function formatFileSize(bytes: number | null): string {
    if (!bytes) return "";
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  }

  function handleComplete() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateProfile({
      name: name.trim() || "Utilizador",
      profession: profession.trim() || "Profissional",
      location,
      category,
      experienceYears: experience,
      cvUploaded: !!cvFileName,
      cvFileName: cvFileName,
      cvFileSize: cvSize,
      cvUri: cvUri,
      onboardingCompleted: true,
    });
  }

  function nextStep() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep((s) => s + 1);
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;
  const currentStep = STEPS[step];

  return (
    <Modal animationType="slide" transparent={false} visible={true}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
            paddingTop: topPad,
            paddingBottom: botPad,
          },
        ]}
      >
        <View style={styles.topBar}>
          <View style={styles.brand}>
            <View style={[styles.brandDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.brandText, { color: colors.foreground }]}>
              {t.onboarding.brand}
            </Text>
          </View>
          <Text style={[styles.stepCounter, { color: colors.mutedForeground }]}>
            {t.onboarding.stepOf(step + 1, STEPS.length)}
          </Text>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.primary,
                width: `${((step + 1) / STEPS.length) * 100}%`,
              },
            ]}
          />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.stepHeader}>
            <View style={[styles.iconContainer, { backgroundColor: colors.accent }]}>
              <Feather name={currentStep.icon} size={28} color={colors.primary} />
            </View>
            <Text style={[styles.heading, { color: colors.foreground }]}>
              {currentStep.title}
            </Text>
            <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
              {currentStep.subtitle}
            </Text>
          </View>

          {step === 0 && (
            <View style={styles.fields}>
              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.foreground }]}>
                  {t.onboarding.nameLabel}
                </Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder={t.onboarding.namePlaceholder}
                  placeholderTextColor={colors.mutedForeground}
                  autoCapitalize="words"
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.secondary,
                      color: colors.foreground,
                      borderColor: colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                />
                {cvSuggestions?.name && (
                  <TouchableOpacity
                    onPress={() => {
                      setName(cvSuggestions.name!);
                      setCvSuggestions((s) => s ? { ...s, name: null } : null);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    activeOpacity={0.8}
                    style={[styles.suggestionChip, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "55" }]}
                  >
                    <Feather name="cpu" size={11} color={colors.primary} />
                    <Text style={[styles.suggestionChipLabel, { color: colors.mutedForeground }]}>
                      Sugestao do CV:
                    </Text>
                    <Text style={[styles.suggestionChipValue, { color: colors.primary }]} numberOfLines={1}>
                      {cvSuggestions.name}
                    </Text>
                    <View style={[styles.suggestionUseBtn, { backgroundColor: colors.primary }]}>
                      <Text style={[styles.suggestionUseBtnText, { color: colors.primaryForeground }]}>
                        Usar
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.foreground }]}>
                  {t.onboarding.professionLabel}
                </Text>
                <TextInput
                  value={profession}
                  onChangeText={setProfession}
                  placeholder={t.onboarding.professionPlaceholder}
                  placeholderTextColor={colors.mutedForeground}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.secondary,
                      color: colors.foreground,
                      borderColor: colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                />
                {cvSuggestions?.profession && (
                  <TouchableOpacity
                    onPress={() => {
                      setProfession(cvSuggestions.profession!);
                      setCvSuggestions((s) => s ? { ...s, profession: null } : null);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    activeOpacity={0.8}
                    style={[styles.suggestionChip, { backgroundColor: colors.primary + "18", borderColor: colors.primary + "55" }]}
                  >
                    <Feather name="cpu" size={11} color={colors.primary} />
                    <Text style={[styles.suggestionChipLabel, { color: colors.mutedForeground }]}>
                      Sugestao do CV:
                    </Text>
                    <Text style={[styles.suggestionChipValue, { color: colors.primary }]} numberOfLines={1}>
                      {cvSuggestions.profession}
                    </Text>
                    <View style={[styles.suggestionUseBtn, { backgroundColor: colors.primary }]}>
                      <Text style={[styles.suggestionUseBtnText, { color: colors.primaryForeground }]}>
                        Usar
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.field}>
                <View style={styles.cvLabelRow}>
                  <Text style={[styles.label, { color: colors.foreground }]}>
                    {t.onboarding.cvLabel}
                  </Text>
                  <View style={[styles.optionalBadge, { backgroundColor: colors.accent }]}>
                    <Text style={[styles.optionalText, { color: colors.mutedForeground }]}>
                      Opcional
                    </Text>
                  </View>
                </View>

                {cvFileName ? (
                  <View
                    style={[
                      styles.cvFileBox,
                      { backgroundColor: colors.success + "14", borderColor: colors.success + "55" },
                    ]}
                  >
                    <View style={[styles.cvFileIcon, { backgroundColor: colors.success + "22" }]}>
                      <Feather name="file-text" size={18} color={colors.success} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.cvFileName, { color: colors.foreground }]}
                        numberOfLines={1}
                      >
                        {cvFileName}
                      </Text>
                      {cvSize ? (
                        <Text style={[styles.cvFileSize, { color: colors.mutedForeground }]}>
                          {formatFileSize(cvSize)}
                        </Text>
                      ) : null}
                    </View>
                    <View style={styles.cvActions}>
                      <TouchableOpacity onPress={pickCV} activeOpacity={0.7} style={styles.cvActionBtn}>
                        <Feather name="refresh-cw" size={14} color={colors.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={removeCV} activeOpacity={0.7} style={styles.cvActionBtn}>
                        <Feather name="x" size={14} color={colors.destructive} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={pickCV}
                    activeOpacity={0.8}
                    style={[
                      styles.cvUploadBtn,
                      { borderColor: colors.border, borderRadius: colors.radius, backgroundColor: colors.card },
                    ]}
                  >
                    <Feather name="upload" size={16} color={colors.primary} />
                    <Text style={[styles.cvUploadBtnText, { color: colors.primary }]}>
                      {t.onboarding.cvUpload}
                    </Text>
                    <Text style={[styles.cvFormatHint, { color: colors.mutedForeground }]}>
                      PDF ou TXT
                    </Text>
                  </TouchableOpacity>
                )}

                {cvExtracting && (
                  <View style={styles.cvExtractingRow}>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={[styles.cvExtractingText, { color: colors.mutedForeground }]}>
                      A ler o teu CV com IA...
                    </Text>
                  </View>
                )}

                <View style={styles.cvHintRow}>
                  <Feather name="send" size={11} color={colors.mutedForeground} />
                  <Text style={[styles.cvHintText, { color: colors.mutedForeground }]}>
                    {t.onboarding.cvHint}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {step === 1 && (
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => {
                      setCategory(cat);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    style={[
                      styles.categoryOption,
                      {
                        backgroundColor: active ? colors.primary : colors.card,
                        borderColor: active ? colors.primary : colors.border,
                        borderRadius: colors.radius,
                      },
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.categoryOptionText,
                        { color: active ? colors.primaryForeground : colors.foreground },
                      ]}
                    >
                      {t.categories[cat] ?? cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {step === 2 && (
            <View style={styles.fields}>
              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.foreground }]}>
                  {t.onboarding.cityLabel}
                </Text>
                <TextInput
                  value={location}
                  onChangeText={setLocation}
                  placeholder={t.onboarding.cityPlaceholder}
                  placeholderTextColor={colors.mutedForeground}
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.secondary,
                      color: colors.foreground,
                      borderColor: colors.border,
                      borderRadius: colors.radius,
                    },
                  ]}
                />
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.foreground }]}>
                  {t.onboarding.experienceLabel}
                </Text>
                <View style={styles.expRow}>
                  {[0, 1, 2, 3, 5, 7, 10].map((yr) => {
                    const active = experience === yr;
                    return (
                      <TouchableOpacity
                        key={yr}
                        onPress={() => {
                          setExperience(yr);
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }}
                        style={[
                          styles.expBtn,
                          {
                            backgroundColor: active ? colors.primary : colors.card,
                            borderColor: active ? colors.primary : colors.border,
                            borderRadius: colors.radius,
                          },
                        ]}
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            styles.expBtnText,
                            { color: active ? colors.primaryForeground : colors.foreground },
                          ]}
                        >
                          {yr === 0 ? "0" : `${yr}+`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <TouchableOpacity
            onPress={step < STEPS.length - 1 ? nextStep : handleComplete}
            style={[
              styles.btn,
              { backgroundColor: colors.primary, borderRadius: colors.radius },
            ]}
            activeOpacity={0.85}
          >
            <Text style={[styles.btnText, { color: colors.primaryForeground }]}>
              {step < STEPS.length - 1
                ? t.onboarding.continueBtn
                : t.onboarding.finishBtn}
            </Text>
            <Feather
              name={step < STEPS.length - 1 ? "arrow-right" : "check"}
              size={18}
              color={colors.primaryForeground}
            />
          </TouchableOpacity>

          {step > 0 && (
            <TouchableOpacity
              onPress={() => setStep((s) => s - 1)}
              style={styles.backBtn}
              hitSlop={8}
            >
              <Feather name="arrow-left" size={15} color={colors.mutedForeground} />
              <Text style={[styles.backBtnText, { color: colors.mutedForeground }]}>
                {t.onboarding.backBtn}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  brandDot: { width: 8, height: 8, borderRadius: 4 },
  brandText: { fontSize: 15, fontWeight: "700", letterSpacing: 0.2 },
  stepCounter: { fontSize: 13, fontWeight: "500" },
  progressTrack: {
    height: 3,
    marginHorizontal: 20,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 2 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 20, paddingTop: 32 },
  stepHeader: { gap: 12, marginBottom: 28 },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  heading: {
    fontSize: 26,
    fontWeight: "800",
    lineHeight: 33,
    letterSpacing: -0.3,
  },
  subheading: { fontSize: 14, lineHeight: 22 },
  fields: { gap: 20 },
  field: { gap: 8 },
  cvLabelRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  optionalBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  optionalText: { fontSize: 11, fontWeight: "600" },
  label: { fontSize: 13, fontWeight: "600", letterSpacing: 0.1 },
  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },
  cvUploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderStyle: "dashed",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cvUploadBtnText: { fontSize: 14, fontWeight: "600", flex: 1 },
  cvFormatHint: { fontSize: 12 },
  cvFileBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  cvFileIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cvFileName: { fontSize: 13, fontWeight: "600" },
  cvFileSize: { fontSize: 11, marginTop: 1 },
  cvActions: { flexDirection: "row", gap: 4 },
  cvActionBtn: { padding: 6 },
  cvHintRow: { flexDirection: "row", alignItems: "flex-start", gap: 6, marginTop: 2 },
  cvHintText: { fontSize: 11, lineHeight: 15, flex: 1 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  categoryOption: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  categoryOptionText: { fontSize: 13, fontWeight: "500" },
  expRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  expBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    minWidth: 50,
    alignItems: "center",
    borderWidth: 1,
  },
  expBtnText: { fontSize: 13, fontWeight: "600" },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 4,
    borderTopWidth: 1,
    gap: 10,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    gap: 8,
  },
  btnText: { fontSize: 15, fontWeight: "700" },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    gap: 4,
  },
  backBtnText: { fontSize: 13 },
  cvExtractingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  cvExtractingText: { fontSize: 12 },
  suggestionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  suggestionChipLabel: { fontSize: 11 },
  suggestionChipValue: { fontSize: 12, fontWeight: "600", flex: 1 },
  suggestionUseBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  suggestionUseBtnText: { fontSize: 11, fontWeight: "700" },
});
