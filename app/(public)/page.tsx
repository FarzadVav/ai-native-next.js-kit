import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";

function HomePage() {
  return (
    <PageWrapper withHeaderHeight>
      <Container withPadding withSpacing="y" width={"mobile"}>
        <Flex direction="col" gap={"md"}>
          <Text variant="heading" render="h1">
            Hello dear user
          </Text>
          <Text variant="title">Hello dear user</Text>
          <Text>Hello dear user</Text>
          <Text variant="sub-text">Hello dear user</Text>
        </Flex>
      </Container>
    </PageWrapper>
  );
}

export default HomePage;
