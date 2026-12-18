import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "../../utils/cn";

// Same look as the old app's tables. Use like normal HTML tables:
// <Table>
//   <thead><tr><Th>Name</Th></tr></thead>
//   <tbody><Tr><Td>Jane</Td></Tr></tbody>
// </Table>

interface TableProps {
  children: ReactNode;
}

export const Table = ({ children }: TableProps) => {
  return (
    <div className="relative w-full overflow-auto">
      <table className="w-full caption-bottom text-sm [&_thead_tr]:border-b [&_tbody_tr:last-child]:border-0">
        {children}
      </table>
    </div>
  );
};

export const Tr = ({ children }: TableProps) => {
  return <tr className="border-b transition-colors hover:bg-muted/50">{children}</tr>;
};

export const Th = ({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) => {
  return <th className={cn("h-10 px-2 text-left align-middle font-medium text-muted-foreground", className)} {...props} />;
};

export const Td = ({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) => {
  return <td className={cn("p-2 align-middle", className)} {...props} />;
};
