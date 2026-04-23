import React from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { 
  useListSearches, 
  useDeleteSearch,
  getListSearchesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trash2, Clock, ArrowRight, FileText, LayoutList } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function SearchesHistory() {
  const { data: searches, isPending } = useListSearches();
  const deleteSearch = useDeleteSearch();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await deleteSearch.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListSearchesQueryKey() });
      toast({ title: "Search deleted" });
    } catch (error) {
      toast({ title: "Failed to delete search", variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="py-12 px-4 sm:px-6 max-w-4xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <h1 className="font-serif text-4xl font-medium text-foreground mb-2">Search History</h1>
            <p className="text-muted-foreground">Revisit your past profile matches and schemes.</p>
          </div>
          <Link href="/find">
            <Button className="rounded-full">
              New Search
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        {isPending ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : !searches || searches.length === 0 ? (
          <div className="text-center py-24 flex flex-col items-center justify-center bg-card border border-dashed border-border rounded-3xl animate-in fade-in duration-500">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
              <LayoutList className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-medium text-foreground mb-2">No history yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              You haven't run any scheme searches. Start by filling out a profile.
            </p>
            <Link href="/find">
              <Button>Find Schemes</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {searches.map((search, i) => (
              <div 
                key={search.id} 
                className="animate-in slide-in-from-bottom-4 fade-in fill-mode-both"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <Link href={`/searches/${search.id}`}>
                  <Card className="transition-all hover:shadow-md hover:border-primary/40 cursor-pointer group relative overflow-hidden">
                    <CardContent className="p-0 flex flex-col sm:flex-row sm:items-stretch">
                      
                      <div className="p-6 flex-1 flex flex-col justify-center border-b sm:border-b-0 sm:border-r border-border/40">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-serif text-xl font-medium text-foreground group-hover:text-primary transition-colors">
                            {search.profile.occupation} in {search.profile.country}
                          </h3>
                          <div className="flex items-center gap-2 sm:hidden">
                            <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">
                              {search.schemeCount} matches
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {format(new Date(search.createdAt), "MMM d, yyyy")}
                          </span>
                          <span>•</span>
                          <span>{search.profile.ageGroup}</span>
                          <span>•</span>
                          <span>{search.profile.incomeLevel} Income</span>
                        </div>
                        
                        {search.topCategory && (
                          <div className="flex items-center gap-2 text-sm font-medium text-accent">
                            Top Match Category: <span className="bg-accent/10 px-2 py-0.5 rounded-md">{search.topCategory}</span>
                          </div>
                        )}
                      </div>

                      <div className="p-6 sm:w-48 bg-muted/10 flex sm:flex-col items-center justify-between sm:justify-center gap-4">
                        <div className="text-center hidden sm:block">
                          <div className="text-3xl font-serif text-foreground">{search.schemeCount}</div>
                          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Schemes</div>
                        </div>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 sm:self-end"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete this search?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently remove this search from your history. You can always run a new search with the same profile.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel onClick={(e) => e.stopPropagation()}>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={(e) => handleDelete(search.id, e)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>

                    </CardContent>
                  </Card>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
