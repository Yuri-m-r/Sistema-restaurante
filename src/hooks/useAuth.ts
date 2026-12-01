// ------------- Import react -------------
import { useContext } from "react";
//------------- Import context -------------
import { AuthContext } from "../context/AuthContext";

export const useAuth = () => {
  // ------------- Context -------------
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser utilizado dentro de AuthProvider.");
  }

  // ------------- Return -------------
  return context;
};
