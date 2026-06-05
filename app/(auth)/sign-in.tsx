import { useOAuth, useSignIn } from "@clerk/expo";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { type Href, Link, useRouter } from "expo-router";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

WebBrowser.maybeCompleteAuthSession();

const PRIMARY = "#0ea5e9";
const PRIMARY_DARK = "#0284c7";
const BG_TOP = "#060d1a";
const BG_BOT = "#0a1628";
const CARD_BORDER = "rgba(14,165,233,0.25)";
const INPUT_BORDER = "rgba(14,165,233,0.3)";
const INPUT_BG = "rgba(255,255,255,0.05)";
const TEXT_WHITE = "#f0f9ff";
const TEXT_MUTED = "#7dd3fc";
const RADIUS = 20;

function useWarmUpBrowser() {
  React.useEffect(() => {
    if (Platform.OS === "web") return;
    void WebBrowser.warmUpAsync();
    return () => { void WebBrowser.coolDownAsync(); };
  }, []);
}

export default function SignInPage() {
  useWarmUpBrowser();
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { startOAuthFlow: startGoogleOAuth } = useOAuth({ strategy: "oauth_google" });

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);

  const isLoading = fetchStatus === "fetching";

  async function handleGoogleOAuth() {
    setGoogleLoading(true);
    try {
      const result = await startGoogleOAuth({
        redirectUrl: Linking.createURL("/(tabs)", { scheme: "mozemprego" }),
      });
      const { createdSessionId, setActive } = result ?? {};
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        router.replace("/(tabs)");
      }
    } catch (err: any) {
      const msg: string = err?.errors?.[0]?.longMessage ?? err?.message ?? "";
      Alert.alert(
        "Erro ao entrar com Google",
        msg || "O login com Google precisa de ser activado no painel do Clerk em User & Authentication → Social Connections → Google.",
        [{ text: "OK" }]
      );
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleSubmit() {
    const { error } = await signIn.password({ emailAddress: email, password });
    if (error) return;
    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ decorateUrl }) => {
          const url = decorateUrl("/");
          if (url.startsWith("http")) {
            (global as any).location = url;
          } else {
            router.replace(url as Href);
          }
        },
      });
    } else if (signIn.status === "needs_client_trust") {
      await signIn.mfa.sendEmailCode();
    }
  }

  async function handleVerify() {
    await signIn.mfa.verifyEmailCode({ code });
    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ decorateUrl }) => {
          const url = decorateUrl("/");
          if (url.startsWith("http")) {
            (global as any).location = url;
          } else {
            router.replace(url as Href);
          }
        },
      });
    }
  }

  const renderBackground = () => (
    <LinearGradient colors={[BG_TOP, BG_BOT]} style={StyleSheet.absoluteFillObject}>
      <View style={[styles.orb, styles.orbTopRight]} />
      <View style={[styles.orb, styles.orbBottomLeft]} />
      <View style={[styles.orb, styles.orbCenter]} />
    </LinearGradient>
  );

  if (signIn.status === "needs_client_trust") {
    return (
      <View style={styles.root}>
        {renderBackground()}
        <View style={[styles.safeCenter, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
          <BlurView intensity={30} tint="dark" style={styles.card}>
            <Image source={require("../../assets/images/mozemprego-logo.png")} style={styles.logo} resizeMode="contain" />
            <Text style={styles.title}>Verificar identidade</Text>
            <Text style={styles.subtitle}>Enviámos um código para o teu email.</Text>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Código de verificação</Text>
              <View style={[styles.inputBox, { borderColor: INPUT_BORDER, backgroundColor: INPUT_BG }]}>
                <Feather name="key" size={16} color={TEXT_MUTED} />
                <TextInput style={styles.input} placeholder="000000" placeholderTextColor={TEXT_MUTED} value={code} onChangeText={setCode} keyboardType="numeric" autoFocus />
              </View>
              {errors.fields.code && <Text style={styles.error}>{errors.fields.code.message}</Text>}
            </View>
            <TouchableOpacity style={[styles.btn, { opacity: isLoading ? 0.6 : 1 }]} onPress={handleVerify} disabled={isLoading} activeOpacity={0.85}>
              <LinearGradient colors={[PRIMARY, PRIMARY_DARK]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnGradient}>
                {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Verificar</Text>}
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => signIn.mfa.sendEmailCode()} style={styles.linkBtn}>
              <Text style={styles.linkText}>Reenviar código</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => signIn.reset()} style={styles.linkBtn}>
              <Text style={[styles.linkText, { color: TEXT_MUTED, opacity: 0.7 }]}>Recomeçar</Text>
            </TouchableOpacity>
          </BlurView>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {renderBackground()}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BlurView intensity={30} tint="dark" style={styles.card}>
            <Image source={require("../../assets/images/mozemprego-logo.png")} style={styles.logo} resizeMode="contain" />
            <Text style={styles.title}>Bem-vindo ao MozEmprego!</Text>
            <Text style={styles.subtitle}>Inicia sessão para continuar.</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Endereço de email</Text>
              <View style={[styles.inputBox, { borderColor: errors.fields.identifier ? "#f87171" : INPUT_BORDER, backgroundColor: INPUT_BG }]}>
                <Feather name="mail" size={16} color={TEXT_MUTED} />
                <TextInput style={styles.input} placeholder="o-teu-email@exemplo.com" placeholderTextColor={TEXT_MUTED} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
              </View>
              {errors.fields.identifier && <Text style={styles.error}>{errors.fields.identifier.message}</Text>}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Palavra-passe</Text>
              <View style={[styles.inputBox, { borderColor: errors.fields.password ? "#f87171" : INPUT_BORDER, backgroundColor: INPUT_BG }]}>
                <Feather name="lock" size={16} color={TEXT_MUTED} />
                <TextInput style={styles.input} placeholder="A tua palavra-passe" placeholderTextColor={TEXT_MUTED} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoComplete="password" />
                <TouchableOpacity onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                  <Feather name={showPassword ? "eye-off" : "eye"} size={16} color={TEXT_MUTED} />
                </TouchableOpacity>
              </View>
              {errors.fields.password && <Text style={styles.error}>{errors.fields.password.message}</Text>}
            </View>

            <TouchableOpacity
              style={[styles.btn, { opacity: !email || !password || isLoading ? 0.5 : 1 }]}
              onPress={handleSubmit}
              disabled={!email || !password || isLoading}
              activeOpacity={0.85}
            >
              <LinearGradient colors={[PRIMARY, PRIMARY_DARK]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.btnGradient}>
                {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Entrar</Text>}
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>ou</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.googleBtn}
              onPress={handleGoogleOAuth}
              disabled={googleLoading || isLoading}
              activeOpacity={0.8}
            >
              {googleLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Image
                    source={require("../../assets/images/google-logo-nobg.png")}
                    style={styles.googleLogo}
                    resizeMode="contain"
                  />
                  <Text style={styles.googleBtnText}>Continuar com Google</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Não tens conta? </Text>
              <Link href="/(auth)/sign-up" asChild>
                <TouchableOpacity hitSlop={8}>
                  <Text style={styles.switchLink}>Registar</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </BlurView>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG_TOP },
  safeCenter: { flex: 1, paddingHorizontal: 24, justifyContent: "center" },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24, justifyContent: "center" },
  orb: { position: "absolute", borderRadius: 999 },
  orbTopRight: { width: 300, height: 300, top: -80, right: -80, backgroundColor: "rgba(14,165,233,0.18)" },
  orbBottomLeft: { width: 260, height: 260, bottom: -60, left: -80, backgroundColor: "rgba(2,132,199,0.15)" },
  orbCenter: { width: 180, height: 180, top: "40%", right: "20%", backgroundColor: "rgba(56,189,248,0.07)" },
  card: { borderRadius: 28, overflow: "hidden", borderWidth: 1, borderColor: CARD_BORDER, padding: 28, backgroundColor: "rgba(6,18,40,0.6)" },
  logo: { width: 180, height: 60, alignSelf: "center", marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "800", color: TEXT_WHITE, textAlign: "center", marginBottom: 6 },
  subtitle: { fontSize: 14, color: TEXT_MUTED, textAlign: "center", marginBottom: 24, lineHeight: 20 },
  divider: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 },
  dividerLine: { flex: 1, height: 1, backgroundColor: "rgba(14,165,233,0.2)" },
  dividerText: { fontSize: 12, color: TEXT_MUTED },
  googleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    backgroundColor: "rgba(255,255,255,0.08)",
    marginBottom: 20,
  },
  googleLogo: { width: 22, height: 22 },
  googleBtnText: { fontSize: 15, fontWeight: "600", color: TEXT_WHITE },
  fieldGroup: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: "600", color: TEXT_MUTED, marginBottom: 8, letterSpacing: 0.3 },
  inputBox: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: RADIUS - 8, paddingHorizontal: 14, paddingVertical: Platform.OS === "ios" ? 14 : 12, gap: 10 },
  input: { flex: 1, fontSize: 15, color: TEXT_WHITE },
  error: { fontSize: 12, color: "#f87171", marginTop: 5 },
  btn: { borderRadius: RADIUS - 4, overflow: "hidden", marginTop: 8, marginBottom: 20 },
  btnGradient: { paddingVertical: 16, alignItems: "center", justifyContent: "center" },
  btnText: { fontSize: 16, fontWeight: "700", color: "#fff", letterSpacing: 0.3 },
  switchRow: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  switchText: { color: TEXT_MUTED, fontSize: 14 },
  switchLink: { color: PRIMARY, fontSize: 14, fontWeight: "700" },
  linkBtn: { alignItems: "center", marginTop: 12 },
  linkText: { fontSize: 14, fontWeight: "600", color: PRIMARY },
});
