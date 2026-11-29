import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion.tsx";

export function Single() {
  return (
    <Accordion defaultValue={["shipping"]} style={{ maxWidth: "32rem" }}>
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

export function Multiple() {
  return (
    <Accordion multiple defaultValue={["profile", "billing"]} style={{ maxWidth: "32rem" }}>
      <AccordionItem value="profile">
        <AccordionTrigger headingLevel={2}>Profile</AccordionTrigger>
        <AccordionContent>Name, avatar and public bio.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="billing">
        <AccordionTrigger headingLevel={2}>Billing</AccordionTrigger>
        <AccordionContent>Payment method, invoices and tax details.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="danger">
        <AccordionTrigger headingLevel={2}>Danger zone</AccordionTrigger>
        <AccordionContent>Export your data or delete the account.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export function Controlled() {
  const [open, setOpen] = useState<string[]>(["install"]);
  return (
    <div style={{ maxWidth: "32rem" }}>
      <p>Open: {open.length > 0 ? open.join(", ") : "none"}</p>
      <Accordion value={open} onValueChange={setOpen}>
        <AccordionItem value="install">
          <AccordionTrigger>Installation</AccordionTrigger>
          <AccordionContent>Add the package with your package manager.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="usage">
          <AccordionTrigger>Usage</AccordionTrigger>
          <AccordionContent>Import the stylesheet once, then the components.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function WithDisabledItem() {
  return (
    <Accordion style={{ maxWidth: "32rem" }}>
      <AccordionItem value="basic">
        <AccordionTrigger>Basic plan</AccordionTrigger>
        <AccordionContent>Up to 3 projects and community support.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="enterprise" disabled>
        <AccordionTrigger>Enterprise plan (contact sales)</AccordionTrigger>
        <AccordionContent>Custom limits and a dedicated manager.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
