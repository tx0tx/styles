import { Button, Card, CardContent, CardHeader, CardTitle } from "@tx0tx/styles";
import { useState } from "react";

export function VisitorsPage() {
  const [count, setCount] = useState(0);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Visitors today</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{count} visitors</p>
        <Button onClick={() => setCount(count + 1)}>Add visitor</Button>
      </CardContent>
    </Card>
  );
}
