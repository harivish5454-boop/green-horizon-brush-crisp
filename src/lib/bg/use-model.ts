import { getRouteApi, useRouter } from "@tanstack/react-router";
import { useMemo } from "react";
import { toast } from "sonner";
import { buildModel, convertReport } from "./engine";
import { compact } from "./format";
import { useDesk } from "./store";
import type { MutationResult } from "./api";

const rootApi = getRouteApi("__root__");

export function useBook() {
  return rootApi.useLoaderData();
}

export function useModel() {
  const book = useBook();
  const filters = useDesk((s) => s.filters);
  return useMemo(() => buildModel(book, filters), [book, filters]);
}

export function useMoney() {
  const book = useBook();
  const model = useModel();
  return (inr: number) => compact(convertReport(inr, model, book), model.currency);
}

export function useFullMoney() {
  const book = useBook();
  const model = useModel();
  return (inr: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: model.currency,
      maximumFractionDigits: 0,
    }).format(convertReport(inr, model, book));
}

export function useCommit() {
  const router = useRouter();
  return async (result: MutationResult | Promise<MutationResult>) => {
    const resolved = await result;
    if (!resolved.ok) {
      toast.error(resolved.error);
      return false;
    }
    toast.success(resolved.message);
    await router.invalidate();
    return true;
  };
}
