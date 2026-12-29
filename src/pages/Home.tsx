import Layout from "@/components/Layout";
import { FaqList } from "@/components/Blocks";
import StoryRail from "@/components/StoryRail";
import MemberStory from "@/components/infographics/MemberStory";
import Hero from "@/components/home/Hero";
import { AudienceScene, ConnectScene } from "@/components/home/Scenes";
import { allFaqs } from "@/data/faqs";

// Picked by question, not position, so adding an FAQ elsewhere can't change what home shows.
const homeQuestions = [
  "What is HCRM?",
  "What is Health Risk Monitor (HRM)?",
  "How is predictive analytics different from standard claims reporting?",
  "What data does HCRM need, and who sends it?",
  "Can we try HCRM before committing?",
];
export const homeFaqs = homeQuestions.map((q) => allFaqs.find((f) => f.q === q)!);

// The home page answers three questions and stops: what HCRM is (the product, hero), what it does and how
// (connect the data → forecast every member → act), and who it is for. Supporting stories live on the
// page they belong to: the risk (/healthcare-predictive-analytics/), the avoided loss (/our-software/),
// proof (/testimonials-and-impact/) and mission (/who-we-are/). Long-form answers sit in the FAQ.
const homeCta = {
  eyebrow: "04 · Your plan",
  title: "Every plan has a Member 0417. Find yours.",
  body: "We'll run 24 months of your de-identified claims in Health Risk Monitor. Then try it free for a month.",
  secondary: { label: "How HCRM works", to: "/our-software/" },
  chapter: { label: "Your plan", status: "", tone: "safe" as const },
};

export default function Home() {
  return (
    <Layout cta={homeCta}>
      <StoryRail />
      <Hero />
      <ConnectScene n="01" id="what-hcrm-does" />
      <div data-chapter="How it works" data-tone="watch">
        <MemberStory />
      </div>
      <AudienceScene n="03" />
      <div className="border-t border-rule bg-white">
        <FaqList faqs={homeFaqs} />
      </div>
    </Layout>
  );
}
