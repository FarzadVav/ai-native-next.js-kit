"use client";

import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";

function Accordion({ className, ...props }: AccordionPrimitive.Root.Props) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn("gap-space-md flex w-full flex-col", className)}
      {...props}
    />
  );
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        "bg-card text-card-foreground border-border/80 rounded-wrapper data-open:border-primary/40 border transition-colors",
        className,
      )}
      {...props}
    />
  );
}

function AccordionTrigger({ className, children, ...props }: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger gap-space-md px-space-lg hover:text-primary focus-visible:ring-ring/40 tablet:text-base flex flex-1 cursor-pointer items-center justify-between py-4 text-start text-sm font-medium transition-colors outline-none focus-visible:ring-3",
          className,
        )}
        {...props}
      >
        <span>{children}</span>
        <span className="bg-background/70 border-border text-muted-foreground group-data-panel-open/accordion-trigger:bg-primary/15 group-data-panel-open/accordion-trigger:text-primary group-data-panel-open/accordion-trigger:border-primary/30 flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200">
          <ChevronDownIcon className="size-4 transition-transform duration-200 group-data-panel-open/accordion-trigger:rotate-180" />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({ className, children, ...props }: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className={cn(
        "text-muted-foreground h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0",
        className,
      )}
      {...props}
    >
      <div className="px-space-lg pb-space-lg leading-relaxed">{children}</div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
