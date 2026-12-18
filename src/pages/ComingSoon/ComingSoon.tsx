import { Construction } from "lucide-react";

// Shown for menu items whose pages are not built yet.
const ComingSoon = () => {
  return (
    <div className="surface-panel flex flex-col items-center p-10 text-center">
      <Construction className="size-8 text-muted-foreground" />
      <h2 className="mt-3 text-lg font-semibold">Coming soon</h2>
      <p className="mt-1 text-sm text-muted-foreground">This page will be built in the next steps.</p>
    </div>
  );
};

export default ComingSoon;
