import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";

import type { JobCategory } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { useTranslation } from "@/hooks/useTranslation";

const CATEGORY_VALUES: (JobCategory | "Todos")[] = [
  "Todos",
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

interface Props {
  selected: string;
  onSelect: (value: string) => void;
}

export default function CategoryPillRow({ selected, onSelect }: Props) {
  const colors = useColors();
  const t = useTranslation();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {CATEGORY_VALUES.map((value) => {
        const active = selected === value;
        const label = t.categories[value] ?? value;
        return (
          <TouchableOpacity
            key={value}
            onPress={() => onSelect(value)}
            style={[
              styles.pill,
              {
                backgroundColor: active ? colors.primary : colors.secondary,
                borderRadius: 20,
              },
            ]}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.pillText,
                {
                  color: active ? colors.primaryForeground : colors.secondaryForeground,
                  fontWeight: active ? "600" : "400",
                },
              ]}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pillText: {
    fontSize: 13,
  },
});
