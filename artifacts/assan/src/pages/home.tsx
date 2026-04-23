import React from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  useGetStats, 
  useGetPopularCategories, 
  useListSearches 
} from "@workspace/api-client-react";
import { ArrowRight, Sparkles, Building, Globe, Target, Clock, ShieldCheck } from "lucide-react";
import { format } from "date-fns";

export default function Home() {
  const { data: stats } = useGetStats();
  const { data: categories } = useGetPopularCategories();
  const { data: searches } = useListSearches();

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative px-4 py-24 sm:py-32 sm:px-6 lg:px-8 text-center flex flex-col items-center justify-center min-h-[70vh]">
        <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <Badge variant="secondary" className="px-3 py-1 text-sm font-medium bg-primary/10 text-primary hover:bg-primary/15 border-0">
            <Sparkles className="w-3.5 h-3.5 mr-1.5" />
            Your guide to government support
          </Badge>
          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-medium tracking-tight text-foreground leading-[1.1]">
            Find the schemes you <br className="hidden sm:block" />
            <span className="text-primary italic">actually qualify for.</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Stop reading through endless pages of bureaucratic requirements. 
            Tell us a bit about your situation, and our AI will match you with 
            grants, subsidies, and welfare programs built for people like you.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/find" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto rounded-full px-8 h-14 text-base shadow-lg shadow-primary/20 transition-all hover:scale-105">
                Start your search
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link href="/searches" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full px-8 h-14 text-base bg-background/50 backdrop-blur-sm border-border hover:bg-muted">
                View past searches
              </Button>
            </Link>
          </div>
          
          <div className="pt-10 flex items-center justify-center gap-2 text-sm text-muted-foreground font-medium">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>Private, secure, and entirely free to use.</span>
          </div>
        </div>
      </section>

      {/* Stats & Trust Section */}
      <section className="border-y border-border/40 bg-muted/30 py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-border/40">
            <div className="space-y-2">
              <p className="text-3xl font-serif font-medium text-foreground">
                {stats?.totalSchemesSurfaced?.toLocaleString() || "1,200+"}
              </p>
              <p className="text-sm font-medium text-muted-foreground">Schemes found</p>
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-serif font-medium text-foreground">
                {stats?.totalSearches?.toLocaleString() || "5,000+"}
              </p>
              <p className="text-sm font-medium text-muted-foreground">People helped</p>
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-serif font-medium text-foreground">
                {stats?.averageMatchScore ? `${Math.round(stats.averageMatchScore)}%` : "85%"}
              </p>
              <p className="text-sm font-medium text-muted-foreground">Avg. match score</p>
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-serif font-medium text-foreground">
                {stats?.countriesCovered || "12"}
              </p>
              <p className="text-sm font-medium text-muted-foreground">Countries covered</p>
            </div>
          </div>
        </div>
      </section>

      {/* Content grid */}
      <section className="py-24 px-4 sm:px-6 max-w-5xl mx-auto grid md:grid-cols-2 gap-16">
        
        {/* Left Column: Popular Categories */}
        <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700 delay-150 fill-mode-both">
          <div>
            <h2 className="font-serif text-3xl font-medium text-foreground mb-3">Popular Categories</h2>
            <p className="text-muted-foreground">The most frequently matched support areas.</p>
          </div>
          
          <div className="space-y-4">
            {(categories || []).slice(0, 5).map((cat, i) => (
              <div key={cat.category} className="group relative overflow-hidden rounded-2xl border border-border bg-card p-4 transition-all hover:shadow-md hover:border-primary/20">
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                      {i % 3 === 0 ? <Building className="w-5 h-5" /> : 
                       i % 3 === 1 ? <Globe className="w-5 h-5" /> : 
                       <Target className="w-5 h-5" />}
                    </div>
                    <span className="font-medium text-foreground">{cat.category}</span>
                  </div>
                  <Badge variant="secondary" className="bg-muted text-muted-foreground font-normal">
                    {cat.count} matched
                  </Badge>
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              </div>
            ))}
            
            {(!categories || categories.length === 0) && (
              <div className="text-center py-8 text-muted-foreground bg-muted/30 rounded-2xl border border-dashed border-border">
                Loading categories...
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Recent Searches */}
        <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-700 delay-300 fill-mode-both">
          <div>
            <h2 className="font-serif text-3xl font-medium text-foreground mb-3">Your Recent Searches</h2>
            <p className="text-muted-foreground">Pick up where you left off.</p>
          </div>

          <div className="space-y-4">
            {searches?.slice(0, 3).map((search) => (
              <Link key={search.id} href={`/searches/${search.id}`}>
                <Card className="transition-all hover:shadow-md hover:border-primary/30 cursor-pointer overflow-hidden group">
                  <CardHeader className="pb-3 pt-5">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-base font-medium leading-tight group-hover:text-primary transition-colors">
                        {search.profile.occupation} in {search.profile.country}
                      </CardTitle>
                      <Badge variant="outline" className="text-xs bg-background">
                        {search.schemeCount} matches
                      </Badge>
                    </div>
                    <CardDescription className="flex items-center gap-1.5 mt-1">
                      <Clock className="w-3.5 h-3.5" />
                      {format(new Date(search.createdAt), "MMM d, yyyy")}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-5 pt-0">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {search.profile.situation || "No situation details provided."}
                    </p>
                    {search.topCategory && (
                      <div className="mt-3 inline-flex items-center text-xs font-medium text-accent">
                        Top match: {search.topCategory}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}

            {(!searches || searches.length === 0) && (
              <div className="text-center py-12 flex flex-col items-center justify-center text-muted-foreground bg-muted/30 rounded-2xl border border-dashed border-border">
                <Clock className="w-8 h-8 mb-3 opacity-50" />
                <p>No recent searches.</p>
                <Link href="/find" className="mt-2 text-primary hover:underline text-sm font-medium">
                  Start your first search
                </Link>
              </div>
            )}
          </div>
        </div>

      </section>
    </Layout>
  );
}
