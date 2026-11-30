import {
  Accordion,
  AccordionContent,
  AccordionItem,
  type AccordionProps,
  AccordionTrigger,
} from "./accordion.tsx";

export function Playground(props: AccordionProps) {
  return (
    <Accordion {...props}>
      <AccordionItem value="shipping">
        <AccordionTrigger>How long does shipping take?</AccordionTrigger>
        <AccordionContent>
          Orders leave the warehouse within one business day and usually arrive in three to five.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>What is the returns policy?</AccordionTrigger>
        <AccordionContent>
          Unused items can be returned within 30 days for a full refund.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="warranty">
        <AccordionTrigger>Is there a warranty?</AccordionTrigger>
        <AccordionContent>Every product carries a two-year limited warranty.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
