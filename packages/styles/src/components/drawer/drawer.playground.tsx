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
  type DrawerProps,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer.tsx";

export function Playground(props: DrawerProps) {
  return (
    <Drawer {...props}>
      <DrawerTrigger render={<Button variant="outline" />}>Notification settings</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Notification settings</DrawerTitle>
          <DrawerDescription>Choose when we email you about activity.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <label
            htmlFor="drawer-playground-digest-email"
            style={{ display: "grid", gap: "0.375rem", fontWeight: 500 }}
          >
            Digest email
            <Input
              id="drawer-playground-digest-email"
              type="email"
              defaultValue="alex@company.com"
            />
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
