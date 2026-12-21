import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";
import { portalSessionQuery } from "@/lib/portal-session";

/** Logs out, forgets everything loaded for the account and opens the login page of that portal. */
export function useSignOut(to: "/login" | "/authority/login") {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    await supabase.auth.signOut();
    queryClient.setQueryData(portalSessionQuery.queryKey, null);
    await navigate({ to, replace: true });
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== portalSessionQuery.queryKey[0],
    });
  };
}
