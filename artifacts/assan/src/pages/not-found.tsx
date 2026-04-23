import React from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Layout>
      <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
        <h1 className="font-serif text-6xl font-medium text-primary mb-4">404</h1>
        <h2 className="text-2xl font-medium text-foreground mb-2">Page not found</h2>
        <p className="text-muted-foreground max-w-md mx-auto mb-8">
          We couldn't find the page you were looking for. It might have been moved or doesn't exist.
        </p>
        <Link href="/">
          <Button size="lg" className="rounded-full">
            Return to Home
          </Button>
        </Link>
      </div>
    </Layout>
  );
}

