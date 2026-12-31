"use client";

import RouteErrorPage from "@/components/errors/RouteErrorPage";

type ErrorProps = Readonly<{
  reset: () => void;
  retry?: () => void;
}>;

export default function Error({
  reset,
  retry,
}: ErrorProps) {
  return (
    <RouteErrorPage
      reset={retry ?? reset}
    />
  );
}
