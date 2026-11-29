import { useState } from "react";
import { Button } from "../button/button.tsx";
import { Input } from "../input/input.tsx";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer.tsx";

export function Settings() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Notification settings</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Notification settings</DrawerTitle>
          <DrawerDescription>Choose when we email you about activity.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <label
            htmlFor="drawer-digest-email"
            style={{ display: "grid", gap: "0.375rem", fontWeight: 500 }}
          >
            Digest email
            <Input id="drawer-digest-email" type="email" defaultValue="alex@company.com" />
          </label>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="ghost" tone="neutral" />}>Cancel</DrawerClose>
          <DrawerClose render={<Button />}>Save settings</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

export function Sides() {
  return (
    <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
      {(["start", "end", "top", "bottom"] as const).map((side) => (
        <Drawer key={side} side={side}>
          <DrawerTrigger render={<Button variant="outline" />}>From {side}</DrawerTrigger>
          <DrawerContent size="sm">
            <DrawerHeader>
              <DrawerTitle>Slides from the {side} edge</DrawerTitle>
              <DrawerDescription>Swipe toward the edge or press Escape to close.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>Recent activity appears here.</DrawerBody>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}

export function NonModalFilters() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <Button variant="outline" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? "Hide filters" : "Show filters"}
      </Button>
      <Drawer open={open} onOpenChange={setOpen} modal={false} side="start">
        <DrawerContent size="sm" closeLabel="Hide filters">
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>The list behind stays interactive.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>Status, owner and date range filters go here.</DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
