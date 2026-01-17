import { useState } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button-custom";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { Copy, MessageSquare, AlertCircle, DollarSign, Clock, Sparkles } from "lucide-react";

interface Objection {
  id: string;
  objection: string;
  category: string;
  responses: {
    title: string;
    script: string;
  }[];
  tips: string[];
}

const commonObjections: Objection[] = [
  {
    id: "too-expensive",
    objection: "That is too expensive",
    category: "Price",
    responses: [
      {
        title: "Value Breakdown",
        script: "I understand budget is a concern. Let me break down what is included in this price:\n\n- [List specific deliverables]\n- [Mention revisions included]\n- [Highlight any ongoing support]\n\nWhen you factor in the time you would spend doing this yourself or hiring someone less experienced who might need more revisions, this investment actually saves you money in the long run."
      },
      {
        title: "ROI Focus",
        script: "I hear you. Let me ask - what would this project be worth to you if it brought in [X new customers / saved Y hours per week / increased conversions by Z%]?\n\nMy pricing reflects the value I deliver. Previous clients in your industry have seen [specific result]. Would that kind of return justify this investment for you?"
      },
      {
        title: "Scope Adjustment",
        script: "I appreciate you sharing that. I have two options for you:\n\n1. We can adjust the scope to fit your budget. For example, I could [describe reduced scope] for $[lower price].\n\n2. We can break this into phases, starting with the most critical elements now and adding more later.\n\nWhich approach works better for your situation?"
      }
    ],
    tips: [
      "Never immediately lower your price - it signals you were overcharging",
      "Ask about their budget before offering alternatives",
      "Focus on value delivered, not hours worked"
    ]
  },
  {
    id: "can-you-do-for-x",
    objection: "Can you do it for $X?",
    category: "Negotiation",
    responses: [
      {
        title: "Scope Trade-off",
        script: "I could do a version for $X. Here is what that would look like:\n\n[Describe reduced deliverables]\n\nThis gets you [core benefit] while staying within your budget. Would that work for you, or is the full scope more important?"
      },
      {
        title: "Clarify Constraints",
        script: "Help me understand - is $X a hard budget limit, or is there flexibility if we can demonstrate the value? I am asking because I want to find a solution that truly works for both of us.\n\nIf it is a firm limit, I can show you what is achievable at that price point."
      },
      {
        title: "Stand Your Ground",
        script: "I appreciate you being upfront about your budget. Unfortunately, $X would not allow me to deliver the quality you deserve for this project.\n\nWhat I can do is [offer alternative: payment plan, phased approach, or referral to someone else]. Which of these might work for you?"
      }
    ],
    tips: [
      "Get them to name a number first when possible",
      "Never go below your walk-away price",
      "Have a pre-planned reduced scope option ready"
    ]
  },
  {
    id: "competitor-cheaper",
    objection: "Your competitor is cheaper",
    category: "Comparison",
    responses: [
      {
        title: "Differentiation",
        script: "There are definitely cheaper options out there. Let me share why my clients choose to work with me:\n\n- [Your unique value proposition]\n- [Specific expertise relevant to them]\n- [Results you have achieved]\n\nWhat is most important to you in choosing who to work with?"
      },
      {
        title: "Risk Assessment",
        script: "That is good to know. Can I ask - what specifically are they offering at that price?\n\nI have seen projects come to me after cheaper options did not work out. The cost of fixing problems often exceeds the original savings. I am not saying that will happen, but it is worth considering the risk."
      },
      {
        title: "Apples to Oranges",
        script: "I would be curious to compare what is included in their quote versus mine. Sometimes the prices look different because the scope is different.\n\nCould you share their proposal? I want to make sure you are comparing equivalent services so you can make the best decision for your needs."
      }
    ],
    tips: [
      "Never badmouth competitors directly",
      "Focus on your unique strengths",
      "Ask what matters most to help them self-select"
    ]
  },
  {
    id: "think-about-it",
    objection: "I need to think about it",
    category: "Stalling",
    responses: [
      {
        title: "Uncover Concerns",
        script: "Absolutely, this is an important decision. To help you think it through, may I ask - what specific aspects are you weighing?\n\nI want to make sure you have all the information you need. Is there anything I have not addressed that would help with your decision?"
      },
      {
        title: "Set Timeline",
        script: "Of course, take the time you need. When do you think you will have a decision? I am asking because my schedule fills up quickly, and I want to make sure I can prioritize your project if you decide to move forward.\n\nWould it help if I sent a summary of what we discussed?"
      },
      {
        title: "Create Urgency",
        script: "I understand. Just so you know, I can only hold this timeline [or price] until [specific date] because I have other inquiries for similar work.\n\nNo pressure at all - I just want to be transparent about availability. What would help you make a decision by then?"
      }
    ],
    tips: [
      "\"Think about it\" usually means there is an unaddressed concern",
      "Always get a specific follow-up date",
      "Send a recap email after the conversation"
    ]
  },
  {
    id: "budget-approved",
    objection: "I need to get budget approved",
    category: "Authority",
    responses: [
      {
        title: "Support Their Case",
        script: "I understand. Would it help if I prepared materials for your budget discussion? I can put together:\n\n- A one-page summary of the project and expected outcomes\n- ROI projections based on similar projects\n- Answers to questions your decision-makers might ask\n\nWhat would be most helpful for your internal conversation?"
      },
      {
        title: "Understand Process",
        script: "Of course. Can you walk me through your approval process? Who else is involved, and what do they typically want to know?\n\nI have been through this before and can help position the request in a way that addresses common concerns. What timeline are you looking at for approval?"
      }
    ],
    tips: [
      "Ask about the approval process early in conversations",
      "Offer to join the budget discussion if possible",
      "Provide easy-to-share documentation"
    ]
  },
  {
    id: "rush-job",
    objection: "We need this done by [unrealistic date]",
    category: "Timeline",
    responses: [
      {
        title: "Rush Pricing",
        script: "I can accommodate that timeline, but I want to be upfront - rush projects require me to reprioritize other work and often mean longer hours.\n\nFor this timeline, I would need to add a rush fee of [X%]. This ensures I can dedicate the focus needed to deliver quality work fast. Does that work for you?"
      },
      {
        title: "Reality Check",
        script: "I appreciate the urgency. Let me share what is realistic:\n\n- At that timeline, I could deliver [reduced scope]\n- For the full scope, I would need until [realistic date]\n\nWhich matters more - getting something by [their date] or having everything done right? There is no wrong answer, I just want to set proper expectations."
      }
    ],
    tips: [
      "Always charge a premium for rush work (25-50%)",
      "Be clear about what might be sacrificed for speed",
      "Protect yourself - rushed work often leads to scope creep"
    ]
  }
];

