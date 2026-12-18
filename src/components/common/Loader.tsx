import { Loader2 } from "lucide-react";

interface LoaderProps {
  fullScreen?: boolean;
}

// Spinning circle. fullScreen centers it on the whole page.
const Loader = ({ fullScreen = false }: LoaderProps) => {
  return (
    <div className={fullScreen ? "flex min-h-screen items-center justify-center bg-background" : "flex min-h-[40vh] items-center justify-center"}>
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  );
};

export default Loader;
