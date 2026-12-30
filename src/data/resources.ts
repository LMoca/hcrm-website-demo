// The six posts listed on hcrm.net/resources/. Each page carries the full text: the post itself for the
// case study, and the linked PDF for the rest (those posts on hcrm.net are a teaser and a "View PDF" button).
// Text is verbatim apart from obvious typo fixes (the case study's two charts are
// served from public/ at their hcrm.net paths too, with alt text written for them); dropped: each PDF's "About HCRM" boilerplate (the article
// page has its own) and contacts who are no longer at HCRM. The PDFs are served from public/ at their
// hcrm.net paths. Generated from the source documents; footnote markers are written {^n}.
// Once HCRM's CMS is connected, what's published there takes over (src/data/cms.ts, docs/CMS.md).
import { cms } from "./cms";

export type Block =
  | { kind: "p"; text: string }
  | { kind: "h2"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "table"; caption: string; head: [string, string]; rows: [string, string][] }
  | { kind: "figure"; title: string; text: string }
  | { kind: "notes"; items: string[] }
  | { kind: "contact"; name: string; email: string; phone: string }
  | { kind: "guidelines" }
  // the blocks below come only from posts written in the CMS (scripts/lib/cms-shape.mjs)
  | { kind: "h3"; text: string }
  | { kind: "ol"; items: string[] }
  | { kind: "image"; src: string; alt: string; caption?: string; width?: number; height?: number }
  | { kind: "quote"; text: string; by?: string }
  | { kind: "callout"; tone: string; title?: string; text: string }
  | { kind: "cta"; label: string; href: string };

export type Article = {
  slug: string;
  title: string;
  /** When the post was published on hcrm.net (WordPress post date, UTC). */
  published: string;
  /** When hcrm.net last modified it (UTC). All six read 2025-10-13: the site rebuild, not a content change. */
  modified: string;
  topic: string;
  summary: string;
  /** Where the page's text comes from on hcrm.net: the post itself, or the PDF it links to. */
  source: "post" | "pdf";
  pdf?: string;
  pdfLabel?: string;
  /** Optional search title from the CMS; the page title otherwise. */
  seoTitle?: string;
  body: Block[];
};

