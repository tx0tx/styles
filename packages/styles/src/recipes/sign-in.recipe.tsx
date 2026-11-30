import { useState } from "react";
import { Button } from "../components/button/button.tsx";
import { Card, CardContent } from "../components/card/card.tsx";
import { Checkbox } from "../components/checkbox/checkbox.tsx";
import { Container } from "../components/container/container.tsx";
import { Field, FieldError, FieldLabel } from "../components/field/field.tsx";
import { Form, FormErrorSummary } from "../components/form/form.tsx";
import { Heading } from "../components/heading/heading.tsx";
import { Input } from "../components/input/input.tsx";
import { Link } from "../components/link/link.tsx";
import { Logo } from "../components/logo/logo.tsx";
import { Stack } from "../components/stack/stack.tsx";
import { Text } from "../components/text/text.tsx";

const LABELS = { email: "Email", password: "Password" };

export function SignInPage() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [signedIn, setSignedIn] = useState(false);

  return (
    <main>
      <Container size="sm">
        <Stack gap="6">
          <Logo />
          <Heading level={1}>Sign in to Quill</Heading>
          <Card>
            <CardContent>
              <Form
                noValidate
                errors={errors}
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const email = String(data.get("email") ?? "");
                  const password = String(data.get("password") ?? "");
                  const next: Record<string, string> = {};
                  if (email === "") next.email = "Enter your email address";
                  else if (!email.includes("@"))
                    next.email = "Enter an email address like name@example.com";
                  if (password === "") next.password = "Enter your password";
                  setErrors(next);
                  setSignedIn(Object.keys(next).length === 0);
                }}
              >
                <FormErrorSummary labels={LABELS} />
                <Field name="email" required>
                  {(control) => (
                    <>
                      <FieldLabel>Email</FieldLabel>
                      <Input name="email" type="email" autoComplete="email" {...control} />
                      <FieldError />
                    </>
                  )}
                </Field>
                <Field name="password" required>
                  {(control) => (
                    <>
                      <FieldLabel>Password</FieldLabel>
                      <Input
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        {...control}
                      />
                      <FieldError />
                    </>
                  )}
                </Field>
                <Link href="/forgot-password">Forgot your password?</Link>
                <Checkbox name="remember">Keep me signed in</Checkbox>
                <Button type="submit" fullWidth>
                  Sign in
                </Button>
                <Text role="status">{signedIn ? "Signed in." : null}</Text>
              </Form>
            </CardContent>
          </Card>
          <Text>
            New to Quill? <Link href="/sign-up">Create an account</Link>
          </Text>
        </Stack>
      </Container>
    </main>
  );
}
