import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../components/alert-dialog/alert-dialog.tsx";
import { Button } from "../components/button/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/card/card.tsx";
import { Container } from "../components/container/container.tsx";
import { Field, FieldHint, FieldLabel } from "../components/field/field.tsx";
import { Fieldset, FieldsetLegend } from "../components/fieldset/fieldset.tsx";
import { Input } from "../components/input/input.tsx";
import { PageHeader } from "../components/page-header/page-header.tsx";
import { Select } from "../components/select/select.tsx";
import { Stack } from "../components/stack/stack.tsx";
import { Switch } from "../components/switch/switch.tsx";

const DIGEST_OPTIONS = [
  { value: "daily", label: "Every day" },
  { value: "weekly", label: "Every Monday" },
  { value: "never", label: "Never" },
];

export function SettingsPage() {
  return (
    <Container size="md">
      <Stack gap="8">
        <PageHeader
          title="Settings"
          description="Manage your profile, notifications and account."
        />
        <Card>
          <CardHeader>
            <CardTitle level={2}>Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <Stack gap="4">
              <Field>
                {(control) => (
                  <>
                    <FieldLabel>Display name</FieldLabel>
                    <Input defaultValue="Ada Lovelace" autoComplete="name" {...control} />
                  </>
                )}
              </Field>
              <Field>
                {(control) => (
                  <>
                    <FieldLabel>Email</FieldLabel>
                    <Input
                      type="email"
                      defaultValue="ada@example.com"
                      autoComplete="email"
                      {...control}
                    />
                    <FieldHint>We send receipts and security alerts here.</FieldHint>
                  </>
                )}
              </Field>
            </Stack>
          </CardContent>
          <CardFooter>
            <Button>Save profile</Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle level={2}>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <Stack gap="6">
              <Fieldset>
                <FieldsetLegend>Email me when</FieldsetLegend>
                <Stack gap="3">
                  <Switch defaultChecked>Someone comments on my work</Switch>
                  <Switch defaultChecked>A teammate joins</Switch>
                  <Switch>Weekly summary</Switch>
                </Stack>
              </Fieldset>
              <Field>
                {(control) => (
                  <>
                    <FieldLabel>Digest</FieldLabel>
                    <Select {...control} items={DIGEST_OPTIONS} defaultValue="weekly" />
                  </>
                )}
              </Field>
            </Stack>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle level={2}>Danger zone</CardTitle>
            <CardDescription>
              Deleting your account removes every project and cannot be undone.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <AlertDialog>
              <AlertDialogTrigger render={<Button tone="danger" variant="outline" />}>
                Delete account
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes your projects, files and billing history. You cannot undo it.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep account</AlertDialogCancel>
                  <AlertDialogAction>Delete account</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardFooter>
        </Card>
      </Stack>
    </Container>
  );
}
