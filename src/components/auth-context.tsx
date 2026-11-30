import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export type AccessRole = {
  roleKey: string;
  label: string;
  scope: string;
  organizationId: string | null;
};

type SessionUser = { id: string; email: string | null };

type AuthContextValue = {
  user: SessionUser | null;
  roles: AccessRole[];
  loading: boolean;
  hasRole: (roleKey: string) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [roles, setRoles] = useState<AccessRole[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      setUser(error || !data.user ? null : { id: data.user.id, email: data.user.email ?? null });
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setUser(
        event === "SIGNED_OUT" || !session?.user
          ? null
          : { id: session.user.id, email: session.user.email ?? null },
      );
      if (event === "SIGNED_OUT") setRoles([]);
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [queryClient, router]);

  useEffect(() => {
    if (!user) {
      setRoles([]);
      return;
    }

    let active = true;
    void (async () => {
      const { data: assignments, error } = await supabase
        .from("user_roles")
        .select("role_id, organization_id")
        .eq("auth_user_id", user.id)
        .eq("active", true);

      if (!active) return;
      if (error || !assignments?.length) {
        setRoles([]);
        return;
      }

      const roleIds = [...new Set(assignments.map((assignment) => assignment.role_id))];
      const { data: definitions, error: definitionsError } = await supabase
        .from("roles")
        .select("role_id, role_key, label, scope")
        .in("role_id", roleIds);

      if (!active) return;
      if (definitionsError || !definitions) {
        setRoles([]);
        return;
      }

      const roleById = new Map(definitions.map((role) => [role.role_id, role]));
      setRoles(
        assignments.flatMap((assignment) => {
          const definition = roleById.get(assignment.role_id);
          return definition
            ? [{
                roleKey: definition.role_key,
                label: definition.label,
                scope: definition.scope,
                organizationId: assignment.organization_id,
              }]
            : [];
        }),
      );
    })();

    return () => {
      active = false;
    };
  }, [user]);

  const hasRole = useCallback((roleKey: string) => roles.some((role) => role.roleKey === roleKey), [roles]);
  const value = useMemo(() => ({ user, roles, loading, hasRole }), [user, roles, loading, hasRole]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}