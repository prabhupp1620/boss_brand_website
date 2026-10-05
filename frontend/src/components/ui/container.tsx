import { cn } from "@/lib/utils";

/**
 * The single source of truth for horizontal rhythm. Every section uses this
 * so content stays optically aligned down the whole page.
 */
export function Container({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[88rem] px-5 sm:px-8 lg:px-12", className)}
      {...props}
    >
      {children}
    </div>
  );
}
