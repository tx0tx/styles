"use client";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Field,
  FieldError,
  FieldLabel,
  Form,
  FormErrorSummary,
  Input,
  Link,
} from "@jplimack/styles";
import { useState } from "react";

const LABELS = { email: "Email", password: "Password" };

export function SignInForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [signedIn, setSignedIn] = useState(false);

  return (
    <Card style={{ maxWidth: "24rem" }}>
      <CardHeader>
        <CardTitle level={2}>Sign in</CardTitle>
        <CardDescription>Use the email you registered with.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form
          noValidate
          errors={errors}
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const next: Record<string, string> = {};
            if (!String(data.get("email")).includes("@")) {
              next.email = "Enter a valid email address.";
            }
            if (String(data.get("password")) === "") next.password = "Enter your password.";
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
          <Checkbox name="remember">Keep me signed in on this device</Checkbox>
          <Button type="submit" fullWidth>
            Sign in
          </Button>
          <p role="status" style={{ margin: 0 }}>
            {signedIn ? "Signed in." : null}
          </p>
          <Link href="#reset">Forgot your password?</Link>
        </Form>
      </CardContent>
    </Card>
  );
}
