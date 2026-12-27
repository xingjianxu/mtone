import { createContext } from "react";
import type { ButtonSize } from "./button";

export const ButtonSizeContext = createContext<ButtonSize>("normal");
