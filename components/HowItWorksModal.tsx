import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

interface HowItWorksModalProps {
  visible: boolean;
  onClose: () => void;
}

interface Feature {
  icon: React.ComponentProps<typeof Feather>["name"];
  color: string;
  titlePt: string;
  titleEn: string;
  descPt: string;
  descEn: string;
}

const FEATURES: Feature[] = [
  {
    icon: "home",
    color: "#0ea5e9",
    titlePt: "As vagas aparecem por ordem",
    titleEn: "Jobs appear in order",
    descPt:
      "Logo que abres a app, vês as vagas ordenadas pela que combina mais contigo. A app olha para a tua área, onde moras e os teus anos de experiência. Não precisas de filtrar nada. O mais relevante já está em cima.",
    descEn:
      "As soon as you open the app, you see jobs sorted by how well they match you. The app looks at your field, where you live and your years of experience. No need to filter anything. The most relevant is already at the top.",
  },
  {
    icon: "percent",
    color: "#10b981",
    titlePt: "O que significa a percentagem",
    titleEn: "What the percentage means",
    descPt:
      "Cada vaga tem um número em %. É quanto o teu perfil encaixa naquela vaga. 85% ou mais: muito bom, tens boas hipóteses. 70 a 84%: razoável, vale a pena tentar. Abaixo de 70%: podes candidatar-te mas pode ser mais difícil.",
    descEn:
      "Each job has a % number. That's how much your profile fits that job. 85% or more: very good, good chances. 70 to 84%: decent, worth trying. Below 70%: you can still apply but it may be harder.",
  },
  {
    icon: "send",
    color: "#0ea5e9",
    titlePt: "Como te candidatares",
    titleEn: "How to apply",
    descPt:
      "Carrega em \"Candidatar agora\" no cartão da vaga ou dentro da página da vaga. Fica logo registado e recebes um email a confirmar. Depois podes ver todas as tuas candidaturas no separador \"Candidaturas\".",
    descEn:
      "Tap \"Apply now\" on the job card or inside the job page. It gets registered right away and you receive a confirmation email. Then you can see all your applications in the \"Applications\" tab.",
  },
  {
    icon: "bookmark",
    color: "#8b5cf6",
    titlePt: "Guardar para ver depois",
    titleEn: "Save for later",
    descPt:
      "Vês uma vaga interessante mas não tens tempo agora? Toca no ícone do marcador no canto superior direito do cartão. Fica guardada e encontras-a depois no separador Explorar, na parte de Guardadas.",
    descEn:
      "See an interesting job but no time right now? Tap the bookmark icon at the top right of the card. It gets saved and you can find it later in the Explore tab, under Saved.",
  },
  {
    icon: "share-2",
    color: "#f59e0b",
    titlePt: "Enviar uma vaga a alguém",
    titleEn: "Send a job to someone",
    descPt:
      "No fundo de cada cartão há um botão de partilha. Carregas nele e podes mandar os detalhes da vaga por WhatsApp, SMS ou o que quiseres. A mensagem já vai formatada com o nome da empresa, salário e link.",
    descEn:
      "At the bottom of each card there's a share button. Tap it and you can send the job details via WhatsApp, SMS or whatever you want. The message already comes formatted with the company name, salary and link.",
  },
  {
    icon: "search",
    color: "#0ea5e9",
    titlePt: "Pesquisar e filtrar vagas",
    titleEn: "Search and filter jobs",
    descPt:
      "No separador Explorar podes escrever qualquer coisa na barra de pesquisa ou filtrar por categoria, cidade, salário mínimo e mais. Se procuras algo específico, é ali que vais encontrar.",
    descEn:
      "In the Explore tab you can type anything in the search bar or filter by category, city, minimum salary and more. If you're looking for something specific, that's where you'll find it.",
  },
  {
    icon: "file-text",
    color: "#10b981",
    titlePt: "Ver as tuas candidaturas",
    titleEn: "See your applications",
    descPt:
      "O separador Candidaturas mostra tudo a que te candidataste e em que estado está cada uma: Enviado, Em análise, Aceite ou Rejeitado. Fica tudo ali numa lista, sem teres de guardar nada.",
    descEn:
      "The Applications tab shows everything you applied for and the current status of each one: Submitted, Under review, Accepted or Rejected. It's all there in a list, no need to keep track of anything.",
  },
  {
    icon: "user",
    color: "#0ea5e9",
    titlePt: "Preenche bem o teu perfil",
    titleEn: "Fill in your profile well",
    descPt:
      "Quanto mais informação deres, melhores vagas a app te mostra. Coloca a tua área, a cidade onde estás, há quantos anos trabalhas e faz upload do teu CV. É rápido e faz diferença.",
    descEn:
      "The more information you give, the better jobs the app shows you. Add your field, the city you're in, how many years you've been working and upload your CV. It's quick and makes a difference.",
  },
  {
    icon: "star",
    color: "#d97706",
    titlePt: "O que é o Premium",
    titleEn: "What Premium is",
    descPt:
      "Com o Premium podes candidatar-te a vagas sem limite, tens acesso a vagas exclusivas e o teu perfil aparece em destaque. Custa 20 MT por semana, 100 MT por mês ou 500 MT por ano. Podes pagar por e-Mola, M-Pesa ou m-Kesh.",
    descEn:
      "With Premium you can apply to jobs without limits, get access to exclusive jobs and your profile appears highlighted. It costs 20 MT per week, 100 MT per month or 500 MT per year. Pay via e-Mola, M-Pesa or m-Kesh.",
  },
  {
    icon: "moon",
    color: "#6366f1",
    titlePt: "Modo escuro e idioma",
    titleEn: "Dark mode and language",
    descPt:
      "No teu perfil, em Preferências, podes ligar o modo escuro se preferires fundo escuro. E se quiseres a app em inglês, muda o idioma ali mesmo. Ambas as opções ficam guardadas.",
    descEn:
      "In your profile, under Preferences, you can turn on dark mode if you prefer a dark background. And if you want the app in Portuguese, switch the language right there. Both settings are saved.",
  },
];

