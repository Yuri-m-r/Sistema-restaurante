// ------------- Import react -------------
import { useState } from "react";
//------------- Import hooks -------------
import { useAuth } from "./useAuth";

// ------------- Manage sign out -------------
export const useSignOut = () => {
  // ------------- Context -------------
  const { signOut } = useAuth();

  // ------------- State -------------
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  // ------------- Handle sign out -------------
  const handleSignOut = async () => {
    setSignOutError(null);
    setIsSigningOut(true);

    try {
      await signOut();
    } catch (error) {
      console.error(error);
      if (error instanceof Error) {
        setSignOutError(error.message);
      } else {
        setSignOutError("Não foi possível sair. Tente novamente.");
      }
    } finally {
      setIsSigningOut(false);
    }
  };

  // ------------- Return -------------
  return { handleSignOut, signOutError, isSigningOut };
};
