"use client";

import { useEffect } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Button } from "@/shared/ui/button";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { createLogger } from "@/services/logging/logging";
import { useSession } from "@/features/user/hooks/user.useSession";

type AppErrorProps = {
  reset: () => void;
  error: Error & { digest?: string };
};

export default function AppError({ error, reset }: AppErrorProps) {
  const { data: session } = useSession();

  useEffect(() => {
    createLogger("app", session?.user ?? "anonymous").error("Unhandled segment error", error, {
      digest: error.digest,
    });
  }, [error, session?.user]);

  return (
    <PageWrapper>
      <Container withPadding withSpacing="y" width="mobile">
        <Flex direction="col" gap="md">
          <Text variant="heading" render="h1">
            Something went wrong
          </Text>
          <Text variant="sub-text">An unexpected error occurred while rendering this page.</Text>
          <Button type="button" onClick={reset}>
            Try again
          </Button>
        </Flex>
      </Container>
    </PageWrapper>
  );
}
