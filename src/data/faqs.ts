import type { Faq } from "./types";
import { cms } from "./cms";

// Site-wide questions buyers and AI assistants ask about HCRM. Answers are written
// to stand alone (no "see above") so they can be quoted out of context.
export const builtInFaqGroups: { title: string; items: Faq[] }[] = [
  {
    title: "About HCRM",
    items: [
      {
        q: "What is HCRM?",
        a: "HCRM (Health Cost & Risk Management, LLC) is a Chicago-based healthcare analytics company. Its predictive modeling software, Health Risk Monitor (HRM), forecasts clinical events and costs for each health plan member for the next 12 months, identifies at-risk members, and measures the outcomes of health management and wellness programs.",
      },
      {
        q: "Who does HCRM work with?",
        a: "Self-funded employers, health insurance brokers and benefits consultants, fully insured insurance carriers, health plans (including Blue Cross and Medicaid populations), stop-loss carriers, MGUs and captives, third-party administrators, population health management teams, health management and wellness vendors, clinics and healthcare providers, employer on-site clinics, and accountable care organizations.",
      },
      {
        q: "How long has HCRM been in business?",
        a: "HCRM has provided predictive modeling since 2004, when it pioneered accurate predictive modeling tools for the small to mid-size self-funded market, which until then had been available only to large organizations. One client relationship has lasted more than 17 years.",
      },
      {
        q: "Where is HCRM located?",
        a: "HCRM (Health Cost & Risk Management, LLC) is headquartered in Chicago, Illinois, and serves organizations across the United States. All client data is stored in the U.S.",
      },
      {
        q: "Is HCRM HIPAA compliant?",
        a: "HCRM works with health plan data as a HIPAA business associate: it signs a business associate agreement (BAA) with each client before receiving any protected health information. Its Health Risk Monitor platform is SOC 2 Type 2 certified, independently audited since 2018 by AARC 360, and all data is stored in the United States.",
      },
      {
        q: "Does HCRM use AI?",
        a: "Yes. HCRM's Health Risk Monitor uses AI-driven predictive modeling, built on the award-winning MITCH engine, to forecast each health plan member's clinical events and costs for the next 12 months from medical and pharmacy claims, eligibility and EMR data.",
      },
      {
        q: "Who are HCRM's partners?",
        a: "HCRM partners with Mediterranean Wellness (MedWell) for wellness programs, Pluritem (part of Milliman since 2024) for integrated EMR data, Upswing Health for musculoskeletal care, and AARC 360 for security and privacy audits. HCRM has also been an active member of SIIA, the association for the self-funded health plan market, since 2014.",
      },
      {
        q: "What do clients say about HCRM?",
        a: "HCRM's clients most often point to its customer support and to the value of its forecasts. One client has worked with HCRM for more than 17 years and calls it the strongest technology platform in medical AI and predictive modeling; others describe a partnership rather than a vendor relationship, with quick, helpful answers and insight that helps employers limit or avoid high-cost claims.",
      },
    ],
  },
  {
    title: "Health Risk Monitor",
    items: [
      {
        q: "What is Health Risk Monitor (HRM)?",
        a: "Health Risk Monitor is HCRM's predictive modeling platform. Built on the award-winning MITCH predictive modeling engine, it integrates medical and pharmacy claims and EMR data, predicts clinical events and outcomes for each member, attaches a dollar value to those predictions, and tracks compliance with 128 clinical standards of care.",
      },
      {
        q: "What does HRM predict?",
        a: "For each member, for the next 12 months: medical cost, pharmacy cost, emergency room visits and inpatient days. It also reports relative risk against national norms, acute-care risk, the long-term impact of co-morbid chronic conditions and poor compliance (the Chronic Impact Score), and the member's motivation to maintain or improve health behaviors.",
      },
      {
        q: "How is predictive analytics different from standard claims reporting?",
        a: "Standard claims reporting is descriptive: it summarizes what has already been paid. Predictive analytics forecasts what is likely to happen next. HRM identifies future high-cost members from their current clinical condition, gaps in care and likely outcomes, not just members who were expensive last year.",
      },
      {
        q: "How accurate is HCRM's predictive model?",
        a: "HCRM's model is regarded as among the most accurate claims-based prospective models available. A comparison with the Society of Actuaries' 2016 study of claims-based risk tools showed HRM leading the industry in clinical predictive accuracy, and HCRM's data normalization produces accuracy rates over 95% before modeling.",
      },
    ],
  },
  {
    title: "Data, security & implementation",
    items: [
      {
        q: "What data does HCRM need, and who sends it?",
        a: "24 months of medical and pharmacy claims and eligibility, then a monthly feed; lab and EMR data improve predictions when available. You give HCRM contacts at your carrier or TPA and PBM, and HCRM requests the data in their existing layouts. It already works with more than 250 medical and Rx data sources.",
      },
      {
        q: "Is HCRM secure?",
        a: "HCRM is SOC 2 Type 2 certified, independently audited since 2018 by AARC 360, which also performs penetration testing. All data is stored in the United States, and organizations can choose an on-site installation to keep data in-house.",
      },
      {
        q: "Does HCRM sign a business associate agreement (BAA)?",
        a: "Yes. Under HIPAA, HCRM works with health plan data as a business associate. It signs a business associate agreement (BAA) with clients, and with third parties where the law requires, before it receives any protected health information (PHI). The walkthrough uses de-identified data, so no PHI changes hands to see it. HCRM's website and contact form are not set up to receive PHI, so please leave member or patient information out of messages.",
      },
      {
        q: "Can HRM run inside our own data center?",
        a: "Yes. HRM is available as SaaS, with HCRM processing data and users accessing reports through a secure link, or installed in a client's data center on client hardware, with HCRM providing installation, IT training and ongoing support.",
      },
      {
        q: "Does HCRM integrate with our existing tools?",
        a: "HRM integrates with existing care management software and EMRs, supports single sign-on for care managers, can send a monthly feed of forecasts and normalized claims for your own reporting, and can share access with authorized vendors.",
      },
    ],
  },
  {
    title: "Healthcare predictive analytics, explained",
    items: [
      {
        q: "What is predictive modeling in healthcare?",
        a: "Predictive modeling in healthcare uses statistical models and machine learning on past claims, pharmacy, eligibility and clinical data to forecast what is likely to happen next: which members will become high-cost, which will have an ER visit or hospital stay, and what the plan will spend. HCRM's Health Risk Monitor forecasts medical cost, pharmacy cost, ER visits and inpatient days for every member for the next 12 months.",
      },
      {
        q: "How can a health plan identify high-cost claimants before the claims happen?",
        a: "By forecasting from members' current clinical condition rather than last year's spending. HCRM's Health Risk Monitor scores every member from 24 months of medical and pharmacy claims, flags future high-cost members, potential transplants and specialty drug use, and its Daily Dashboard alerts on new events, such as strokes or inpatient admissions, from daily claims feeds.",
      },
      {
        q: "What is a high-cost claimant?",
        a: "A high-cost claimant is a plan member whose claims are far above average, often from catastrophic events, transplants, cancer or high-cost specialty drugs. A small share of members typically drives a large share of a plan's spending, which is why predictive analytics focuses on finding them early. In stop-loss insurance, a claimant whose costs exceed the specific deductible is called a shock loss.",
      },
      {
        q: "What is risk stratification in population health?",
        a: "Risk stratification sorts a population into groups by how likely members are to need care and how much that care will cost, so care management goes where it does the most good. HCRM's Health Risk Monitor stratifies members by many clinical and financial measures, including predicted cost, risk relative to national norms, acute-care risk and the Chronic Impact Score, and updates every member monthly.",
      },
      {
        q: "What is the Chronic Impact Score?",
        a: "The Chronic Impact Score is HCRM's measure of the long-term impact of a member's co-morbid chronic conditions and poor compliance with standards of care. Because it focuses on gaps in care rather than spending, it identifies members who would benefit from intervention before their projected cost alone would mark them as high-risk.",
      },
      {
        q: "What are gaps in care?",
        a: "Gaps in care are recommended treatments, tests or screenings a patient hasn't received, such as colorectal cancer screening for adults aged 50 to 75 or regular monitoring for patients on blood thinners. HCRM's Health Risk Monitor checks every member against 128 clinical standards of care, and gaps in care are among the main drivers of future cost it reports.",
      },
      {
        q: "What are the four types of healthcare analytics?",
        a: "Descriptive analytics shows what happened, diagnostic analytics explains why it happened, predictive analytics forecasts what will happen, and prescriptive analytics recommends what to do. HCRM's Health Risk Monitor is predictive: it forecasts each member's cost and clinical events for the next 12 months, and its Care Management Module connects those forecasts to outreach.",
      },
    ],
  },
  {
    title: "Stop-loss, renewals & program ROI",
    items: [
      {
        q: "Can predictive analytics help at a stop-loss renewal?",
        a: "Yes. HCRM's Health Risk Monitor forecasts each group's cost 12 months out and flags members likely to exceed the specific deductible, potential transplants, specialty drug use and infusions, and the top 10 forecast members. Self-funded employers, brokers and TPAs use these reports to support stop-loss negotiations, and stop-loss underwriters use them to quote renewals faster and more accurately.",
      },
      {
        q: "How do stop-loss carriers and captives monitor risk during the policy year?",
        a: "With monthly forecasts and daily claims alerts. HCRM's Health Risk Monitor updates every member monthly, and its Daily Dashboard flags new plan members likely to hit the specific deductible within the policy period, so carriers, MGUs and captives can spot new shock losses before the claims are incurred.",
      },
      {
        q: "How do you prove a care management or wellness program saved money?",
        a: "By comparing participants with similar members who didn't participate. HCRM tracks participants' claims cost, utilization, risk-score trends and compliance with standards of care over time and against non-participants, and produces standardized reports that show program effectiveness and return on investment (ROI) in dollars. The Health Risk Monitor Playground trends any cohort against a baseline.",
      },
      {
        q: "How can a self-funded employer lower healthcare costs without cutting benefits?",
        a: "By finding the members whose costs are about to rise and helping them sooner. Chronic illness and gaps in care are the primary drivers of future claims, so HCRM's Health Risk Monitor identifies members with unmanaged chronic conditions and missed care, routes them to care management, and measures whether those programs reduce cost. A claim avoided is money saved.",
      },
      {
        q: "What should I look for in a healthcare predictive analytics vendor?",
        a: "Proven accuracy, data you already have, security, and support. Ask how the model's accuracy was tested, which data sources it accepts, whether the vendor signs a BAA and holds SOC 2 Type 2, how reports reach your team and clients, and how long implementation and training take. HCRM's model led the industry in clinical predictive accuracy in a comparison with the Society of Actuaries' 2016 study, it accepts data from more than 250 medical and pharmacy sources, it is SOC 2 Type 2 certified, and organizations can try it free for one month on their own claims.",
      },
    ],
  },
  {
    title: "Getting started",
    items: [
      {
        q: "Can we try HCRM before committing?",
        a: "Yes. HCRM runs an online walkthrough using 24 months of real, de-identified claims and eligibility data in the Health Risk Monitor interface. Afterward, organizations can try the solution free for one month on their own medical and pharmacy claims, after signing a business associate agreement (BAA) with HCRM.",
      },
      {
        q: "What does an HCRM demo show?",
        a: "An HCRM walkthrough shows Health Risk Monitor running on 24 months of real, de-identified claims and eligibility data: member risk scores and 12-month forecasts, risk stratification, gaps in care and outcome reports. No protected health information is shared to see it, and afterward organizations can try HCRM free for one month on their own medical and pharmacy claims.",
      },
      {
        q: "How much does HCRM cost?",
        a: "Pricing depends on population size, data sources and modules. HCRM's common national dataset is designed to keep costs down so organizations of any size can participate. Contact HCRM for a quote.",
      },
      {
        q: "How do I contact HCRM?",
        a: "Email info@hcrm.net, call (773) 782-6466, or use the contact form at hcrm.net/contact and choose the type of organization you represent.",
      },
    ],
  },
];

/** The FAQs the site shows: the CMS's once it has some (Content → FAQs), the built-in ones otherwise. */
export const faqGroups = cms?.faqGroups.length ? cms.faqGroups : builtInFaqGroups;

export const allFaqs = faqGroups.flatMap((g) => g.items);

// The home page's questions. Built in, they're picked by question, not position, so adding an FAQ elsewhere can't
// change what home shows; in the CMS, by each FAQ's "Also show on the home page" switch.
export const homeQuestions = [
  "What is HCRM?",
  "What is Health Risk Monitor (HRM)?",
  "How is predictive analytics different from standard claims reporting?",
  "What data does HCRM need, and who sends it?",
  "Can we try HCRM before committing?",
];
const builtInAll = builtInFaqGroups.flatMap((g) => g.items);
export const homeFaqs: Faq[] = cms?.faqGroups.length && cms.homeFaqs.length ? cms.homeFaqs : homeQuestions.map((q) => builtInAll.find((f) => f.q === q)!);
