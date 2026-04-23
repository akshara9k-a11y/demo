import React from "react";
import { useParams, Link } from "wouter";
import { Layout } from "@/components/layout";
import { useGetSearch, getGetSearchQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Progress } from "@/components/ui/progress";
import { Loader2, ExternalLink, ArrowLeft, CheckCircle2, Info, Building, BookOpen, AlertCircle, FileText } from "lucide-react";
import { format } from "date-fns";

export default function SearchDetail() {
  const params = useParams();
  const id = Number(params.id);
  
  const { data: search, isPending, isError } = useGetSearch(id, {
    query: { enabled: !!id, queryKey: getGetSearchQueryKey(id) }
  });

  if (isPending) {
    return (
      <Layout>
        <div className="flex-1 flex justify-center items-center py-32">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </Layout>
    );
  }

  if (isError || !search) {
    return (
      <Layout>
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
          <AlertCircle className="h-12 w-12 text-destructive mb-4" />
          <h2 className="text-2xl font-medium text-foreground mb-2">Search not found</h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            This search doesn't exist or has been deleted.
          </p>
          <Link href="/searches">
            <Button variant="outline">Back to History</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Top Banner / Summary */}
      <div className="bg-primary text-primary-foreground border-b border-primary-foreground/10 pb-16">
        <div className="container max-w-5xl mx-auto px-4 sm:px-6 pt-8">
          <Link href="/searches">
            <Button variant="ghost" className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 -ml-4 mb-6">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to history
            </Button>
          </Link>
          
          <div className="grid md:grid-cols-3 gap-8 items-start">
            <div className="md:col-span-2 space-y-4">
              <Badge variant="secondary" className="bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30 border-0 mb-2">
                {search.schemes.length} Schemes Matched
              </Badge>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium leading-tight">
                AI Summary & Insights
              </h1>
              <div className="text-lg text-primary-foreground/90 leading-relaxed bg-primary-foreground/5 p-6 rounded-2xl backdrop-blur-sm">
                <FileText className="w-6 h-6 mb-3 text-primary-foreground/50" />
                {search.summary}
              </div>
            </div>
            
            <div className="bg-background/10 rounded-2xl p-6 backdrop-blur-md border border-primary-foreground/10">
              <h3 className="font-medium mb-4 pb-2 border-b border-primary-foreground/10">Profile Profile</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-primary-foreground/70">Location</dt>
                  <dd className="font-medium text-right">{search.profile.country}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-primary-foreground/70">Age Group</dt>
                  <dd className="font-medium text-right">{search.profile.ageGroup}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-primary-foreground/70">Occupation</dt>
                  <dd className="font-medium text-right">{search.profile.occupation}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-primary-foreground/70">Income</dt>
                  <dd className="font-medium text-right">{search.profile.incomeLevel}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-primary-foreground/70">Searched On</dt>
                  <dd className="font-medium text-right">{format(new Date(search.createdAt), "MMM d, yyyy")}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Schemes List */}
      <div className="container max-w-5xl mx-auto px-4 sm:px-6 -mt-8 pb-24">
        <div className="space-y-6">
          {search.schemes.map((scheme, i) => (
            <Card 
              key={scheme.id} 
              className="overflow-hidden border-border/60 shadow-lg animate-in slide-in-from-bottom-8 fade-in fill-mode-both"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="p-6 sm:p-8 flex flex-col md:flex-row gap-6 md:items-start">
                
                {/* Score Column */}
                <div className="flex flex-col items-center justify-center shrink-0 w-full md:w-32 bg-muted/30 rounded-xl p-4 border border-border/50">
                  <div className="text-3xl font-serif font-medium text-primary mb-1">
                    {scheme.matchScore}%
                  </div>
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Match Score</div>
                  <Progress value={scheme.matchScore} className="h-2 w-full" />
                </div>

                {/* Content Column */}
                <div className="flex-1 space-y-4">
                  <div>
                    <Badge variant="outline" className="mb-3 text-accent border-accent/30 bg-accent/5">
                      {scheme.category}
                    </Badge>
                    <h2 className="text-2xl font-serif font-medium text-foreground leading-tight">
                      {scheme.name}
                    </h2>
                  </div>

                  <p className="text-muted-foreground text-base leading-relaxed">
                    {scheme.description}
                  </p>
                  
                  <div className="bg-primary/5 border border-primary/10 rounded-lg p-4 flex gap-3 text-sm">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="font-medium text-foreground block mb-1">Why this matches you:</span>
                      <span className="text-muted-foreground">{scheme.matchReason}</span>
                    </div>
                  </div>

                  <Accordion type="single" collapsible className="w-full mt-6">
                    <AccordionItem value="details" className="border-border">
                      <AccordionTrigger className="text-sm font-medium hover:no-underline hover:text-primary">
                        View eligibility & application details
                      </AccordionTrigger>
                      <AccordionContent className="pt-4 pb-2 space-y-6">
                        
                        <div className="grid sm:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <h4 className="flex items-center gap-2 font-medium text-foreground">
                              <Info className="w-4 h-4 text-accent" /> Eligibility
                            </h4>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{scheme.eligibility}</p>
                          </div>
                          <div className="space-y-2">
                            <h4 className="flex items-center gap-2 font-medium text-foreground">
                              <Building className="w-4 h-4 text-accent" /> Benefits
                            </h4>
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{scheme.benefits}</p>
                          </div>
                        </div>

                        <div className="space-y-2 pt-4 border-t border-border/50">
                          <h4 className="flex items-center gap-2 font-medium text-foreground">
                            <BookOpen className="w-4 h-4 text-accent" /> How to Apply
                          </h4>
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{scheme.howToApply}</p>
                        </div>
                        
                        {scheme.officialUrl && (
                          <div className="pt-4">
                            <Button asChild variant="outline" className="w-full sm:w-auto border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                              <a href={scheme.officialUrl} target="_blank" rel="noreferrer">
                                Visit Official Website <ExternalLink className="w-4 h-4 ml-2" />
                              </a>
                            </Button>
                          </div>
                        )}
                        
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>

              </div>
            </Card>
          ))}
          
          {search.schemes.length === 0 && (
             <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border shadow-sm">
                <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-medium mb-2 text-foreground">No perfect matches found</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Based on the profile provided, our AI couldn't find highly relevant schemes. You might want to run a new search with more details in the "Situation" field.
                </p>
             </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
