import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/sobre-ines")({
  beforeLoad: () => {
    throw redirect({ to: "/a-fonovox", replace: true });
  },
});
