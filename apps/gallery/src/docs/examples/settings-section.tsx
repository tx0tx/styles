"use client";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Field,
  FieldHint,
  FieldLabel,
  Fieldset,
  FieldsetLegend,
  Select,
  Stack,
  Switch,
} from "@jplimack/styles";
import { useState } from "react";

const DIGEST_OPTIONS = [
  { value: "daily", label: "Every day" },
  { value: "weekly", label: "Every Monday" },
  { value: "never", label: "Never" },
];

export function NotificationSettings() {
  const [saved, setSaved] = useState(false);

  return (
    <Card style={{ maxWidth: "32rem" }}>
      <CardHeader>
        <CardTitle level={2}>Notifications</CardTitle>
        <CardDescription>Choose what we email you about.</CardDescription>
      </CardHeader>
      <CardContent>
        <Stack gap="6">
          <Fieldset>
            <FieldsetLegend>Send me email when</FieldsetLegend>
            <Stack gap="3" onChange={() => setSaved(false)}>
              <Switch defaultChecked>A teammate mentions me</Switch>
              <Switch defaultChecked>A deployment fails</Switch>
              <Switch>A new version is released</Switch>
            </Stack>
          </Fieldset>
          <Field>
            {(control) => (
              <>
                <FieldLabel>Summary email</FieldLabel>
                <Select
                  {...control}
                  items={DIGEST_OPTIONS}
                  defaultValue="weekly"
                  onValueChange={() => setSaved(false)}
                />
                <FieldHint>Sent to the address on your account.</FieldHint>
              </>
            )}
          </Field>
        </Stack>
      </CardContent>
      <CardFooter>
        <Button onClick={() => setSaved(true)}>Save preferences</Button>
        <span role="status">{saved ? "Preferences saved." : null}</span>
      </CardFooter>
    </Card>
  );
}