export const builtInArticles: Article[] = [
  {
    "slug": "predictive-analytics-and-cost-containment",
    "title": "Predictive Analytics and Cost Containment",
    "published": "2024-08-29T19:10:00+00:00",
    "modified": "2025-10-13T20:39:48+00:00",
    "topic": "Case study",
    "summary": "How one employer group cut cost per member from $825 to $450 in two years by managing the 5% of members who drive most of its spend.",
    "source": "post",
    "body": [
      {
        "kind": "p",
        "text": "Predictive analytics is essential for managing medical expenses and enhancing health outcomes for health plan members. The Health Risk Monitor (HRM) app identifies “MOVERS,” who are members expected to experience a substantial increase in costs and clinical risks. Clinical users can quickly and accurately pinpoint and categorize members based on their future healthcare expenses and clinical risks, resulting in improved health and reduced costs. This identification can lead to cost-saving opportunities by managing these members and potentially preventing catastrophic claims. The Stratification Report categorizes members based on their projected costs and clinical risks, offering a clear guide for implementing cost-containment strategies."
      },
      {
        "kind": "h2",
        "text": "Cost Saving Opportunities"
      },
      {
        "kind": "p",
        "text": "Another potential cost-saving opportunity is working with the catastrophic population. Around 5% of the population drives most of the health plan spending. Health Risk Monitor identifies future catastrophic members so that our clients can be sure they are being managed before claims are incurred. Trend reporting provides outcomes of any cost containment effort, specifically focusing on catastrophic members. The following analysis from one of our clients demonstrates how this tool can effectively showcase outcomes."
      },
      {
        "kind": "image",
        "src": "/wp-content/uploads/2025/09/ImpactofPredictiveAnalytics-1-3.jpg",
        "width": 1900,
        "height": 1134,
        "alt": "Line chart of cost per member, June 2016 to June 2018: the employer group falls from about $830 to about $460, while the national average stays near $370 and the regional average near $320.",
        "caption": "Cost per member: the employer group against the national and regional averages."
      },
      {
        "kind": "h2",
        "text": "Predictive Analytics and Cost Containment Analysis"
      },
      {
        "kind": "p",
        "text": "This report compares an employer group to the national and regional benchmarks. This comparison identifies areas where the employer group is performing well and areas where there is room for improvement. The employer group significantly reduced costs over two years, lowering the cost per member from $825 to $450. The group achieved this reduction by effectively working with the catastrophic population, underscoring the potential of predictive analytics in cost containment."
      },
      {
        "kind": "p",
        "text": "This graph illustrates the catastrophic population in the same employer group (5% of the population) and how the catastrophic member’s trend compared to the employer group baseline over two years. The catastrophic members saw a reduction from $6,000 per member per month to just under $4,000, emphasizing the importance and effectiveness of working with the catastrophic population or the top 5% driving most of the spend."
      },
      {
        "kind": "p",
        "text": "NOTE: the blue “Employer Group” line below is the same as the above, but the scale has changed."
      },
      {
        "kind": "p",
        "text": "The cost per member going from $825 to $450 over 2 years and this was accomplished by working with the catastrophic population."
      },
      {
        "kind": "image",
        "src": "/wp-content/uploads/2025/09/ImpactofPredictiveAnalytics-2-2.jpg",
        "width": 1895,
        "height": 1132,
        "alt": "Line chart of cost per member, June 2016 to June 2018: the catastrophic population falls from about $6,000 to under $4,000 a month, shown above the employer group line on a larger scale.",
        "caption": "Cost per member: the catastrophic population against the employer group."
      },
      {
        "kind": "p",
        "text": "HCRM has created another enhancement that works in concert with the Playground. Called Care Management Admin, it is in the final testing phase. This feature will allow our clients to show trends for any of their care management programs in the Playground to demonstrate outcomes."
      },
      {
        "kind": "contact",
        "name": "Kelsey Simmons",
        "email": "ksimmons@hcrm.net",
        "phone": "(574) 377-4283"
      }
    ]
  },
  {
    "slug": "identifying-members-needing-intervention-prior-to-projected-increase-in-cost",
    "title": "Identifying Members Needing Intervention Prior to Projected Increase in Cost",
    "published": "2021-09-01T21:00:13+00:00",
    "modified": "2025-10-13T19:16:01+00:00",
    "topic": "White paper",
    "summary": "Can we find members who would benefit from intervention before their projected cost flags them? HCRM's Chronic Impact Score does.",
    "source": "pdf",
    "pdf": "/wp-content/uploads/2025/09/B-ChronicImpactScoreWhitePaper-Extended.pdf",
    "pdfLabel": "Chronic Impact Score white paper",
    "body": [
      {
        "kind": "p",
        "text": "How do you identify members at risk for future health problems? Some use projected cost in the next year or the risk categories to identify members needing intervention. The question here is: can we identify members who would benefit from intervention before their projected costs identify them as at risk? HCRM provides each member with a Chronic Impact Score to identify those members."
      },
      {
        "kind": "h2",
        "text": "What is the Chronic Impact Score?"
      },
      {
        "kind": "p",
        "text": "How do you identify members at risk for future health problems? Some HCRM clients use the HRM metric “Movers Risk” which identifies members whose cost prediction is $10K greater than their prior year’s cost. Others use the “Risk Category” metric which identifies members at risk based on their cost projections: top 5% are Catastrophic, next 10% are High, then Medium, Low and the bottom 50% are classified as Well. The question here is: can we identify members who would benefit from intervention before their projected costs identify them as at risk?"
      },
      {
        "kind": "p",
        "text": "Consider this member: In June 2020 we see a 53-year-old woman who had diabetes with neurological complication, hypertension and hyperlipidemia. She showed noncompliance in several guideline measures for diabetes and hyperlipidemia. She was also depressed and overdue for a pneumonia vaccine, pap test, mammogram and colonoscopy.{^1} During the following year she had a fall that sent her to the ER which was attributed to a mild stroke, and over the year gained an additional diagnosis of asthma. She remains noncompliant with most of the guideline measures from the first year. In June 2020, her prior year charges were $650 and she was predicted to spend $4700 in the next year. One year later she had spent $6000 and was projected to spend $6400 over the next year. These charges are not enough to place her as a “Mover” in either June report; both times she places in the Medium Risk Category. Both times her Chronic Impact Score is a very high 99 out of 100."
      },
      {
        "kind": "p",
        "text": "The Chronic Impact Score (CIS) is designed to identify those individuals whose combination of gaps in care and depression mean they might benefit from intervention. Most members in the population have a CIS of 0. Members with a noncompliant guideline condition will have a CIS ranging from the low 80s to 100. In the June 2021 report nearly 13K members had a CIS of 95 or greater but fewer than 800 of them would have met the Mover’s Risk definition, and only 1600 would have been in the catastrophic or high risk categories. The CIS says we should take a look at these members. For the member described above, her charges and predictions have increased steadily in the months following the June 2020 report. Her Risk category as of July 2021, 13 months later, is now a High, her 12 month projected charges nearly doubled to $11K from the June to the July 2021 reports. At 99 the CIS would have triggered an alert when she first appeared in our records 14 months earlier."
      },
      {
        "kind": "p",
        "text": "As described above, we are seeing many members who have costs that may not trigger risk measures based on current or projected charges, but who have high levels of noncompliance to standards of care for chronic conditions. Their low charges may reflect a lack of attention to their health which will play out – if not in the next year, at some point in the future. The Chronic Impact Score, because it focuses on noncompliance to standards of care, is yet another tool in the HRM toolbox for population health professionals. Used along with other risk metrics and in conjunction with medical records and other information available through HRM, the CIS allows health professionals to better identify, reach and address the health and well-being of the population under their care."
      },
      {
        "kind": "h2",
        "text": "HRM clinical guidelines"
      },
      {
        "kind": "p",
        "text": "Below is a list of our current Guidelines with descriptions which may help in discerning what may cause a compliance or noncompliance. For more information on each guideline, including details regarding the qualifying population and the source of the guideline information, please go to the help section in the HRM application where you will find the data definitions for each guideline. Also check the HCRM Quarterly Measures Updates for up-to-date changes in these measures."
      },
      {
        "kind": "guidelines"
      },
      {
        "kind": "notes",
        "items": [
          "Guidelines not compliant for Diabetes: Eye exam, HbA1c Testing, Annual lipid profile LDL-C screening; for Hyperlipidemia: Annual assessment of lipid-lowering medications; for Preventative Care: Breast cancer screening; Colon cancer screening; Pneumococcal vaccine; Cervical cancer screening. See following table for more details."
        ]
      },
      {
        "kind": "contact",
        "name": "Kelsey Simmons",
        "email": "ksimmons@hcrm.net",
        "phone": "(574) 377-4283"
      }
    ]
  },
  {
    "slug": "hcrm-platform-to-include-covid-19-reporting",
    "title": "HCRM Platform to Include COVID-19 Reporting",
    "published": "2020-02-21T21:11:39+00:00",
    "modified": "2025-10-13T19:55:49+00:00",
    "topic": "Announcement",
    "summary": "A new report in Health Risk Monitor identifies plan members at significant risk from COVID-19, with more COVID-19 reporting on the way.",
    "source": "pdf",
    "pdf": "/wp-content/uploads/2025/09/C-HCRM-Announcement-COVID-19.pdf",
    "pdfLabel": "COVID-19 reporting announcement",
    "body": [
      {
        "kind": "p",
        "text": "Health Cost & Risk Management LLC. (HCRM) continues to follow the global crisis of COVID-19 and are continually looking to provide our clients with the most actionable data to manage the cost and risk of health plans."
      },
      {
        "kind": "p",
        "text": "The HCRM team created a report available in the platform, Health Risk Monitor (HRM), to identify plan members who are at significant risk of contracting the virus and having the most adverse effects. HCRM also provides our clients with the average cost that a COVID-19 patient may incur if they are considered high risk having a primary condition such as Diabetes, heart or lung disease. We were able to use the HCRM’s national data to provide such an average allowed amount (total paid to the provider)."
      },
      {
        "kind": "p",
        "text": "It is clear to the industry, that reporting on healthcare spend for COVID-19 will be a primary concern in the months to come. The COVID-19 diagnosis and CPT codes will start coming in this month and as a result the HCRM team will be working on the following projects:"
      },
      {
        "kind": "ul",
        "items": [
          "Compliance measures for people diagnosed with the virus - April",
          "Diagnosis and CPT codes in the HCRM system to use in isolating the members with COVID-19 - April",
          "Reports specifically showing COVID-19 spend and risk - May",
          "Incorporate the COVID-19 data into the Predictive Modeling to provide cost and risk at the member level – depends on the data"
        ]
      },
      {
        "kind": "p",
        "text": "It will be a minimum of six months before there is enough data to make predictions of member level incidence and cost of contracting COVID-19. HCRM will monitor the quantity of data over the next months and will update our model when the relationships are statistically significant."
      },
      {
        "kind": "p",
        "text": "Health Risk Monitor will have the capability to isolate the Diagnosis and CPT codes for COVID-19 and our team is working towards providing our clients with the most actionable reports to show trends and forecasting cost and risk as soon as possible."
      }
    ]
  },
  {
    "slug": "impact-of-predictive-analytics",
    "title": "Impact of Predictive Analytics",
    "published": "2019-08-01T21:23:25+00:00",
    "modified": "2025-10-13T20:09:51+00:00",
    "topic": "Product",
    "summary": "The Playground in Health Risk Monitor produces outcome reports for cost containment efforts.",
    "source": "pdf",
    "pdf": "/wp-content/uploads/2025/10/HCRM-Impact-of-Predictive-Analytics-2019-08-01.pdf",
    "pdfLabel": "Impact of Predictive Analytics white paper",
    "body": [
      {
        "kind": "h2",
        "text": "The Playground Provides Outcome Reports for Cost Containment Efforts"
      },
      {
        "kind": "p",
        "text": "Predictive Modeling plays a key role in controlling medical cost and improving outcomes for health plan members. This capability allows clinical users to quickly and accurately identify and stratify members based on future costs and clinical risks to improve health and, therefore, reduce health plan costs."
      },
      {
        "kind": "p",
        "text": "Health Risk Monitor, HCRM’s application, identifies members that are considered \"MOVERS\" - those members that are forecasted to increase significantly in cost and clinical risk. This can identify saving opportunities because, if those members are managed, then potential catastrophic claims may be reduced or not occur at all. Those members can be identified in the Stratification Report along with the cost saving opportunity as well."
      },
      {
        "kind": "p",
        "text": "Another potential cost saving opportunity is working with the catastrophic population. As most know, there is 5% of the population driving most of the spend in the health plan. Health Risk Monitor identifies those future catastrophic members so that our clients can be sure they are being managed before claims are incurred."
      },
      {
        "kind": "p",
        "text": "The new trend reporting enhancement can provide outcomes of any cost containment effort, including focus on catastrophic members. The following analysis from one of our clients shows how the tool can be used to demonstrate outcomes."
      },
      {
        "kind": "p",
        "text": "The report below compares an employer group to the national and regional benchmark."
      },
      {
        "kind": "p",
        "text": "In this report there is a significant cost reduction in the employer group over a two year span. The cost per member going from $825 to $450 over 2 years and this was accomplished by working with the catastrophic population."
      },
      {
        "kind": "p",
        "text": "The graph below shows the catastrophic population in the same employer group (5% of the population) and how the catastrophic member’s trend compared to the employer group baseline over 2 years. The catastrophic members went from $6,000 per member per month to just under $4,000. This can explain why the employer group dropped significantly in cost, by working with the catastrophic population or the top 5% driving most of the spend."
      },
      {
        "kind": "figure",
        "title": "Cost per member: employer group vs. benchmarks, and the catastrophic 5%",
        "text": "Two trend charts in the original PDF: the employer group against national and regional benchmarks, then the catastrophic members against the employer group baseline over the same two years (the employer group line is the same in both, on a different scale)."
      },
      {
        "kind": "p",
        "text": "HCRM has created another enhancement that works in concert with the Playground called Care Management Admin, it is in the final testing phase. This feature will allow our clients to show trends for any of their care management programs in the Playground to demonstrate outcomes."
      },
      {
        "kind": "contact",
        "name": "Kelsey Simmons",
        "email": "ksimmons@hcrm.net",
        "phone": "(574) 377-4283"
      }
    ]
  },
  {
    "slug": "announcing-hcrms-soc-2-certification",
    "title": "Announcing HCRM’s SOC 2 Certification",
    "published": "2018-12-21T21:23:56+00:00",
    "modified": "2025-10-13T20:19:00+00:00",
    "topic": "Security",
    "summary": "SOC 2 certification reinforces HCRM's commitment to the security, availability and privacy of Health Risk Monitor.",
    "source": "pdf",
    "pdf": "/wp-content/uploads/2025/09/E-SOC2CertificationAnnouncement.pdf",
    "pdfLabel": "SOC 2 certification announcement",
    "body": [
      {
        "kind": "p",
        "text": "December 21, 2018 - Health Cost & Risk Management LLC (HCRM) today announced that it has recently completed its Service Organization Control (SOC) 2 certification. SOC is an internationally recognized auditing standard developed by the American Institute of Certified Public Accountants (AICPA). HCRM is committed to delivering the highest level of data security for partners, customers, and participants. To that end we have been pursuing the highest standards of industry-recognized accreditation so that our customers have trust in our policies and procedures."
      },
      {
        "kind": "p",
        "text": "Completion of the SOC 2 Type II examination indicates that HCRM processes, procedures and controls have been formally evaluated and tested by an independent accounting and auditing firm. The examination focuses on HCRM’s controls related to the Security, Availability, Processing Integrity, Confidentiality, and Privacy. HCRM met or exceeded the industry-leading standard in all five Trust Services Principles outlined below:"
      },
      {
        "kind": "ul",
        "items": [
          "Security: the system is protected against unauthorized access, both physical and logical",
          "Availability: the system is available for operation and use as committed or agreed to",
          "Processing Integrity: system processing is complete, accurate, timely, and authorized",
          "Confidentiality: information designated as confidential is protected as committed or agreed",
          "Privacy: personal information is collected, used, retained, disclosed, and destroyed in conformity with the commitments in the entity’s privacy notice and with the criteria set forth in Generally Accepted Privacy Principles (GAPP)"
        ]
      },
      {
        "kind": "p",
        "text": "A SOC 2 examination is performed in accordance with the Statement on Standards for Attestation Engagements No. 18 (AT-C section 205, Examination Engagements). SOC 2 is designated as an acceptable method for a user entity’s management to obtain assurance about service organization internal controls without conducting additional assessments."
      },
      {
        "kind": "p",
        "text": "A SOC 2 examination is widely recognized, because it represents that a service organization has been through an evaluation of their control activities as they relate to the applicable Trust Services Principles and Criteria. A Type II report not only includes the service organization's system description, but also includes detailed testing of the design and operating effectiveness of the service organization's controls."
      },
      {
        "kind": "p",
        "text": "“Obtaining the SOC 2 Type II certification reinforces Health Cost & Risk Management’s on-going commitment to the security, availability and privacy of the Health Risk Monitor platform,” says Bill Bramble, Founder and President of HCRM. “Our customers can feel confident that we are making every effort to attain and maintain the highest level of security and compliance.”"
      }
    ]
  },
  {
    "slug": "hrm-continues-to-lead-the-industry-in-clinical-predictive-modeling-accuracy",
    "title": "HRM Continues to Lead the Industry in Clinical Predictive Modeling Accuracy",
    "published": "2018-06-29T21:29:25+00:00",
    "modified": "2025-10-13T20:20:16+00:00",
    "topic": "Research",
    "summary": "Compared against the Society of Actuaries' 2016 study of claims-based risk tools, HRM leads in clinical predictive accuracy.",
    "source": "pdf",
    "pdf": "/wp-content/uploads/2025/09/F-2018-HRMSOA2016Comparison20180131.pdf",
    "pdfLabel": "HRM vs. SOA 2016 study comparison",
    "body": [
      {
        "kind": "p",
        "text": "Executive Summary: A comparison of Health Risk Monitor to a 2016 study by the Society of Actuaries that compared claims-based tools for health risk assessment shows that HRM continues to lead the industry in clinical predictive modeling."
      },
      {
        "kind": "h2",
        "text": "HCRM Model Improvements Increase Predictive Accuracy"
      },
      {
        "kind": "p",
        "text": "Health Cost & Risk Management provides clinical predictive modeling using the Health Risk Monitor model. In January 2018, HCRM implemented changes to the HRM model to increase predictive accuracy. Two years of data (8/30/2015-8/30/2017) were used for this process with the first year data used to predict and compare second year actual costs. Revised regression formulas and increased caps on pharmacy and total charge predictions resulted in an increase in accuracy of 11% for total charges and 31% for pharmacy charges."
      },
      {
        "kind": "h2",
        "text": "Accuracy Scoring for Predictive Models"
      },
      {
        "kind": "p",
        "text": "Two key measures of model accuracy are the coefficient of multiple determination, R², and the predictive ratio. R² describes the amount of variation in the observed second year costs that were explained by the prediction model. R² varies from 0%-100%, that is, from explaining none of the variation in costs to explaining all of the variation in costs for individuals in the population. The predictive ratio, the ratio of the predicted cost of a group over its actual cost, looks at how well the model predicts group costs. The closer that ratio is to 100%, the better the prediction of group costs. Values higher than 100% mean that the prediction is higher than the actual cost; lower means that it underestimates the actual cost. The increases in accuracy reported above are for R². Predictive ratio for the new model for the entire HCRM population is 99.7%."
      },
      {
        "kind": "h2",
        "text": "How does the HRM model compare to other claims-based tools for health risk assessment?"
      },
      {
        "kind": "p",
        "text": "In 2007, the Society of Actuaries (SOA) conducted a study to compare claims-based tools for health risk assessment.{^1} They found that the MEDai® model produced the highest R² among all models included in the study. An update of this study in 2016{^2} did not include the MEDai® model as the corporate parent company was not asked to participate due to the expense associated with SOA licensing the underlying Oracle database needed to run the prediction system. Health Cost & Risk Management acquired the license for the software, renamed Health Risk Monitor (HRM), in 2017."
      },
      {
        "kind": "p",
        "text": "HCRM compared the HRM model to those evaluated in the 2016 SOA study. To do this, we reran the HRM model using the SOA selection criteria of including only individuals with 12 months data in year 1 and of censoring allowed costs at $250,000 per individual.{^3}"
      },
      {
        "kind": "p",
        "text": "The 2016 SOA study evaluated 10 vendors and 23 prospective models.{^4} Models used 1) diagnoses only, 2) pharmacy only or 3) both diagnoses and pharmacy data. Values of R² obtained from these 23 models ranged from 11.9% to 27.7%. The models that performed the best used data from diagnoses and pharmacy and also included prior year costs, like the HCRM model. Only four of the 23 models examined were in this category. Their R² values along with that obtained from the HRM model using the SOA data selection criteria are shown below."
      },
      {
        "kind": "table",
        "caption": "Diagnosis and pharmacy prior cost models",
        "head": [
          "Model",
          "R²"
        ],
        "rows": [
          [
            "Health Risk Monitor (HRM)",
            "30.8%"
          ],
          [
            "Verisk Health DxCG Intelligence, v4.3.1",
            "27.7%"
          ],
          [
            "Milliman Advanced Risk Adjusters (MARA), v3.65{^5}",
            "26.9%"
          ],
          [
            "John Hopkins ACG System, v11.0.1",
            "23.7%"
          ],
          [
            "SCIO Health Analytics Prospective Cost of Care Model",
            "22.4%"
          ]
        ]
      },
      {
        "kind": "h2",
        "text": "How well does the HRM model predict group costs compared to other claims-based tools for health risk assessment?"
      },
      {
        "kind": "p",
        "text": "Predictive ratio describes how well the model predicts group costs. Groups evaluated for predictive ratio in the SOA study included heart disease, mental illness, diabetes, asthma and arthritis, all medical conditions with high associated costs. In their study, the “diagnoses and pharmacy” models using prior cost again provided the highest accuracy with predictive ratio values ranging from 59.1% to 90.2% for these conditions. For these same conditions, the HRM model produced predictive ratio values ranging from 96.1% to 100.1%. The large difference in values is at least partly explained by the way individuals are identified with these conditions. Unlike the HRM model in which individuals with these conditions are identified in the first year of data, the SOA models identified the condition in year 2, the prediction year. This will result in an underestimate of costs (a lower predictive ratio) if there are individuals identified with the disease in year 2 who do not show evidence of the condition in year 1. Thus their elevated costs would not be captured in the prediction model."
      },
      {
        "kind": "p",
        "text": "To make a more direct comparison of the HRM model to the SOA study results, we went back to our model and recalculated predictive ratios for individuals identified with the disease in the second year. These results, as well as HRM model results for individuals identified in the first year, are shown below. It is important to note that identifying individuals in their first year, as done in the HRM model, best predicts future costs for these individuals although it may miss elevated costs for those individuals identified only in their second year. Despite this, the HRM model best predicts group costs even for those individuals identified only in their second year."
      },
      {
        "kind": "figure",
        "title": "Predictive ratio values for claims-based prospective models",
        "text": "A chart in the original PDF compares predictive ratios for heart disease, mental illness, diabetes, asthma and arthritis across three series: the HRM model identifying the condition in the first year, the HRM model identifying it in the second year as the SOA study did, and the models in the SOA study (see the table above)."
      },
      {
        "kind": "h2",
        "text": "Health Risk Monitor Continues to Lead the Predictive Modeling Industry in Accuracy"
      },
      {
        "kind": "p",
        "text": "The HRM system continues to lead the predictive modeling industry by providing the most accurate forecasts at the member and group level. The modeling capability, coupled with a new, graphically-driven user interface, provides customers with the ability to:"
      },
      {
        "kind": "ul",
        "items": [
          "Understand the clinical cost drivers for health plans and its individual members;",
          "Identify and stratify populations for appropriate intervention;",
          "Track outcomes for multiple cohorts and the population as a whole."
        ]
      },
      {
        "kind": "notes",
        "items": [
          "Winkelman R, Mehmud S (2007) A comparative analysis of claims-based tools for health risk assessment. Society of Actuaries. https://www.soa.org/resources/research-reports/2007/hlth-risk-assement/",
          "Hileman G, Steele S (2016) Accuracy of Claims-Based Risk Scoring Models. Society of Actuaries. https://www.soa.org/research-reports/2016/2016-accuracy-claims-based-risk-scoring-models/",
          "Censoring limits the influence of extreme outliers; for both the SOA study population and ours, only 0.1% of the population exceeds this cost.",
          "Prospective models use information from one year to predict medical expenses for the next year, in contrast to concurrent models that use information from one year to explain medical expenditures in that same year.",
          "The MARA model that used diagnoses and pharmacy data but not prior year costs resulted in an R² of 27.7."
        ]
      }
    ]
  }
];

/**
 * The posts on the site: what's published in the CMS, plus any built-in post the CMS doesn't have, so a post from
 * hcrm.net can never lose its address (the Studio doesn't let editors delete those either). Newest first.
 */
const cmsPosts = (cms?.posts ?? []) as Article[];
export const articles: Article[] = cms
  ? [...cmsPosts, ...builtInArticles.filter((b) => !cmsPosts.some((p) => p.slug === b.slug))].sort((a, b) => b.published.localeCompare(a.published))
  : builtInArticles;

export const articleBySlug = (slug: string) => articles.find((a) => a.slug === slug)!;

/** Approximate reading time, in minutes. */
export const readingMinutes = (a: Article) => {
  const words = JSON.stringify(a.body).split(/\s+/).length + (a.body.some((b) => b.kind === "guidelines") ? 3200 : 0);
  return Math.max(1, Math.round(words / 230));
};

/** "August 29, 2024", on HCRM's local (Chicago) calendar. Accepts a full ISO time or a YYYY-MM-DD date. */
export const formatDate = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "America/Chicago",
  });
