import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/** Temporary: checks the copied design system renders correctly. Replaced by the router next step. */
export default function App() {
  return (
    <main className="min-h-screen bg-background p-4 text-foreground sm:p-8">
      <Card className="mx-auto max-w-md">
        <CardHeader>
          <CardTitle className="font-display text-xl">Serving Foxes</CardTitle>
          <CardDescription>
            Design system check: colours, fonts and components
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button>Primary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="destructive">Delete</Button>
          <Badge>Badge</Badge>
          <Badge variant="secondary">Secondary</Badge>
        </CardContent>
      </Card>
    </main>
  );
}
