import { Github } from "lucide-react";
import Link from "next/link";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import ThemeToggle from "./components/theme-toggle";
import { getSession } from "@/lib/auth/session";

export default async function Header() {
  const session = await getSession();

  return (
    <header className="fixed top-0 w-full flex items-center justify-between p-2">
      <div className="flex gap-2">
        {session && (
          <>
          <Badge variant="outline" className="border-none shadow-sm dark:bg-input/30">Strategy: {session.strategy}</Badge>
            <Badge variant="outline" className="font-mono border-none shadow-sm dark:bg-input/30">ID: {session.userId}</Badge>
            
          </>
        )}
      </div>
      <div className="flex items-center gap-1">
        <Button
          asChild
          size="icon-sm"
          className="rounded-full border-none shadow-sm font-sans"
          variant="outline"
        >
          <Link
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github className="size-3.25" />
          </Link>
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}