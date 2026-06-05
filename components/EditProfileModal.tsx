import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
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

const MZ_CITIES = [
  "Maputo",
  "Matola",
  "Beira",
  "Nampula",
  "Chimoio",
  "Tete",
  "Quelimane",
  "Inhambane",
  "Lichinga",
  "Pemba",
  "Nacala",
  "Xai-Xai",
];

const EXP_OPTIONS = [0, 1, 2, 3, 5, 7, 10];

interface Props {
  visible: boolean;
  onClose: () => void;
  initialTab?: "info" | "area" | "location" | "experience";
}

export default function EditProfileModal({ visible, onClose, initialTab = "info" }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { profile, updateProfile } = useApp();

  const [activeTab, setActiveTab] = useState<"info" | "area" | "location" | "experience">(initialTab);
  const [name, setName] = useState(profile.name);
  const [profession, setProfession] = useState(profile.profession);
  const [location, setLocation] = useState(profile.location);
  const [category, setCategory] = useState<JobCategory>(profile.category);
  const [experience, setExperience] = useState(profile.experienceYears);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (visible) {
      setActiveTab(initialTab);
      setName(profile.name);
      setProfession(profile.profession);
      setLocation(profile.location);
      setCategory(profile.category);
      setExperience(profile.experienceYears);
      setSaved(false);
    }
  }, [visible, initialTab]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  function handleSave() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateProfile({
      name: name.trim() || profile.name,
      profession: profession.trim() || profile.profession,
      location,
      category,
      experienceYears: experience,
    });
    setSaved(true);
    setTimeout(() => {
      onClose();
    }, 800);
  }

  const TABS = [
    { key: "info" as const, icon: "user" as const, label: "Info" },
    { key: "area" as const, icon: "briefcase" as const, label: "Área" },
    { key: "location" as const, icon: "map-pin" as const, label: "Local" },
    { key: "experience" as const, icon: "bar-chart-2" as const, label: "Exp." },
  ];

  return (
    <Modal animationType="slide" transparent={false} visible={visible} onRequestClose={onClose}>
      <View
        style={[
          styles.container,
          { backgroundColor: colors.background, paddingTop: topPad },
        ]}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.headerBtn} hitSlop={8}>
            <Feather name="x" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Editar perfil profissional
          </Text>
          <TouchableOpacity onPress={handleSave} style={styles.headerBtn} hitSlop={8}>
            {saved ? (
              <Feather name="check-circle" size={20} color={colors.success} />
            ) : (
              <Text style={{ color: colors.primary, fontWeight: "700", fontSize: 15 }}>
                Guardar
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Tab bar */}
        <View style={[styles.tabBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => {
                  setActiveTab(tab.key);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[
                  styles.tab,
                  active && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
                ]}
                activeOpacity={0.7}
              >
                <Feather name={tab.icon} size={14} color={active ? colors.primary : colors.mutedForeground} />
                <Text
                  style={[
                    styles.tabText,
                    { color: active ? colors.primary : colors.mutedForeground },
                    active && { fontWeight: "700" },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* INFO TAB */}
          {activeTab === "info" && (
            <View style={styles.fields}>
              <View style={[styles.iconHeader, { backgroundColor: colors.accent }]}>
                <Feather name="user" size={22} color={colors.primary} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Dados pessoais
              </Text>
              <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
                O teu nome e título profissional visíveis às empresas.
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.foreground }]}>Nome completo</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="O teu nome"
                  placeholderTextColor={colors.mutedForeground}
                  autoCapitalize="words"
                  style={[
                    styles.input,
                    { backgroundColor: colors.card, color: colors.foreground, borderColor: colors.border },
                  ]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.foreground }]}>Título profissional</Text>
                <TextInput
                  value={profession}
                  onChangeText={setProfession}
                  placeholder="Ex: Engenheiro de Software, Designer..."
                  placeholderTextColor={colors.mutedForeground}
                  style={[
                    styles.input,
                    { backgroundColor: colors.card, color: colors.foreground, borderColor: colors.border },
                  ]}
                />
              </View>
            </View>
          )}

          {/* AREA TAB */}
          {activeTab === "area" && (
            <View style={styles.fields}>
              <View style={[styles.iconHeader, { backgroundColor: colors.accent }]}>
                <Feather name="briefcase" size={22} color={colors.primary} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Área de actuação
              </Text>
              <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
                Escolhe a categoria que melhor descreve o teu trabalho.
              </Text>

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
                        styles.categoryChip,
                        {
                          backgroundColor: active ? colors.primary : colors.card,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                      activeOpacity={0.75}
                    >
                      {active && (
                        <Feather name="check" size={12} color={colors.primaryForeground} />
                      )}
                      <Text
                        style={[
                          styles.categoryChipText,
                          { color: active ? colors.primaryForeground : colors.foreground },
                        ]}
                      >
                        {t.categories[cat] ?? cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* LOCATION TAB */}
          {activeTab === "location" && (
            <View style={styles.fields}>
              <View style={[styles.iconHeader, { backgroundColor: colors.accent }]}>
                <Feather name="map-pin" size={22} color={colors.primary} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Localização
              </Text>
              <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
                Onde te encontras em Moçambique?
              </Text>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.foreground }]}>Cidade</Text>
                <TextInput
                  value={location}
                  onChangeText={setLocation}
                  placeholder="Escreve a tua cidade"
                  placeholderTextColor={colors.mutedForeground}
                  autoCapitalize="words"
                  style={[
                    styles.input,
                    { backgroundColor: colors.card, color: colors.foreground, borderColor: colors.border },
                  ]}
                />
              </View>

              <Text style={[styles.label, { color: colors.mutedForeground, marginTop: 8 }]}>
                Sugestões
              </Text>
              <View style={styles.cityGrid}>
                {MZ_CITIES.map((city) => {
                  const active = location === city;
                  return (
                    <TouchableOpacity
                      key={city}
                      onPress={() => {
                        setLocation(city);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }}
                      style={[
                        styles.cityChip,
                        {
                          backgroundColor: active ? colors.primary : colors.card,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.cityChipText,
                          { color: active ? colors.primaryForeground : colors.foreground },
                        ]}
                      >
                        {city}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* EXPERIENCE TAB */}
          {activeTab === "experience" && (
            <View style={styles.fields}>
              <View style={[styles.iconHeader, { backgroundColor: colors.accent }]}>
                <Feather name="bar-chart-2" size={22} color={colors.primary} />
              </View>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Anos de experiência
              </Text>
              <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
                Quantos anos de experiência profissional tens?
              </Text>

              <View style={styles.expGrid}>
                {EXP_OPTIONS.map((yr) => {
                  const active = experience === yr;
                  return (
                    <TouchableOpacity
                      key={yr}
                      onPress={() => {
                        setExperience(yr);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                      }}
                      style={[
                        styles.expCard,
                        {
                          backgroundColor: active ? colors.primary : colors.card,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.expCardNumber,
                          { color: active ? colors.primaryForeground : colors.foreground },
                        ]}
                      >
                        {yr === 0 ? "0" : `${yr}+`}
                      </Text>
                      <Text
                        style={[
                          styles.expCardLabel,
                          { color: active ? colors.primaryForeground : colors.mutedForeground },
                        ]}
                      >
                        {yr === 0 ? "Sem exp." : yr === 1 ? "ano" : "anos"}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={[styles.expPreview, { backgroundColor: colors.accent, borderRadius: 10 }]}>
                <Feather name="info" size={14} color={colors.primary} />
                <Text style={[styles.expPreviewText, { color: colors.primary }]}>
                  {experience === 0
                    ? "A entrar no mercado de trabalho"
                    : experience === 1
                    ? "1 ano de experiência"
                    : `${experience}+ anos de experiência`}
                  {" "}(melhora a compatibilidade com vagas)
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Save button */}
        <View style={[styles.footer, { borderTopColor: colors.border, paddingBottom: botPad + 8 }]}>
          <TouchableOpacity
            onPress={handleSave}
            style={[styles.saveBtn, { backgroundColor: saved ? colors.success : colors.primary }]}
            activeOpacity={0.85}
          >
            <Feather
              name={saved ? "check-circle" : "save"}
              size={16}
              color={colors.primaryForeground}
            />
            <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
              {saved ? "Guardado!" : "Guardar alterações"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerBtn: { minWidth: 44, alignItems: "center" },
  headerTitle: { fontSize: 16, fontWeight: "700" },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    gap: 5,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabText: { fontSize: 12, fontWeight: "500" },
  content: { paddingHorizontal: 20, paddingTop: 24 },
  fields: { gap: 16 },
  iconHeader: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  sectionTitle: { fontSize: 22, fontWeight: "800", letterSpacing: -0.3 },
  sectionSub: { fontSize: 14, lineHeight: 20, marginBottom: 4 },
  fieldGroup: { gap: 6 },
  label: { fontSize: 13, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  categoryChipText: { fontSize: 13, fontWeight: "500" },
  cityGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
  cityChip: {
    borderWidth: 1.5,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  cityChipText: { fontSize: 13, fontWeight: "500" },
  expGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  expCard: {
    width: "30%",
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    gap: 2,
  },
  expCardNumber: { fontSize: 22, fontWeight: "800" },
  expCardLabel: { fontSize: 11 },
  expPreview: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    marginTop: 4,
  },
  expPreviewText: { fontSize: 13, flex: 1, lineHeight: 18 },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  saveBtnText: { fontSize: 15, fontWeight: "700" },
});
