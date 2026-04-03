import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useMeQuery, type MeResponse } from "@/store/features/auth/authApi";
import { setUser, setLoading } from "@/store/slices/authSlice";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useRouter } from "next/navigation";

export const useAuthStore = () => {
  const dispatch = useDispatch();
  const {
    data: me,
    isLoading,
    error,
  } = useMeQuery(undefined, {
    refetchOnMountOrArgChange: false,
    refetchOnFocus: false,
  });
  const authState = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  useEffect(() => {
    dispatch(setLoading(isLoading));
  }, [isLoading, dispatch]);

  useEffect(() => {
    if (me) {
      const payload: MeResponse = me as MeResponse;
      dispatch(
        setUser({ user: payload.user, employee: payload.employee ?? null })
      );
    } else if (!isLoading && !error) {
      dispatch(setUser(null));
    }
  }, [me, isLoading, error, dispatch, router]);

  return {
    user: authState.user,
    employee: authState.employee,
    isAuthenticated: authState.isAuthenticated,
    isLoading: authState.isLoading,
    error,
  };
};