export default function NegotiationPage() {
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast({
      title: "Copied to clipboard",
      description: "Script copied successfully",
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Price": return <DollarSign className="w-4 h-4" />;
      case "Timeline": return <Clock className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  return (
    <LayoutShell>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-title">Negotiation Scripts</h1>
          <p className="text-muted-foreground mt-2">
            Proven responses to common client objections. Copy, customize, and close the deal with confidence.
          </p>
        </div>

        <div className="mb-6 p-4 bg-muted/50 rounded-lg border">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <h3 className="font-medium text-foreground">Pro Tips for Price Conversations</h3>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                <li>Stay calm and curious - objections are information, not rejection</li>
                <li>Ask questions before jumping to solutions</li>
                <li>Silence is powerful - let them fill the gap after your response</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {commonObjections.map((obj) => (
            <Card key={obj.id} data-testid={`card-objection-${obj.id}`}>
              <Accordion type="single" collapsible>
                <AccordionItem value={obj.id} className="border-0">
                  <AccordionTrigger className="px-6 py-4 hover:no-underline">
                    <div className="flex items-center gap-3 text-left">
                      <div className="p-2 rounded-full bg-primary/10 text-primary">
                        {getCategoryIcon(obj.category)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">"{obj.objection}"</span>
                          <Badge variant="secondary" className="text-xs">{obj.category}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{obj.responses.length} response scripts</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6">
                    <div className="space-y-4">
                      {obj.responses.map((response, idx) => (
                        <div 
                          key={idx} 
                          className="p-4 bg-muted/30 rounded-lg border"
                          data-testid={`script-${obj.id}-${idx}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-foreground">{response.title}</h4>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyToClipboard(response.script, `${obj.id}-${idx}`)}
                              data-testid={`btn-copy-${obj.id}-${idx}`}
                            >
                              <Copy className="w-4 h-4 mr-1" />
                              {copiedId === `${obj.id}-${idx}` ? "Copied" : "Copy"}
                            </Button>
                          </div>
                          <p className="text-sm text-muted-foreground whitespace-pre-line">{response.script}</p>
                        </div>
                      ))}

                      {obj.tips.length > 0 && (
                        <div className="mt-4 pt-4 border-t">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertCircle className="w-4 h-4 text-amber-500" />
                            <span className="text-sm font-medium text-foreground">Tips for this objection:</span>
                          </div>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            {obj.tips.map((tip, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-primary">•</span>
                                {tip}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </Card>
          ))}
        </div>
      </div>
    </LayoutShell>
  );
}
