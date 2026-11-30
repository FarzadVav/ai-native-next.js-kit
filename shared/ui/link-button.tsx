import Link from "next/link";
import { ComponentProps } from "react";

import { Button, ButtonVariantProps } from "./button";

type LinkButtonProps = ComponentProps<typeof Link> & ButtonVariantProps;

function LinkButton({ variant, size, ...p }: LinkButtonProps) {
  return <Button nativeButton={false} variant={variant} size={size} render={<Link {...p} />} />;
}

export default LinkButton;
