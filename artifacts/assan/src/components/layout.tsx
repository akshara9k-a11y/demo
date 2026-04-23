import React from "react";
import { Link } from "wouter";
import { Compass, BookOpen, Clock } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background relative overflow-hidden">
      {/* Soft background glow */}
      <div className="pointer-events-none fixed -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px] mix-blend-multiply" />
      <div className="pointer-events-none fixed -bottom-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-accent/5 blur-[120px] mix-blend-multiply" />
      
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto max-w-5xl flex h-16 items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Compass className="h-4 w-4" />
            </div>
            <span className="font-serif text-xl font-medium tracking-tight text-foreground">
              Assan
            </span>
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="/find" className="transition-colors hover:text-foreground flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Find Schemes</span>
            </Link>
            <Link href="/searches" className="transition-colors hover:text-foreground flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">History</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-border/40 bg-muted/20 py-8">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 text-center text-sm text-muted-foreground">
          <p>Assan — Demystifying bureaucracy, one search at a time.</p>
          <p className="mt-2 opacity-70">A calm, trustworthy guide to programs you qualify for.</p>
        </div>
      </footer>
    </div>
  );
}
