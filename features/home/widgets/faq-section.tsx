import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";
import { HOME_FAQS } from "../home.data";

function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-heading">
      <Container width="tablet" withPadding>
        <Flex direction="col" alignItems="center" gap="md">
          <Badge variant="outline">پاسخ به ابهامات</Badge>
          <Text id="faq-heading" variant="heading" render="h2">
            سوالات متداول
          </Text>
          <Text variant="sub-text">
            هر آنچه پیش از خرید استارز تلگرام باید درباره امنیت، قیمت و نحوه تحویل بدانید
          </Text>
        </Flex>

        <Spacer size="lg" />

        <Accordion defaultValue={[HOME_FAQS[0].id]}>
          {HOME_FAQS.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Container>
    </section>
  );
}

export default FaqSection;
