"use client";

import { useEffect } from "react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import { Button } from "@/shared/ui/button";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { createLogger } from "@/services/logging/logging";

type GlobalErrorProps = {
  reset: () => void;
  error: Error & { digest?: string };
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    createLogger("app", "anonymous").error("Unhandled global application error", error, {
      digest: error.digest,
    });
  }, [error]);

  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-dvh">
        <PageWrapper>
          <Container withPadding withSpacing="y" width="mobile">
            <Flex direction="col" alignItems="center" justifyBetween="center">
              <Text variant="heading" render="h1">
                خطای برنامه
              </Text>
              <Text>خطای غیرمنتظره‌ای رخ داد. لطفاً دوباره تلاش کنید.</Text>
              <Button onClick={reset}>بارگذاری مجدد</Button>
            </Flex>
          </Container>
        </PageWrapper>
      </body>
    </html>
  );
}
