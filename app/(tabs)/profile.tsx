import { useAuth } from "@clerk/expo";
import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AICoachModal from "@/components/AICoachModal";
import CVAnalysisModal from "@/components/CVAnalysisModal";
import EditProfileModal from "@/components/EditProfileModal";
import HowItWorksModal from "@/components/HowItWorksModal";
import PremiumModal from "@/components/PremiumModal";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { profile, updateProfile, applications } = useApp();
  const [showPremium, setShowPremium] = useState<boolean>(false);
  const [showEdit, setShowEdit] = useState<boolean>(false);
  const [showHowItWorks, setShowHowItWorks] = useState<boolean>(false);
  const [showCoach, setShowCoach] = useState<boolean>(false);
  const [showCVAnalysis, setShowCVAnalysis] = useState<boolean>(false);
  const [editTab, setEditTab] = useState<"info" | "area" | "location" | "experience">("info");
  const { signOut } = useAuth();
  const router = useRouter();

  async function handleSignOut() {
    Alert.alert(
      t.profile.signOut ?? "Terminar sessão",
      t.profile.signOutConfirm ?? "Tens a certeza que queres sair?",
      [
        { text: t.common?.cancel ?? "Cancelar", style: "cancel" },
        {
          text: t.profile.signOut ?? "Sair",
          style: "destructive",
          onPress: async () => {
            await signOut();
            router.replace("/(auth)/sign-in");
          },
        },
      ],
    );
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const statsData = [
    {
      label: t.profile.statsApplications,
      value: applications.length,
      icon: "send" as const,
    },
    {
      label: t.profile.statsInReview,
      value: applications.filter((a) => a.status === "Em análise").length,
      icon: "clock" as const,
    },
    {
      label: t.profile.statsAccepted,
      value: applications.filter((a) => a.status === "Aceite").length,
      icon: "check-circle" as const,
    },
  ];

  function handleLanguageToggle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateProfile({ language: profile.language === "pt" ? "en" : "pt" });
  }

  function handleThemeToggle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateProfile({ theme: profile.theme === "light" ? "dark" : "light" });
  }

  function openEdit(tab: "info" | "area" | "location" | "experience") {
    setEditTab(tab);
    setShowEdit(true);
  }

  async function pickCvFile() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "text/plain",
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      const fileSizeKb = file.size ? Math.round(file.size / 1024) : null;
      const displaySize = fileSizeKb
        ? fileSizeKb >= 1024
          ? `${(fileSizeKb / 1024).toFixed(1)} MB`
          : `${fileSizeKb} KB`
        : null;

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      updateProfile({
        cvUploaded: true,
        cvFileName: file.name,
        cvFileSize: file.size ?? null,
        cvUri: file.uri,
      });

      Alert.alert(
        "CV carregado com sucesso!",
        `Ficheiro: ${file.name}${displaySize ? `\nTamanho: ${displaySize}` : ""}\n\nO teu curriculum vitae está agora associado ao teu perfil.`,
        [{ text: "OK" }],
      );
    } catch {
      Alert.alert("Erro", "Não foi possível carregar o CV. Tenta novamente.");
    }
  }

  async function handleCvUpload() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (profile.cvUploaded && profile.cvFileName) {
      Alert.alert(
        "Curriculum Vitae",
        `Ficheiro actual: ${profile.cvFileName}\n\nO que queres fazer?`,
        [
          { text: "Cancelar", style: "cancel" },
          {
            text: "Remover CV",
            style: "destructive",
            onPress: () => {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              updateProfile({ cvUploaded: false, cvFileName: null, cvFileSize: null, cvUri: null });
            },
          },
          {
            text: "Substituir",
            onPress: pickCvFile,
          },
        ],
      );
      return;
    }

    pickCvFile();
  }

  function handleResetOnboarding() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    updateProfile({ onboardingCompleted: false });
    router.replace("/(tabs)");
  }

  async function handleShareApp() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const isPt = profile.language === "pt";
    const message = isPt
      ? "Encontra emprego em Moçambique com o MozEmprego! A app inteligente que te mostra vagas compatíveis com o teu perfil.\n\nhttps://mozemprego.co.mz"
      : "Find jobs in Mozambique with MozEmprego! The smart app that shows you jobs compatible with your profile.\n\nhttps://mozemprego.co.mz";
    await Share.share({ message, title: "MozEmprego" });
  }

  const menuItems = [
    {
      icon: "file-text" as const,
      label: t.profile.cv,
      value: profile.cvUploaded && profile.cvFileName
        ? profile.cvFileName.length > 20
          ? profile.cvFileName.substring(0, 18) + "…"
          : profile.cvFileName
        : profile.cvUploaded
        ? t.profile.cvLoaded
        : t.profile.cvNotLoaded,
      onPress: handleCvUpload,
      color: profile.cvUploaded ? colors.success : colors.warning,
    },
    {
      icon: "map-pin" as const,
      label: t.profile.location,
      value: profile.location,
      onPress: () => openEdit("location"),
      color: colors.primary,
    },
    {
      icon: "briefcase" as const,
      label: t.profile.area,
      value: profile.category,
      onPress: () => openEdit("area"),
      color: colors.primary,
    },
    {
      icon: "bar-chart-2" as const,
      label: t.profile.experience,
      value: t.profile.experienceValue(profile.experienceYears),
      onPress: () => openEdit("experience"),
      color: colors.primary,
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <PremiumModal visible={showPremium} onClose={() => setShowPremium(false)} />
      <EditProfileModal
        visible={showEdit}
        onClose={() => setShowEdit(false)}
        initialTab={editTab}
      />
      <HowItWorksModal visible={showHowItWorks} onClose={() => setShowHowItWorks(false)} />
      <AICoachModal visible={showCoach} onClose={() => setShowCoach(false)} />
      <CVAnalysisModal visible={showCVAnalysis} onClose={() => setShowCVAnalysis(false)} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 12, paddingBottom: botPad + 80 },
        ]}
      >
        <TouchableOpacity
          onPress={() => openEdit("info")}
          activeOpacity={0.8}
          style={[
            styles.profileCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.avatarText, { color: colors.primaryForeground }]}>
              {profile.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text style={[styles.name, { color: colors.foreground }]}>
              {profile.name}
            </Text>
            <Feather name="edit-2" size={13} color={colors.mutedForeground} />
          </View>
          <Text style={[styles.profession, { color: colors.mutedForeground }]}>
            {profile.profession}
          </Text>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={12} color={colors.mutedForeground} />
            <Text style={[styles.location, { color: colors.mutedForeground }]}>
              {profile.location}
            </Text>
          </View>

          {profile.isPremium ? (
            <View style={[styles.premiumChip, { backgroundColor: "#fef3c7" }]}>
              <Feather name="star" size={12} color="#d97706" />
              <Text style={[styles.premiumChipText, { color: "#d97706" }]}>
                {t.profile.premiumActive(profile.premiumPlan ?? "")}
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => setShowPremium(true)}
              style={[
                styles.upgradeBadge,
                { backgroundColor: colors.primary, borderRadius: 20 },
              ]}
              activeOpacity={0.85}
            >
              <Feather name="star" size={12} color={colors.primaryForeground} />
              <Text
                style={[styles.upgradeBadgeText, { color: colors.primaryForeground }]}
              >
                {t.profile.activatePremium}
              </Text>
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        <View style={[styles.statsRow, { gap: 10 }]}>
          {statsData.map((s) => (
            <View
              key={s.label}
              style={[
                styles.statBox,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderRadius: colors.radius,
                },
              ]}
            >
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {s.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.menuSection,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Text style={[styles.menuSectionTitle, { color: colors.foreground }]}>
            {t.profile.sectionProfessional}
          </Text>

          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setShowCoach(true);
            }}
            activeOpacity={0.85}
            style={[
              styles.coachBanner,
              { backgroundColor: colors.primary + "18", borderColor: colors.primary + "44" },
            ]}
          >
            <View style={[styles.coachIconBox, { backgroundColor: colors.primary + "22" }]}>
              <Feather name="cpu" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.coachTitle, { color: colors.primary }]}>
                Melhorar Perfil com IA
              </Text>
              <Text style={[styles.coachSubtitle, { color: colors.mutedForeground }]}>
                Sugestoes de competencias para o mercado mocambicano
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setShowCVAnalysis(true);
            }}
            activeOpacity={0.85}
            style={[
              styles.coachBanner,
              { backgroundColor: colors.success + "14", borderColor: colors.success + "44" },
            ]}
          >
            <View style={[styles.coachIconBox, { backgroundColor: colors.success + "22" }]}>
              <Feather name="file-text" size={18} color={colors.success} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.coachTitle, { color: colors.success }]}>
                Analisar CV com IA
              </Text>
              <Text style={[styles.coachSubtitle, { color: colors.mutedForeground }]}>
                Compara o teu curriculum com vagas reais disponiveis
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.success} />
          </TouchableOpacity>

          {menuItems.map((item, idx) => (
            <TouchableOpacity
              key={item.label}
              onPress={item.onPress}
              activeOpacity={0.7}
              style={[
                styles.menuItem,
                idx < menuItems.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={[styles.menuIconBox, { backgroundColor: colors.accent }]}>
                <Feather name={item.icon} size={15} color={item.color} />
              </View>
              <Text style={[styles.menuLabel, { color: colors.foreground }]}>
                {item.label}
              </Text>
              <Text style={[styles.menuValue, { color: colors.mutedForeground }]}>
                {item.value}
              </Text>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          ))}
        </View>

        <View
          style={[
            styles.menuSection,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Text style={[styles.menuSectionTitle, { color: colors.foreground }]}>
            {t.profile.sectionPreferences}
          </Text>

          <View
            style={[
              styles.menuItem,
              { borderBottomWidth: 1, borderBottomColor: colors.border },
            ]}
          >
            <View style={[styles.menuIconBox, { backgroundColor: colors.accent }]}>
              <Feather name="globe" size={15} color={colors.primary} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.foreground }]}>
              {t.profile.language}
            </Text>
            <Text style={[styles.menuValue, { color: colors.mutedForeground }]}>
              {profile.language === "pt" ? t.profile.languagePt : t.profile.languageEn}
            </Text>
            <Switch
              value={profile.language === "en"}
              onValueChange={handleLanguageToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.primaryForeground}
            />
          </View>

          <View
            style={[
              styles.menuItem,
              { borderBottomWidth: 1, borderBottomColor: colors.border },
            ]}
          >
            <View style={[styles.menuIconBox, { backgroundColor: colors.accent }]}>
              <Feather name="moon" size={15} color={colors.primary} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.foreground }]}>
              {t.profile.theme}
            </Text>
            <Text style={[styles.menuValue, { color: colors.mutedForeground }]}>
              {profile.theme === "dark" ? t.profile.themeDark : t.profile.themeLight}
            </Text>
            <Switch
              value={profile.theme === "dark"}
              onValueChange={handleThemeToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.primaryForeground}
            />
          </View>

          <TouchableOpacity
            onPress={handleResetOnboarding}
            activeOpacity={0.7}
            style={styles.menuItem}
          >
            <View style={[styles.menuIconBox, { backgroundColor: colors.accent }]}>
              <Feather name="refresh-cw" size={15} color={colors.primary} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.foreground }]}>
              {t.profile.resetProfile}
            </Text>
            <Feather
              name="chevron-right"
              size={16}
              color={colors.mutedForeground}
              style={{ marginLeft: "auto" }}
            />
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.menuSection,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderRadius: colors.radius,
            },
          ]}
        >
          <Text style={[styles.menuSectionTitle, { color: colors.foreground }]}>
            {t.profile.sectionMore}
          </Text>

          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setShowHowItWorks(true);
            }}
            activeOpacity={0.7}
            style={[styles.menuItem, { borderBottomWidth: 1, borderBottomColor: colors.border }]}
          >
            <View style={[styles.menuIconBox, { backgroundColor: colors.accent }]}>
              <Feather name="info" size={15} color={colors.primary} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.foreground }]}>
              {t.profile.howItWorks}
            </Text>
            <Feather
              name="chevron-right"
              size={16}
              color={colors.mutedForeground}
              style={{ marginLeft: "auto" }}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleShareApp}
            activeOpacity={0.7}
            style={styles.menuItem}
          >
            <View style={[styles.menuIconBox, { backgroundColor: colors.accent }]}>
              <Feather name="share-2" size={15} color={colors.primary} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.foreground }]}>
              {t.profile.shareApp}
            </Text>
            <Feather
              name="chevron-right"
              size={16}
              color={colors.mutedForeground}
              style={{ marginLeft: "auto" }}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleSignOut}
          activeOpacity={0.7}
          style={[
            styles.signOutBtn,
            {
              borderColor: colors.destructive + "55",
              backgroundColor: colors.destructive + "11",
            },
          ]}
        >
          <Feather name="log-out" size={16} color={colors.destructive} />
          <Text style={[styles.signOutText, { color: colors.destructive }]}>
            {t.profile.signOut ?? "Terminar sessão"}
          </Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            {t.profile.footerVersion}
          </Text>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            {t.profile.footerTagline}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 14 },
  profileCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    gap: 6,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  avatarText: { fontSize: 28, fontWeight: "700" },
  name: { fontSize: 20, fontWeight: "700" },
  profession: { fontSize: 14 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  location: { fontSize: 13 },
  premiumChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 4,
  },
  premiumChipText: { fontSize: 12, fontWeight: "700" },
  upgradeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 4,
  },
  upgradeBadgeText: { fontSize: 13, fontWeight: "700" },
  statsRow: { flexDirection: "row" },
  statBox: {
    flex: 1,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    gap: 4,
  },
  statValue: { fontSize: 24, fontWeight: "800" },
  statLabel: { fontSize: 11, textAlign: "center" },
  menuSection: { borderWidth: 1, overflow: "hidden" },
  menuSectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  menuIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: "500" },
  menuValue: { fontSize: 13, marginRight: 4 },
  footer: { alignItems: "center", gap: 4, paddingTop: 8 },
  footerText: { fontSize: 12 },
  coachBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 12,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  coachIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  coachTitle: { fontSize: 14, fontWeight: "700" },
  coachSubtitle: { fontSize: 12 },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  signOutText: { fontSize: 15, fontWeight: "600" },
});
