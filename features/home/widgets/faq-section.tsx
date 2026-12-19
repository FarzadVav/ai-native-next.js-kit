import { Suspense } from "react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import { Card, CardContent } from "@/shared/ui/card";
import { listPublicFaqs } from "@/features/settings/functions/settings.public.function";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";

async function FaqListContent() {
  const result = await listPublicFaqs();
  const faqs = result.success ? (result.data ?? []) : [];

  if (faqs.length === 0) {
    return (
      <Card>
        <CardContent>
          <Text variant="sub-text">
            {result.success ? "هنوز سوال متداولی ثبت نشده است." : result.message}
          </Text>
        </CardContent>
      </Card>
    );
  }

  return (
    <Accordion defaultValue={[faqs[0].id]}>
      {faqs.map((item) => (
        <AccordionItem key={item.id} value={item.id}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-heading">
      <Container width="tablet" withPadding>
        <div className="text-center">
          <Flex direction="col" alignItems="center" gap="md">
            <Badge variant="outline">پاسخ به ابهامات</Badge>
            <Text id="faq-heading" variant="heading" render="h2">
              سوالات متداول
            </Text>
            <Text variant="sub-text">
              هر آنچه پیش از خرید استارز تلگرام باید درباره امنیت، قیمت و نحوه تحویل بدانید
            </Text>
          </Flex>
        </div>

        <Spacer size="lg" />

        <Suspense
          fallback={
            <Card>
              <CardContent>
                <Text variant="sub-text">در حال بارگذاری سوالات متداول...</Text>
              </CardContent>
            </Card>
          }
        >
          <FaqListContent />
        </Suspense>
      </Container>
    </section>
  );
}

export default FaqSection;
