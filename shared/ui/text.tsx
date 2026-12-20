import { cn } from "cn";
import type { HTMLAttributes } from "react";
import { cva } from "class-variance-authority";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

const textVariants = cva("", {
  variants: {
    variant: {
      heading: "text-2xl font-bold mobile:text-3xl",
      title: "text-xl font-semibold",
      text: "text-base",
      "sub-text": "text-xs text-muted-foreground",
    },
  },
  defaultVariants: {
    variant: "text",
  },
});

type BaseTextProps = HTMLAttributes<HTMLElement>;

type TextProps =
  | (BaseTextProps & {
      variant: "heading";
      render: HeadingTag;
      inline?: never;
    })
  | (BaseTextProps & {
      variant: "title";
      render?: never;
      inline?: never;
    })
  | (BaseTextProps & {
      variant?: "text";
      render?: never;
      inline?: boolean;
    })
  | (BaseTextProps & {
      variant: "sub-text";
      render?: never;
      inline?: boolean;
    });

function Text({
  children,
  variant = "text",
  render,
  inline = false,
  className,
  ...props
}: TextProps) {
  const isInline = inline && (variant === "text" || variant === "sub-text");

  // Heading levels only change the semantic HTML tag, not the styles.
  const Tag = variant === "heading" ? render! : isInline ? "span" : "p";

  return (
    <Tag
      {...props}
      className={cn(textVariants({ variant }), isInline && "inline-block", className)}
    >
      {children}
    </Tag>
  );
}

export default Text;
