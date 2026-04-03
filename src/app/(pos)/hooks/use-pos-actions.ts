"use client";

import { useMemo } from "react";
import { ACTIONS, type Action } from "../config/actions";

export function usePosActions() {
  return useMemo<Action[]>(() => ACTIONS, []);
}
