import { useState } from "react";
import { Button } from "../button/button.tsx";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet.tsx";

export function ShareSheet() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Share report</SheetTrigger>
      <SheetContent showClose>
        <SheetHeader>
          <SheetTitle>Share Q3 report</SheetTitle>
          <SheetDescription>Anyone with the link can view it.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <p style={{ margin: 0 }}>https://example.com/reports/q3-2026</p>
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="ghost" tone="neutral" />}>Not now</SheetClose>
          <SheetClose render={<Button />}>Copy link</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function SnapHeights() {
  const [snapPoint, setSnapPoint] = useState<number | string | null>(0.4);
  return (
    <div style={{ display: "grid", gap: "0.75rem", justifyItems: "start" }}>
      <Sheet snapPoints={[0.4, 1]} snapPoint={snapPoint} onSnapPointChange={setSnapPoint}>
        <SheetTrigger render={<Button variant="outline" />}>Open order details</SheetTrigger>
        <SheetContent showClose>
          <SheetHeader>
            <SheetTitle>Order 4821</SheetTitle>
            <SheetDescription>Drag the handle up to see every line item.</SheetDescription>
          </SheetHeader>
          <SheetBody>
            <ul style={{ margin: 0, paddingInlineStart: "1.25rem" }}>
              <li>Linen shirt, size M</li>
              <li>Canvas tote</li>
              <li>Wool socks, 2 pairs</li>
              <li>Gift wrapping</li>
            </ul>
          </SheetBody>
        </SheetContent>
      </Sheet>
      <p style={{ margin: 0 }}>Resting at: {snapPoint === 1 ? "full height" : "peek"}</p>
    </div>
  );
}

export function ActionList() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Photo actions</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Photo actions</SheetTitle>
        </SheetHeader>
        <SheetBody style={{ display: "grid", gap: "0.5rem" }}>
          <SheetClose render={<Button variant="soft" tone="neutral" fullWidth />}>
            Save to library
          </SheetClose>
          <SheetClose render={<Button variant="soft" tone="neutral" fullWidth />}>
            Set as profile picture
          </SheetClose>
          <SheetClose render={<Button variant="soft" tone="danger" fullWidth />}>
            Delete photo
          </SheetClose>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}
