import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function CommercialDisclosure() {
  const disclosureItems = [
    { label: "Legal Name", value: "Mohammad Ahmed Kamal" },
    { label: "Address", value: "3-1-26, Yotsugi, Katsushika-ku, Tokyo" },
    { label: "Phone Number", value: "+8108034447865" },
    { label: "Email Address", value: "ignotionkamal@gmail.com" },
    { label: "Additional Fee", value: "None" },
    { label: "Exchanges and Refunds", value: "Subscriptions cancel anytime but no refunds on lifetime access" },
    { label: "Delivery Time", value: "None" },
    { label: "Accepted Payment Methods", value: "Credit card" },
    { label: "Payment Processing", value: "Credit card payments are processed immediately" },
    { label: "Price", value: "$9/month or $49/year" },
  ];

  return (
    <div className="min-h-screen w-full bg-background text-foreground p-6 md:p-12">
      <div className="max-w-2xl mx-auto space-y-8">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors" data-testid="link-back-home">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Margin</span>
        </Link>

        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white text-black flex items-center justify-center font-serif font-bold text-xl rounded-sm">
              M
            </div>
            <span className="font-serif text-xl tracking-tight">Margin</span>
          </div>
          <h1 className="font-serif text-3xl md:text-4xl tracking-tight pt-4">Commercial Disclosure</h1>
          <p className="text-muted-foreground">Business information required by law</p>
        </div>

        <div className="border border-white/10 rounded-sm overflow-hidden">
          <table className="w-full" data-testid="table-disclosure">
            <tbody>
              {disclosureItems.map((item, index) => (
                <tr 
                  key={item.label} 
                  className={index % 2 === 0 ? "bg-white/5" : "bg-transparent"}
                >
                  <td className="px-4 py-3 text-muted-foreground font-medium w-1/3 border-r border-white/10 align-top">
                    {item.label}
                  </td>
                  <td className="px-4 py-3">
                    {item.label === "Email Address" ? (
                      <a 
                        href={`mailto:${item.value}`} 
                        className="text-muted-foreground underline hover-elevate"
                        data-testid="link-email"
                      >
                        {item.value}
                      </a>
                    ) : item.label === "Phone Number" ? (
                      <a 
                        href={`tel:${item.value}`} 
                        className="text-muted-foreground underline hover-elevate"
                        data-testid="link-phone"
                      >
                        {item.value}
                      </a>
                    ) : (
                      item.value
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="pt-8 pb-16 text-muted-foreground/40 text-sm">
          <span>© {new Date().getFullYear()} Margin</span>
        </footer>
      </div>
    </div>
  );
}