function buildPdfHtml(lang: "pt" | "en"): string {
  const title = lang === "pt" ? "Como Funciona o MozEmprego" : "How MozEmprego Works";
  const subtitle =
    lang === "pt"
      ? "O teu guia completo para encontrar emprego em Moçambique"
      : "Your complete guide to finding a job in Mozambique";
  const footer =
    lang === "pt"
      ? "MozEmprego · Feito para Moçambique"
      : "MozEmprego · Built for Mozambique";

  const items = FEATURES.map(
    (f) => `
    <div style="margin-bottom:28px; border-left:4px solid ${f.color}; padding-left:16px;">
      <h2 style="margin:0 0 6px 0; font-size:16px; color:#0f172a;">${lang === "pt" ? f.titlePt : f.titleEn}</h2>
      <p style="margin:0; font-size:13px; color:#475569; line-height:1.7;">${lang === "pt" ? f.descPt : f.descEn}</p>
    </div>
  `,
  ).join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8"/>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 40px 48px; color: #1e293b; background: #ffffff; }
        .header { text-align: center; margin-bottom: 40px; padding-bottom: 24px; border-bottom: 2px solid #e2e8f0; }
        .logo { font-size: 28px; font-weight: 900; color: #0ea5e9; letter-spacing: -0.5px; }
        .logo span { color: #0f172a; }
        h1 { font-size: 20px; margin: 12px 0 6px 0; color: #0f172a; }
        .subtitle { font-size: 13px; color: #64748b; }
        .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Moz<span>Emprego</span></div>
        <h1>${title}</h1>
        <div class="subtitle">${subtitle}</div>
      </div>
      ${items}
      <div class="footer">${footer}</div>
    </body>
    </html>
  `;
}

export default function HowItWorksModal({ visible, onClose }: HowItWorksModalProps) {
  const colors = useColors();
  const { profile } = useApp();
  const insets = useSafeAreaInsets();
  const [downloading, setDownloading] = useState(false);

  const currentLang: "pt" | "en" = profile.language === "en" ? "en" : "pt";
  const isPt = currentLang === "pt";

  const title = isPt ? "Como Funciona o MozEmprego" : "How MozEmprego Works";
  const downloadLabel = isPt ? "Baixar Guia em PDF" : "Download Guide as PDF";
  const downloadingLabel = isPt ? "A gerar PDF..." : "Generating PDF...";

  async function handleDownloadPdf() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setDownloading(true);
    try {
      const html = buildPdfHtml(currentLang);
      const { uri } = await Print.printToFileAsync({ html, base64: false });

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          dialogTitle: isPt ? "Guardar ou partilhar o guia PDF" : "Save or share the PDF guide",
          UTI: "com.adobe.pdf",
        });
      } else {
        Alert.alert(
          isPt ? "PDF gerado" : "PDF generated",
          isPt
            ? "O guia foi gerado com sucesso."
            : "The guide was generated successfully.",
        );
      }
    } catch {
      Alert.alert(
        isPt ? "Erro" : "Error",
        isPt
          ? "Não foi possível gerar o PDF. Tenta novamente."
          : "Could not generate PDF. Please try again.",
      );
    } finally {
      setDownloading(false);
    }
  }

  const topPad = Platform.OS === "web" ? 24 : insets.top;
  const botPad = Platform.OS === "web" ? 24 : insets.bottom;

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.header,
            {
              paddingTop: topPad + 8,
              backgroundColor: colors.card,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <View style={styles.headerInner}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.headerTitle, { color: colors.foreground }]}>{title}</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={12} style={styles.closeBtn}>
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: botPad + 24 }]}
          showsVerticalScrollIndicator={false}
        >
          {FEATURES.map((feature, idx) => {
            const featureTitle = currentLang === "pt" ? feature.titlePt : feature.titleEn;
            const featureDesc = currentLang === "pt" ? feature.descPt : feature.descEn;
            return (
              <View
                key={idx}
                style={[
                  styles.featureCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderLeftColor: feature.color,
                  },
                ]}
              >
                <View style={[styles.iconBox, { backgroundColor: feature.color + "18" }]}>
                  <Feather name={feature.icon} size={20} color={feature.color} />
                </View>
                <View style={styles.featureContent}>
                  <Text style={[styles.featureTitle, { color: colors.foreground }]}>
                    {featureTitle}
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.mutedForeground }]}>
                    {featureDesc}
                  </Text>
                </View>
              </View>
            );
          })}

          <Pressable
            onPress={handleDownloadPdf}
            disabled={downloading}
            style={({ pressed }) => [
              styles.downloadBtn,
              {
                backgroundColor: downloading
                  ? colors.muted
                  : colors.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Feather
              name={downloading ? "loader" : "download"}
              size={18}
              color={colors.primaryForeground}
            />
            <Text style={[styles.downloadBtnText, { color: colors.primaryForeground }]}>
              {downloading ? downloadingLabel : downloadLabel}
            </Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    borderBottomWidth: 1,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 12,
  },
  headerTitle: { fontSize: 18, fontWeight: "700" },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: {
    padding: 16,
    gap: 12,
  },
  featureCard: {
    flexDirection: "row",
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 14,
    gap: 12,
    alignItems: "flex-start",
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  featureContent: { flex: 1, gap: 4 },
  featureTitle: { fontSize: 14, fontWeight: "700" },
  featureDesc: { fontSize: 13, lineHeight: 20 },
  downloadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 8,
  },
  downloadBtnText: { fontSize: 15, fontWeight: "700" },
});
