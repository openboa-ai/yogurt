"use client";
import {
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Accordion as SDKAccordion,
} from "@ui-sdk/react/accordion";
import { type ReactNode, useState } from "react";
import { InkArrival } from "../foundation/ink-arrival.js";
import { resolveRovingIndex } from "../foundation/roving.js";
import { KineticGlyph } from "./kinetic-glyph.js";
import { Disclosure, DisclosureRow } from "./layers.js";

export { Disclosure, DisclosureRow };

function nextVerticalIndex(key: string, index: number, length: number): number | undefined {
  return resolveRovingIndex(key, index, length, { orientation: "vertical" });
}

export type AccordionItemDef = {
  id: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
};

export type AccordionProps =
  | {
      label: string;
      items: AccordionItemDef[];
      multiple?: boolean;
      children?: undefined;
    }
  | {
      label: string;
      children: ReactNode;
      initiallyOpen?: boolean;
      open?: boolean;
      onOpenChange?: (open: boolean) => void;
      className?: string;
      items?: undefined;
      multiple?: undefined;
    };

export function Accordion(props: AccordionProps) {
  const [openItems, setOpenItems] = useState<string[]>([]);
  if (!props.items) {
    return (
      <Disclosure
        label={props.label}
        initiallyOpen={props.initiallyOpen}
        open={props.open}
        onOpenChange={props.onOpenChange}
        className={props.className}
      >
        {props.children}
      </Disclosure>
    );
  }
  const { label, items, multiple = false } = props;
  return (
    <SDKAccordion
      multiple={multiple}
      collapsible
      className="yg-accordion"
      aria-label={label}
      value={openItems}
      onValueChange={(next, details) => {
        if (
          next.some(
            (id) =>
              !openItems.includes(id) && !items.some((item) => item.id === id && !item.disabled),
          )
        ) {
          details.cancel();
          return;
        }
        setOpenItems(next);
      }}
      onKeyDownCapture={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (!(event.target instanceof HTMLElement)) return;
        const current = event.target.closest<HTMLButtonElement>("button[data-yg-accordion-id]");
        if (current?.closest(".yg-accordion") !== event.currentTarget) return;
        const enabled = items.filter((item) => !item.disabled);
        const index = enabled.findIndex((item) => item.id === current.dataset.ygAccordionId);
        if (index < 0) return;
        const next = nextVerticalIndex(event.key, index, enabled.length);
        const target = next === undefined ? undefined : enabled[next];
        if (!target) return;
        event.preventDefault();
        [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-yg-accordion-id]")]
          .find((button) => button.dataset.ygAccordionId === target.id)
          ?.focus();
      }}
    >
      {items.map((item) => (
        <AccordionItem key={item.id} value={item.id} disabled={item.disabled}>
          <AccordionHeader>
            <AccordionTrigger
              data-yg-accordion-id={item.id}
              render={(props, state) => (
                <button
                  {...props}
                  disabled={state.disabled}
                  data-state={state.open ? "open" : "closed"}
                />
              )}
            >
              {item.title}
              <KineticGlyph variant="plus" />
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel
            className="yg-accordion-content"
            render={(props, state) => (
              <div
                {...props}
                data-state={state.open ? "open" : "closed"}
                aria-hidden={!state.open || undefined}
                inert={!state.open || undefined}
              />
            )}
          >
            {({ open }) => (
              <InkArrival active={open} className="yg-accordion-inner">
                {item.content}
              </InkArrival>
            )}
          </AccordionPanel>
        </AccordionItem>
      ))}
    </SDKAccordion>
  );
}
