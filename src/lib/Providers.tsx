"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useState } from "react";
import NetworkStatus from "@/components/NetworkStatus";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

const Providers = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        {children}
        <NetworkStatus />
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default Providers;
