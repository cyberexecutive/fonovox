import { queryOptions } from "@tanstack/react-query";
import { getDemo } from "./demo.functions";
export const demoQuery = () =>
  queryOptions({ queryKey: ["fonovox-demo"], queryFn: () => getDemo(), staleTime: 10000 });
