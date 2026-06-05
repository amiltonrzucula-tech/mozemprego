import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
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

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";

interface PremiumModalProps {
  visible: boolean;
  onClose: () => void;
}

const PLANS_STATIC = [
  { id: "daily" as const, price: "20 MT", amount: 20, popular: false },
  { id: "weekly" as const, price: "100 MT", amount: 100, popular: false },
  { id: "monthly" as const, price: "500 MT", amount: 500, popular: true },
];

const PAYMENT_METHODS = [
  {
    id: "mpesa",
    name: "M-Pesa",
    color: "#e8041b",
    bgColor: "#fff0f0",
    circleBg: "#ffffff",
    prefix: "Vodacom",
    hint: "Números 84 e 85",
    logo: require("../assets/images/mpesa-logo.png") as number,
    resizeMode: "contain" as const,
    logoPadding: 4,
  },
  {
    id: "emola",
    name: "e-Mola",
    color: "#f97316",
    bgColor: "#fff7ed",
    circleBg: "#ffffff",
    prefix: "Movitel",
    hint: "Números 86 e 87",
    logo: require("../assets/images/emola-logo.png") as number,
    resizeMode: "cover" as const,
    logoPadding: 0,
  },
  {
    id: "mkesh",
    name: "m-Kesh",
    color: "#f5a800",
    bgColor: "#fffbeb",
    circleBg: "#f5c800",
    prefix: "Tmcel",
    hint: "Números 82 e 83",
    logo: require("../assets/images/mkesh-logo.png") as number,
    resizeMode: "cover" as const,
    logoPadding: 0,
  },
];

type Step = "plan" | "phone" | "waiting" | "success" | "error";

