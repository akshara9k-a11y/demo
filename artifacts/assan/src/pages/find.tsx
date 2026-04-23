import React, { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/layout";
import { useCreateSearch, getListSearchesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Loader2, ArrowRight, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  country: z.string().min(2, "Country is required"),
  ageGroup: z.string().min(1, "Age group is required"),
  gender: z.string().optional(),
  occupation: z.string().min(1, "Occupation is required"),
  incomeLevel: z.string().min(1, "Income level is required"),
  education: z.string().optional(),
  situation: z.string().min(10, "Please provide more detail about your situation"),
});

type FormValues = z.infer<typeof formSchema>;

export default function FindSchemes() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createSearch = useCreateSearch();

  const [step, setStep] = useState(1);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      country: "",
      ageGroup: "",
      gender: "",
      occupation: "",
      incomeLevel: "",
      education: "",
      situation: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const response = await createSearch.mutateAsync({ data: { profile: data } });
      queryClient.invalidateQueries({ queryKey: getListSearchesQueryKey() });
      toast({
        title: "Search complete",
        description: "We found programs that match your profile.",
      });
      setLocation(`/searches/${response.id}`);
    } catch (error) {
      toast({
        title: "Search failed",
        description: "There was a problem analyzing your profile. Please try again.",
        variant: "destructive",
      });
    }
  };

  const nextStep = async () => {
    let isValid = false;
    if (step === 1) {
      isValid = await form.trigger(["country", "ageGroup", "gender"]);
    } else if (step === 2) {
      isValid = await form.trigger(["occupation", "incomeLevel", "education"]);
    }
    
    if (isValid) {
      setStep(s => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setStep(s => s - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (createSearch.isPending) {
    return (
      <Layout>
        <div className="flex-1 flex flex-col items-center justify-center p-4 min-h-[60vh] max-w-md mx-auto text-center animate-in fade-in zoom-in-95 duration-500">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-8 relative">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
          <h2 className="font-serif text-3xl font-medium text-foreground mb-4">
            Analyzing your profile...
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Our AI is reading through hundreds of government schemes, grants, and support programs to find the ones that best fit your specific situation.
          </p>
          <div className="mt-8 w-full bg-muted/50 rounded-full h-1 overflow-hidden">
            <div className="bg-primary h-full rounded-full w-2/3 animate-pulse" />
          </div>
          <p className="text-xs text-muted-foreground mt-4 font-medium uppercase tracking-wider">This usually takes 10-15 seconds</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="py-12 px-4 sm:px-6 max-w-2xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="font-serif text-4xl font-medium text-foreground mb-3">Tell us about yourself</h1>
          <p className="text-muted-foreground text-lg">
            The more accurate your profile, the better programs we can find for you.
          </p>
          <div className="flex items-center gap-2 mt-6">
            {[1, 2, 3].map((i) => (
              <div 
                key={i} 
                className={`h-2 flex-1 rounded-full transition-colors duration-500 ${
                  i <= step ? "bg-primary" : "bg-muted"
                }`} 
              />
            ))}
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Card className="shadow-lg border-border/50 animate-in slide-in-from-bottom-4 fade-in duration-500">
              
              {step === 1 && (
                <div className="space-y-6 p-6 sm:p-8">
                  <div className="space-y-2">
                    <h2 className="text-xl font-medium text-foreground">Basic Information</h2>
                    <p className="text-sm text-muted-foreground">Let's start with where you live and your age.</p>
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country of Residence</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. United States, India, UK..." {...field} className="h-12" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="ageGroup"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Age Group</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12">
                                <SelectValue placeholder="Select age group" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Under 18">Under 18</SelectItem>
                              <SelectItem value="18-24">18-24</SelectItem>
                              <SelectItem value="25-34">25-34</SelectItem>
                              <SelectItem value="35-44">35-44</SelectItem>
                              <SelectItem value="45-54">45-54</SelectItem>
                              <SelectItem value="55-64">55-64</SelectItem>
                              <SelectItem value="65+">65+</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gender (Optional)</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12">
                                <SelectValue placeholder="Select gender" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Female">Female</SelectItem>
                              <SelectItem value="Male">Male</SelectItem>
                              <SelectItem value="Non-binary">Non-binary</SelectItem>
                              <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription className="text-xs">Some schemes target specific genders.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6 p-6 sm:p-8">
                  <div className="space-y-2">
                    <h2 className="text-xl font-medium text-foreground">Work & Financials</h2>
                    <p className="text-sm text-muted-foreground">Many programs are based on income and occupation.</p>
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="occupation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Occupation</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12">
                              <SelectValue placeholder="Select occupation" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Student">Student</SelectItem>
                            <SelectItem value="Employed">Employed (Salaried)</SelectItem>
                            <SelectItem value="Self-employed">Self-employed / Freelance</SelectItem>
                            <SelectItem value="Business Owner">Business Owner</SelectItem>
                            <SelectItem value="Farmer">Farmer / Agriculture</SelectItem>
                            <SelectItem value="Unemployed">Unemployed</SelectItem>
                            <SelectItem value="Retired">Retired</SelectItem>
                            <SelectItem value="Homemaker">Homemaker</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="incomeLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Income Level</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12">
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Low">Low</SelectItem>
                              <SelectItem value="Middle">Middle</SelectItem>
                              <SelectItem value="High">High</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="education"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Education (Optional)</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12">
                                <SelectValue placeholder="Select level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="None">None</SelectItem>
                              <SelectItem value="Primary">Primary</SelectItem>
                              <SelectItem value="Secondary">Secondary / High School</SelectItem>
                              <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                              <SelectItem value="Postgraduate">Postgraduate</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6 p-6 sm:p-8">
                  <div className="space-y-2">
                    <h2 className="text-xl font-medium text-foreground">Your Situation</h2>
                    <p className="text-sm text-muted-foreground">Describe your specific needs, challenges, or goals. This helps our AI find exact matches.</p>
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="situation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Situation Details</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="I recently lost my job and am looking for retraining programs. I also have a small child..." 
                            className="min-h-[150px] resize-y text-base"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              <CardFooter className="flex justify-between border-t border-border/40 p-6 bg-muted/10">
                {step > 1 ? (
                  <Button type="button" variant="outline" onClick={prevStep} className="h-12 px-6">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                ) : (
                  <div />
                )}
                
                {step < 3 ? (
                  <Button type="button" onClick={nextStep} className="h-12 px-8 ml-auto">
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button type="submit" className="h-12 px-8">
                    Discover Schemes <Sparkles className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </CardFooter>
            </Card>
          </form>
        </Form>
      </div>
    </Layout>
  );
}

// Ensure Sparkles icon is imported
import { Sparkles } from "lucide-react";
