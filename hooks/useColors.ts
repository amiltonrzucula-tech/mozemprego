import { useContext } from "react";

import { AppContext } from "@/context/AppContext";
import colors from "@/constants/colors";

export function useColors() {
  const app = useContext(AppContext);
  const theme = app?.profile?.theme ?? "light";
  return { ...colors[theme], radius: colors.radius };
}
