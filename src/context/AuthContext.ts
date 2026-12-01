import { createContext } from "react";
import type { AuthContextValue } from "../types/authType";

export const AuthContext = createContext<AuthContextValue | null>(null);