export default function PremiumModal({ visible, onClose }: PremiumModalProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const t = useTranslation();
  const { activatePremium } = useApp();

  const [step, setStep] = useState<Step>("plan");
  const [selectedPlan, setSelectedPlan] = useState<"daily" | "weekly" | "monthly">("monthly");
  const [selectedPayment, setSelectedPayment] = useState<string>("mpesa");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [phoneError, setPhoneError] = useState<string>("");
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const pollInterval = useRef<ReturnType<typeof setTimeout> | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  function resetState() {
    setStep("plan");
    setTransactionId(null);
    setPhoneNumber("");
    setPhoneError("");
    setErrorMessage("");
    setIsSubmitting(false);
    if (pollInterval.current) clearTimeout(pollInterval.current);
  }

  function handleClose() {
    resetState();
    onClose();
  }

  function validatePhone(num: string): boolean {
    const cleaned = num.replace(/\D/g, "");
    if (cleaned.startsWith("258")) {
      return cleaned.length === 12 && /^258(84|85|86|87|82|83)\d{7}$/.test(cleaned);
    }
    return /^(84|85|86|87|82|83)\d{7}$/.test(cleaned);
  }

  function handleProceedToPhone() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setStep("phone");
  }

  async function handleConfirmPayment() {
    if (!validatePhone(phoneNumber)) {
      setPhoneError("Número inválido. Ex: 84XXXXXXX (9 dígitos)");
      return;
    }
    setPhoneError("");
    Keyboard.dismiss();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsSubmitting(true);
    setStep("waiting");

    const fakeTxId = `TXN_${Date.now()}`;
    setTransactionId(fakeTxId);

    pollInterval.current = setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      activatePremium(selectedPlan);
      setIsSubmitting(false);
      setStep("success");
    }, 4000);
  }

  useEffect(() => {
    return () => {
      if (pollInterval.current) clearTimeout(pollInterval.current);
    };
  }, []);

  const selectedMethod = PAYMENT_METHODS.find((p) => p.id === selectedPayment)!;
  const selectedPlanStatic = PLANS_STATIC.find((p) => p.id === selectedPlan)!;
  const selectedPlanTrans = t.premium.plans[selectedPlan];

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={handleClose}
    >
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
        {/* ─── SUCCESS ─── */}
        {step === "success" && (
          <View style={styles.centeredScreen}>
            <View style={[styles.successCircle, { backgroundColor: "#dcfce7" }]}>
              <Feather name="check" size={40} color="#16a34a" />
            </View>
            <Text style={[styles.successTitle, { color: colors.foreground }]}>
              {t.premium.successTitle}
            </Text>
            <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
              {t.premium.successText(selectedPlanTrans?.name ?? selectedPlan)}
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={[
                styles.btn,
                { backgroundColor: colors.primary, borderRadius: colors.radius },
              ]}
              activeOpacity={0.85}
            >
              <Text style={[styles.btnText, { color: colors.primaryForeground }]}>
                {t.premium.continueAfterSuccess}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ─── ERROR ─── */}
        {step === "error" && (
          <View style={styles.centeredScreen}>
            <View style={[styles.successCircle, { backgroundColor: "#fee2e2" }]}>
              <Feather name="x" size={40} color="#dc2626" />
            </View>
            <Text style={[styles.successTitle, { color: colors.foreground }]}>
              {t.premium.errorTitle}
            </Text>
            <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
              {errorMessage || t.premium.defaultError}
            </Text>
            <TouchableOpacity
              onPress={() => setStep("phone")}
              style={[
                styles.btn,
                { backgroundColor: colors.primary, borderRadius: colors.radius },
              ]}
              activeOpacity={0.85}
            >
              <Text style={[styles.btnText, { color: colors.primaryForeground }]}>
                {t.premium.retryBtn}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleClose} style={styles.cancelLink}>
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>
                {t.premium.cancelBtn}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ─── WAITING ─── */}
        {step === "waiting" && (
          <View style={styles.centeredScreen}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.successTitle, { color: colors.foreground }]}>
              {t.premium.waitingTitle}
            </Text>
            <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
              {t.premium.waitingText(phoneNumber)}
            </Text>
            <View style={[styles.providerPill, { backgroundColor: selectedMethod.bgColor }]}>
              <View style={[styles.providerDot, { backgroundColor: selectedMethod.color }]} />
              <Text style={[styles.providerPillText, { color: selectedMethod.color }]}>
                {selectedMethod.name} · {selectedMethod.prefix}
              </Text>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.cancelLink}>
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>
                {t.premium.cancelBtn}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ─── PHONE INPUT ─── */}
        {step === "phone" && (
          <>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => setStep("plan")} hitSlop={8}>
                <Feather name="arrow-left" size={22} color={colors.foreground} />
              </TouchableOpacity>
              <Text style={[styles.headerTitle, { color: colors.foreground }]}>
                {t.premium.confirmTitle}
              </Text>
              <TouchableOpacity onPress={handleClose} hitSlop={8}>
                <Feather name="x" size={22} color={colors.foreground} />
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View
                style={[
                  styles.summaryCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                    {t.premium.summaryPlan}
                  </Text>
                  <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                    {selectedPlanTrans?.name}
                  </Text>
                </View>
                <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                    {t.premium.summaryMethod}
                  </Text>
                  <View style={styles.summaryMethodRow}>
                    <View
                      style={[
                        styles.summaryMethodDot,
                        { backgroundColor: selectedMethod.color },
                      ]}
                    />
                    <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                      {selectedMethod.name}
                    </Text>
                  </View>
                </View>
                <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                    {t.premium.summaryTotal}
                  </Text>
                  <Text style={[styles.summaryTotal, { color: colors.primary }]}>
                    {selectedPlanStatic.price}
                  </Text>
                </View>
              </View>

              <Text style={[styles.phoneLabel, { color: colors.foreground }]}>
                {t.premium.phoneLabel(selectedMethod.name)}
              </Text>
              <Text style={[styles.phoneHint, { color: colors.mutedForeground }]}>
                {selectedMethod.hint}
              </Text>

              <View
                style={[
                  styles.phoneInputBox,
                  {
                    backgroundColor: colors.secondary,
                    borderColor: phoneError ? colors.destructive : colors.border,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <View style={styles.countryCode}>
                  <Text style={[styles.countryCodeText, { color: colors.foreground }]}>
                    +258
                  </Text>
                </View>
                <View style={[styles.inputDivider, { backgroundColor: colors.border }]} />
                <TextInput
                  value={phoneNumber}
                  onChangeText={(v) => {
                    setPhoneNumber(v);
                    if (phoneError) setPhoneError("");
                  }}
                  placeholder={t.premium.phonePlaceholder}
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="phone-pad"
                  maxLength={15}
                  style={[styles.phoneInput, { color: colors.foreground }]}
                />
              </View>

              {!!phoneError && (
                <Text style={[styles.errorText, { color: colors.destructive }]}>
                  {phoneError}
                </Text>
              )}

              <View
                style={[
                  styles.infoBox,
                  {
                    backgroundColor: colors.accent,
                    borderRadius: colors.radius,
                  },
                ]}
              >
                <Feather name="info" size={14} color={colors.accentForeground} />
                <Text style={[styles.infoText, { color: colors.accentForeground }]}>
                  {t.premium.phoneInfo(selectedMethod.name)}
                </Text>
              </View>
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: colors.border }]}>
              <TouchableOpacity
                onPress={handleConfirmPayment}
                disabled={isSubmitting}
                style={[
                  styles.subscribeBtn,
                  {
                    backgroundColor: isSubmitting
                      ? colors.muted
                      : colors.primary,
                    borderRadius: colors.radius,
                  },
                ]}
                activeOpacity={0.85}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={colors.primaryForeground} />
                ) : (
                  <Text
                    style={[styles.subscribeBtnText, { color: colors.primaryForeground }]}
                  >
                    {t.premium.payBtn(selectedPlanStatic.price, selectedMethod.name)}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* ─── PLAN SELECTION ─── */}
        {step === "plan" && (
          <>
            <View style={styles.header}>
              <TouchableOpacity onPress={handleClose} hitSlop={8}>
                <Feather name="x" size={24} color={colors.foreground} />
              </TouchableOpacity>
              <View style={[styles.premiumBadge, { backgroundColor: "#fef3c7" }]}>
                <Feather name="star" size={13} color="#d97706" />
                <Text style={[styles.premiumBadgeText, { color: "#d97706" }]}>
                  {t.premium.badge}
                </Text>
              </View>
              <View style={{ width: 24 }} />
            </View>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={[styles.title, { color: colors.foreground }]}>
                {t.premium.title}
              </Text>
              <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
                {t.premium.subtitle}
              </Text>

              <View style={styles.features}>
                {t.premium.features.map((f) => (
                  <View key={f} style={styles.featureRow}>
                    <View style={[styles.featureIcon, { backgroundColor: "#dcfce7" }]}>
                      <Feather name="check" size={12} color="#16a34a" />
                    </View>
                    <Text style={[styles.featureText, { color: colors.foreground }]}>
                      {f}
                    </Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
                {t.premium.choosePlan}
              </Text>
              <View style={styles.plans}>
                {PLANS_STATIC.map((plan) => {
                  const planTrans = t.premium.plans[plan.id];
                  return (
                    <TouchableOpacity
                      key={plan.id}
                      onPress={() => {
                        setSelectedPlan(plan.id);
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      }}
                      style={[
                        styles.planCard,
                        {
                          borderColor:
                            selectedPlan === plan.id ? colors.primary : colors.border,
                          backgroundColor:
                            selectedPlan === plan.id ? colors.accent : colors.card,
                          borderRadius: colors.radius,
                          borderWidth: selectedPlan === plan.id ? 2 : 1,
                        },
                      ]}
                      activeOpacity={0.8}
                    >
                      {plan.popular && (
                        <View
                          style={[
                            styles.popularBadge,
                            { backgroundColor: colors.primary },
                          ]}
                        >
                          <Text
                            style={[
                              styles.popularText,
                              { color: colors.primaryForeground },
                            ]}
                          >
                            {t.premium.mostPopular}
                          </Text>
                        </View>
                      )}
                      <View style={styles.planInfo}>
                        <Text style={[styles.planName, { color: colors.foreground }]}>
                          {planTrans?.name}
                        </Text>
                        <Text style={[styles.planDesc, { color: colors.mutedForeground }]}>
                          {planTrans?.description}
                        </Text>
                      </View>
                      <View style={styles.planPrice}>
                        <Text style={[styles.price, { color: colors.primary }]}>
                          {plan.price}
                        </Text>
                        <Text style={[styles.period, { color: colors.mutedForeground }]}>
                          {planTrans?.period}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
                {t.premium.paymentMethod}
              </Text>
              <View style={styles.paymentMethods}>
                {PAYMENT_METHODS.map((pm) => (
                  <TouchableOpacity
                    key={pm.id}
                    onPress={() => {
                      setSelectedPayment(pm.id);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                    style={[
                      styles.paymentCard,
                      {
                        borderColor:
                          selectedPayment === pm.id ? colors.primary : colors.border,
                        backgroundColor:
                          selectedPayment === pm.id ? colors.accent : colors.card,
                        borderRadius: colors.radius,
                        borderWidth: selectedPayment === pm.id ? 2 : 1,
                      },
                    ]}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.paymentLogo, { backgroundColor: pm.circleBg }]}>
                      <Image
                        source={pm.logo}
                        style={[
                          styles.paymentLogoImg,
                          pm.logoPadding > 0 && { width: 52 - pm.logoPadding * 2, height: 52 - pm.logoPadding * 2 },
                        ]}
                        resizeMode={pm.resizeMode}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.paymentName, { color: colors.foreground }]}>
                        {pm.name}
                      </Text>
                      <Text
                        style={[styles.paymentSubName, { color: colors.mutedForeground }]}
                      >
                        {pm.prefix} · {pm.hint}
                      </Text>
                    </View>
                    {selectedPayment === pm.id && (
                      <Feather name="check-circle" size={18} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={[styles.footer, { borderTopColor: colors.border }]}>
              <TouchableOpacity
                onPress={handleProceedToPhone}
                style={[
                  styles.subscribeBtn,
                  { backgroundColor: colors.primary, borderRadius: colors.radius },
                ]}
                activeOpacity={0.85}
              >
                <Text
                  style={[styles.subscribeBtnText, { color: colors.primaryForeground }]}
                >
                  {t.premium.continueBtn(selectedPlanStatic.price)}
                </Text>
                <Feather name="arrow-right" size={18} color={colors.primaryForeground} />
              </TouchableOpacity>
              <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
                {t.premium.securePayment(selectedMethod.name)}
              </Text>
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centeredScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 16,
  },
  successCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  successTitle: { fontSize: 22, fontWeight: "800", textAlign: "center" },
  successSub: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 16, fontWeight: "700" },
  premiumBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  premiumBadgeText: { fontSize: 12, fontWeight: "700" },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 20, gap: 4 },
  title: {
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 36,
    marginTop: 8,
    marginBottom: 8,
  },
  subtitle: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  features: { gap: 10, marginBottom: 20 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  featureIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: { fontSize: 14 },
  sectionLabel: { fontSize: 15, fontWeight: "700", marginTop: 8, marginBottom: 8 },
  plans: { gap: 10, marginBottom: 16 },
  planCard: { padding: 14, borderWidth: 1, gap: 4 },
  popularBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  popularText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  planInfo: { gap: 2, marginBottom: 8 },
  planName: { fontSize: 15, fontWeight: "700" },
  planDesc: { fontSize: 12 },
  planPrice: { flexDirection: "row", alignItems: "baseline", gap: 3 },
  price: { fontSize: 20, fontWeight: "800" },
  period: { fontSize: 12 },
  paymentMethods: { gap: 10, marginBottom: 4 },
  paymentCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderWidth: 1,
  },
  paymentLogo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  paymentLogoImg: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  paymentName: { fontSize: 14, fontWeight: "600" },
  paymentSubName: { fontSize: 12, marginTop: 2 },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4, borderTopWidth: 1, gap: 8 },
  subscribeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  subscribeBtnText: { fontSize: 16, fontWeight: "700" },
  disclaimer: { fontSize: 12, textAlign: "center" },
  btn: {
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    marginTop: 8,
  },
  btnText: { fontSize: 16, fontWeight: "700" },
  cancelLink: { paddingVertical: 4 },
  cancelText: { fontSize: 14 },
  summaryCard: { borderWidth: 1, marginBottom: 20, overflow: "hidden" },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  summaryLabel: { fontSize: 13 },
  summaryValue: { fontSize: 14, fontWeight: "600" },
  summaryDivider: { height: 1 },
  summaryMethodRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  summaryMethodDot: { width: 8, height: 8, borderRadius: 4 },
  summaryTotal: { fontSize: 16, fontWeight: "800" },
  phoneLabel: { fontSize: 13, fontWeight: "600", marginBottom: 2 },
  phoneHint: { fontSize: 12, marginBottom: 12 },
  phoneInputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    marginBottom: 8,
    overflow: "hidden",
  },
  countryCode: {
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  countryCodeText: { fontSize: 15, fontWeight: "600" },
  inputDivider: { width: 1, height: "100%" },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  errorText: { fontSize: 12, marginBottom: 8 },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    marginTop: 8,
  },
  infoText: { fontSize: 12, flex: 1, lineHeight: 18 },
  providerPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 4,
  },
  providerDot: { width: 8, height: 8, borderRadius: 4 },
  providerPillText: { fontSize: 13, fontWeight: "600" },
});
