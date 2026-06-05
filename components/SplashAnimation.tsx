import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  View,
} from "react-native";

const BRAND_DARK    = "#061020";
const BRAND_PRIMARY = "#0ea5e9";

const MAX_W = 450;
const LOGO_H = 140;

interface Props { onFinish: () => void; }

export default function SplashAnimation({ onFinish }: Props) {
  const bgOpacity     = useRef(new Animated.Value(1)).current;
  const logoOpacity   = useRef(new Animated.Value(0)).current;
  const logoScale     = useRef(new Animated.Value(0.88)).current;
  const lineWidth     = useRef(new Animated.Value(0)).current;
  const lineOpacity   = useRef(new Animated.Value(0)).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;
  const glowOpacity   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const useND = false; // web: useNativeDriver must be false
    Animated.sequence([
      // 1. Logo fades + scales in (600ms)
      Animated.parallel([
        Animated.timing(logoOpacity, { toValue: 1, duration: 600, easing: Easing.out(Easing.quad), useNativeDriver: useND }),
        Animated.timing(logoScale,   { toValue: 1, duration: 600, easing: Easing.out(Easing.quad), useNativeDriver: useND }),
        Animated.timing(glowOpacity, { toValue: 0.18, duration: 700, useNativeDriver: useND }),
      ]),

      // 2. Accent line + footer appear (400ms)
      Animated.parallel([
        Animated.timing(lineWidth,     { toValue: 1,   duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
        Animated.timing(lineOpacity,   { toValue: 1,   duration: 300, useNativeDriver: useND }),
        Animated.timing(footerOpacity, { toValue: 1,   duration: 400, useNativeDriver: useND }),
      ]),

      // 3. Hold (1400ms)
      Animated.delay(1400),

      // 4. Fade out (600ms)
      Animated.timing(bgOpacity, { toValue: 0, duration: 600, easing: Easing.inOut(Easing.quad), useNativeDriver: useND }),
    ]).start(() => onFinish());
  }, []);

  const LINE_MAX = MAX_W * 0.55;
  const lineWidthPx = lineWidth.interpolate({
    inputRange: [0, 1],
    outputRange: [0, LINE_MAX],
  });

  return (
    <Animated.View
      style={[styles.overlay, { opacity: bgOpacity }]}
      pointerEvents="none"
    >
      <Animated.View style={[styles.glow, { opacity: glowOpacity }]} />

      <Animated.View style={[styles.logoWrapper, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
        <Image
          source={require("../assets/images/mozemprego-logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>

      <Animated.View style={[styles.accentLine, { width: lineWidthPx, opacity: lineOpacity }]} />

      <Animated.View style={[styles.footer, { opacity: footerOpacity }]}>
        <View style={styles.footerDot} />
        <Animated.Text style={styles.footerText}>
          Moçambique · {new Date().getFullYear()}
        </Animated.Text>
        <View style={styles.footerDot} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    backgroundColor: BRAND_DARK,
    alignItems: "center",
    justifyContent: "center",
    ...(Platform.OS === "web" ? ({ position: "fixed" } as any) : {}),
  },
  glow: {
    position: "absolute",
    width: MAX_W,
    height: MAX_W,
    borderRadius: MAX_W / 2,
    backgroundColor: BRAND_PRIMARY,
  },
  logoWrapper: {
    width: MAX_W * 0.78,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: "100%",
    height: LOGO_H,
  },
  accentLine: {
    height: 2.5,
    borderRadius: 2,
    backgroundColor: BRAND_PRIMARY,
    marginTop: 16,
    opacity: 0.8,
  },
  footer: {
    position: "absolute",
    bottom: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  footerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: BRAND_PRIMARY,
    opacity: 0.5,
  },
  footerText: {
    fontSize: 11,
    color: "rgba(255,255,255,0.3)",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
});
