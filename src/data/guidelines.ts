// The clinical guidelines HRM measures each member against, from the Chronic Impact Score white paper
// (hcrm.net/wp-content/uploads/2025/09/B-ChronicImpactScoreWhitePaper-Extended.pdf). Verbatim, with typo fixes.
export type Guideline = { name: string; rationale: string };
export type GuidelineGroup = { title: string; rows: Guideline[] };

import { cms } from "./cms";

export const builtInGuidelineGroups: GuidelineGroup[] = [
  {
    "title": "Asthma",
    "rows": [
      {
        "name": "Medication continuance post asthma diagnosis",
        "rationale": "Members who have a primary diagnosis of asthma and were prescribed asthma medications in the prior year and continued the appropriate medication regimen in the current year"
      },
      {
        "name": "Exacerbation prevention",
        "rationale": "There is strong evidence that short acting beta-agonists (SABA) only treatment, although providing short-term relief of asthma symptoms, does not protect patients from severe exacerbations, and that regular or frequent use of SABAs increases the risk of exacerbations."
      },
      {
        "name": "Inhaler Overprescribed",
        "rationale": "Dispensing of > 3 short acting beta agonist (SABA) inhaler canisters per year (average 1.5 puffs/day) is associated with an increased risk of emergency department visit or hospitalization independent of severity and dispensing > 12 canisters per year increases the risk of death."
      }
    ]
  },
  {
    "title": "COPD",
    "rows": [
      {
        "name": "Inhaled Bronchodilator Therapy",
        "rationale": "Patients aged 18 years and older with a diagnosis of COPD with symptoms and were prescribed appropriate medications (long or short acting bronchodilators, corticosteroids, xanthine’s, etc.)"
      },
      {
        "name": "COPD exacerbation avoidance",
        "rationale": "For patients who have been diagnosed with chronic obstructive pulmonary disease with (acute) exacerbation, the American Thoracic Society strongly recommends a LABA(Long Acting Beta Antagonist) with a LAMA (Long Acting Muscarinic Antagonist) combination therapy over LABA or LAMA monotherapy"
      },
      {
        "name": "Spirometry testing",
        "rationale": "New diagnosis or newly active chronic obstructive pulmonary disease (COPD) should receive appropriate spirometry testing to confirm the diagnosis"
      }
    ]
  },
  {
    "title": "CVA – Cardiovascular accident",
    "rows": [
      {
        "name": "Anticoagulation for stroke prevention with atrial fibrillation",
        "rationale": "Atrial fibrillation remains a common and high-risk condition for second ischemic stroke. Anticoagulation is usually recommended if the patient has no contraindications"
      },
      {
        "name": "Anticoagulant therapy for atrial fibrillation or atrial flutter at discharge",
        "rationale": "In patients with nonvalvular AF and stroke or TIA, oral anticoagulation (e.g., apixaban, dabigatran, edoxaban, rivaroxaban, or warfarin) is recommended to reduce the risk of recurrent stroke"
      },
      {
        "name": "Antithrombotic therapy at discharge",
        "rationale": "In patients with carotid artery stenosis and a TIA or stroke, intensive medical therapy, with antiplatelet therapy, lipid-lowering therapy, and treatment of hypertension, is recommended to reduce stroke risk"
      },
      {
        "name": "Antithrombotic therapy",
        "rationale": "For patients with non-cardioembolic ischemic stroke or TIA, aspirin 50 to 325 mg daily, clopidogrel 75 mg, or the combination of aspirin 25 mg and extended-release dipyridamole 200 mg twice daily is indicated for secondary prevention of ischemic stroke"
      },
      {
        "name": "LDL-C screening performed",
        "rationale": "In patients with a confirmed diagnosis of symptomatic ischemic cerebrovascular disease, blood tests, including fasting or non-fasting lipid profile is recommended to gain insight into risk factors for stroke and to inform therapeutic goals"
      },
      {
        "name": "Blood pressure management",
        "rationale": "In patients with hypertension who experience a stroke or TIA, treatment with a thiazide diuretic, angiotensin-converting enzyme inhibitor, or angiotensin II receptor blockers is useful for lowering BP and reducing recurrent stroke risk"
      },
      {
        "name": "INR Protime",
        "rationale": "Among patients treated with warfarin, the international normalized ratio (INR) should be determined at least weekly during initiation of anticoagulant therapy and at least monthly when anticoagulation (INR in range) is stable"
      },
      {
        "name": "LDL-C < 100 mg/dL",
        "rationale": "It is recommended patients with history of ischemic cerebrovascular disease reduce the risk of stroke and cardiovascular events by maintaining LDL-C levels <=100 mg/dL."
      }
    ]
  },
  {
    "title": "Diabetes",
    "rows": [
      {
        "name": "Eye exam",
        "rationale": "Patients with diabetes (type 1 and type 2) who had retinal eye exam performed."
      },
      {
        "name": "HbA1c Testing",
        "rationale": "Members 18-75 years of age with diabetes (type 1 and type 2) who had Hemoglobin A1c (HbA1c) testing."
      },
      {
        "name": "Nephropathy attention",
        "rationale": "Members 18-75 years of age with diabetes (type 1 and type 2) who had medical attention for nephropathy."
      },
      {
        "name": "Neuropathy Screening",
        "rationale": "All patients should be assessed for distal symmetric polyneuropathy starting at diagnosis of type 2 diabetes and 5 years after the diagnosis of type 1 diabetes and at least annually thereafter"
      },
      {
        "name": "With nephropathy: ACE or ARB",
        "rationale": "A blocker of the renin-angiotensin system is recommended to be one part of a multiple drug combination approach to control hypertension in patients with nephropathy"
      },
      {
        "name": "LDL-C screening performed",
        "rationale": "In most adult patients with diabetes measure fasting lipid profile at least annually."
      },
      {
        "name": "Annual lipid profile",
        "rationale": "Adult patients with diabetes should have lipid profile at least annually"
      },
      {
        "name": "Blood pressure management",
        "rationale": "Hypertension is a common comorbidity of diabetes, affecting the majority of patients and is a major risk factor for both CVD and microvascular complications."
      },
      {
        "name": "Statin therapy",
        "rationale": "Statin therapy should be added regardless of baseline lipid levels for diabetic patients with overt CVD or with multiple CVD risk factors."
      },
      {
        "name": "LDL-C < 100 mg/dL",
        "rationale": "In most adult patients with diabetes measure fasting lipid profile at least annually. In adults with low-risk lipid values (LDL cholesterol < 100 mg/dl, HDL cholesterol > 50 mg/dl, and triglycerides < 150 mg/dl), lipid assessments may be repeated every 2 years. This measure focuses on the identification of patients with LDL-C <100."
      },
      {
        "name": "Triglycerides < 150 mg/dL",
        "rationale": "In individuals with diabetes, lower triglycerides to <150 mg/dL is desirable"
      },
      {
        "name": "HDL > 40mg/dL male or > 50mg/dL female",
        "rationale": "In individuals with diabetes, the desirable HDL cholesterol for males >40 mg/dl and >50mg/dL for females"
      },
      {
        "name": "HbA1c <= 9%",
        "rationale": "To identify non-compliant members with diabetes (type 1 or type 2) who had HbA1c >9.0% poor control in the measurement year"
      },
      {
        "name": "HbA1c < 8%",
        "rationale": "Members with diabetes (type 1 or type 2) who had HbA1c good control (< 8.0%)."
      }
    ]
  },
  {
    "title": "Heart failure",
    "rows": [
      {
        "name": "LVEF assessment for CHF patient",
        "rationale": "Patients with a diagnosis of heart failure have documentation within the last 12 months of an LVEF assessment."
      },
      {
        "name": "With LVSD: Beta-blocker therapy",
        "rationale": "Percentage of patients aged 18 years and older with a diagnosis of heart failure (HF) with a current or prior left ventricular ejection fraction (LVEF) < 40% who were prescribed beta-blocker therapy either within a 12-month period when seen in the outpatient setting OR at each hospital discharge"
      },
      {
        "name": "With LVSD: ACE/ARB/ARNI therapy",
        "rationale": "Patients with heart failure who also have LVEF <40% or moderately or severely depressed left ventricular systolic function who were prescribed ACE inhibitor, ARB or ARNI therapy"
      },
      {
        "name": "Diuretic plus ACE/ARB/ARNI",
        "rationale": "Individuals with heart failure who received either ACE/ARB/ARNI and a diuretic."
      },
      {
        "name": "Potassium and renal function testing",
        "rationale": "Careful monitoring of potassium, renal function, and diuretic dosing represents best practices at initiation and during follow-up thereafter to minimize risk of hyperkalemia and worsening renal function."
      },
      {
        "name": "Anticoagulant therapy for atrial fibrillation",
        "rationale": "Most patients with AF and HF can be expected to be candidates for systemic anticoagulation unless contraindicated"
      },
      {
        "name": "Readmission avoidance",
        "rationale": "Hospital Readmission Reduction Program is a Medicare value-based program that lowers payments to hospitals with excess readmissions. This measure reports members who were readmitted within 30 days of initial inpatient discharge with heart failure"
      }
    ]
  },
  {
    "title": "Hyperlipidemia",
    "rows": [
      {
        "name": "Annual assessment of lipid-lowering medications",
        "rationale": "Lipoprotein profiles should be assessed at least annually and preferably at each clinic visit to promote compliance"
      }
    ]
  },
  {
    "title": "Hypertension",
    "rows": [
      {
        "name": "Initial therapy: ACE/ARB, CCB or thiazide diuretic use",
        "rationale": "In the general population, initial antihypertensive treatment should include two or more of the recommended antihypertensive medications to achieve blood pressure goals."
      },
      {
        "name": "Initial therapy: ACE/ARB, CCB or thiazide diuretic use",
        "rationale": "Patients with hypertension and 2 or more risk factors who should receive two or more different antihypertensive drugs."
      }
    ]
  },
  {
    "title": "CAD – Coronary artery disease",
    "rows": [
      {
        "name": "ACE or ARB",
        "rationale": "Angiotensin-converting enzyme (ACE) inhibitors should be started and continued indefinitely in all patients with left ventricular ejection fraction (LVEF) less than 0.40 and in those with hypertension, diabetes mellitus, or stable chronic kidney disease. Angiotensin receptor blockers (ARB) are recommended in patients who are ACE inhibitor intolerant"
      },
      {
        "name": "Blood pressure management",
        "rationale": "Patients with CAD who also have hypertension diagnosis and received attention to blood pressure by at least two prescriptions for antihypertensive agent"
      },
      {
        "name": "LDL-C screening performed",
        "rationale": "Members with coronary artery disease are at risk for high total cholesterol and should have regular LDL screenings performed."
      },
      {
        "name": "Diabetes screening",
        "rationale": "More patients with established heart disease have abnormal than normal glucose tolerance, and screening for diabetes mellitus is warranted in patients with coronary artery disease or risk factors for cardiovascular disease"
      },
      {
        "name": "Beta blocker post MI",
        "rationale": "Beta-blocker therapy is recommended in patients with LVEF < 40% and/or heart failure stabilization, to reduce the risk of death, recurrent MI, and hospitalization for heart failure"
      },
      {
        "name": "MI medications",
        "rationale": "Guideline-recommended medication therapies reduce major adverse cardiovascular events in patients after myocardial infarction (MI) or those with coronary atherosclerotic disease. This measure identifies patients who have no prescription for ACE/ARB, BB or statin drugs prescribed."
      },
      {
        "name": "Statin medication",
        "rationale": "Most CHD patients will need LDL-lowering drug therapy. The first priority of drug therapy is to achieve the goal for LDL cholesterol. The usual drug will be a statin."
      },
      {
        "name": "LDL-C < 100 mg/dL",
        "rationale": "Lipid management assessment of a fasting or non-fasting lipid profile with a lab result of LDL-C < 100"
      },
      {
        "name": "Beta blocker persistence after heart attack",
        "rationale": "Members who were hospitalized and discharged alive with a diagnosis of acute myocardial infarction (AMI) and received persistent beta-blocker treatment for six months after discharge."
      },
      {
        "name": "Cardiac Rehab 1 Session/60 days",
        "rationale": "Participation in Cardiac Rehabilitation program significantly improves meaningful patient outcomes, including mortality, readmissions to acute care, functional capacity, psychosocial wellbeing, and health-related quality of life."
      },
      {
        "name": "Antiplatelet therapy",
        "rationale": "Dual-antiplatelet therapy significantly lowers the risk of thrombosis in patients with CAD"
      }
    ]
  },
  {
    "title": "HIV",
    "rows": [
      {
        "name": "Hepatitis C Screening",
        "rationale": "For at risk HCV-seronegative patients, HCV antibody testing is recommended annually or as indicated by risk exposure."
      },
      {
        "name": "Annual TB testing",
        "rationale": "Patients with HIV are at risk for contracting TB and should have annual TB testing"
      },
      {
        "name": "Viral load testing",
        "rationale": "Viral load is the most important indicator of initial and sustained response to antiretroviral therapy and should be measured in all patients with HIV at entry into care, at initiation of therapy, and on a regular basis thereafter."
      },
      {
        "name": "Monitoring of CD4 counts",
        "rationale": "In patients who remain untreated for whatever reason, CD4 counts should be monitored every 3 to 6 months to assess the urgency of antiretroviral initiation and the need for opportunistic infections prophylaxis."
      },
      {
        "name": "HIV screening",
        "rationale": "All women who are pregnant should be tested for HIV during the first trimester of pregnancy."
      }
    ]
  },
  {
    "title": "Osteoporosis",
    "rows": [
      {
        "name": "Osteoporosis management after fracture",
        "rationale": "Women 67 years of age and older who suffered a fracture and who had either a bone mineral density (BMD) test or prescription for a drug to treat or prevent osteoporosis in the six months after date of the fracture"
      },
      {
        "name": "Osteoporosis screening",
        "rationale": "Screening for osteoporosis for women aged 65 years and older."
      }
    ]
  },
  {
    "title": "Rheumatoid arthritis",
    "rows": [
      {
        "name": "DMARD Drug Therapy for Rheumatoid Arthritis",
        "rationale": "Patient’s age 18 years and older diagnosed with rheumatoid arthritis have had at least one ambulatory prescription dispensed for a disease modifying anti-rheumatic drug (DMARD)."
      },
      {
        "name": "Periodic measurement of ESR/CRP/Functional Status",
        "rationale": "Periodic measurements of the ESR or CRP level and functional status should be performed to assess disease progression."
      },
      {
        "name": "Eye exam with hydroxychloroquine use",
        "rationale": "Children and adults with rheumatoid arthritis receiving hydroxychloroquine especially those with chronic kidney disease may have visual changes or loss of vision while on hydroxychloroquine and should have a yearly eye exam."
      },
      {
        "name": "Periodic assessment of liver function",
        "rationale": "Periodic toxicity assessment of liver function for patients receiving biologic and non-biologic DMARDS is recommended."
      },
      {
        "name": "Periodic assessment of renal function",
        "rationale": "Periodic toxicity assessment of renal function (creatinine) for individuals receiving biologic and non-biologic DMARDS is recommended."
      },
      {
        "name": "Periodic assessment of CBC",
        "rationale": "Periodic assessment of CBC for individuals on sulfasalazine, methotrexate, leflunomide, azathioprine, d-penicillamine, gold (IM or oral), cyclosporine, staphylococcal protein A immunoadsorption"
      }
    ]
  },
  {
    "title": "Hepatitis C",
    "rows": [
      {
        "name": "HCV RNA prior to treatment",
        "rationale": "Quantitative HCV RNA testing is recommended prior to the initiation of antiviral therapy."
      },
      {
        "name": "HCV RNA post treatment",
        "rationale": "Quantitative serum HCV RNA performed within 24 weeks after conclusion of therapy"
      }
    ]
  },
  {
    "title": "Chronic renal failure",
    "rows": [
      {
        "name": "Assessment of anemia status",
        "rationale": "There is a high prevalence of anemia in patients with chronic kidney disease; therefore, hemoglobin concentration should be closely monitored. This measure evaluates minimal annual monitoring."
      }
    ]
  },
  {
    "title": "Multiple sclerosis",
    "rows": [
      {
        "name": "Appropriate drug therapy",
        "rationale": "Treatment of multiple sclerosis with either Betaseron, Avonex, Rebif, Copaxone, Tysabri, corticosteroids, Novantrone or Intravenous Immune Globulin (IVIG)."
      }
    ]
  },
  {
    "title": "Migraine headache",
    "rows": [
      {
        "name": "Emergency room avoidance",
        "rationale": "Patients with severe headache disorders or migraines, medication prescription therapy showed lower frequency of emergency department visits than those without antimigraine medication prescription therapy"
      },
      {
        "name": "Narcotic overuse avoidance",
        "rationale": "Identify individuals with minimized risk of narcotic or barbiturate misuse, as evidenced by less than 6 narcotic or barbiturate prescriptions annually"
      },
      {
        "name": "Appropriate use of triptans",
        "rationale": "According to the FDA, triptans are contraindicated in patients with a history of cardiovascular disease, including stroke, transient ischemic attacks, myocardial infarction, severe peripheral vascular disease, ischemic bowel disease, and coronary vasospasm"
      }
    ]
  },
  {
    "title": "Mental health",
    "rows": [
      {
        "name": "Effective continuation phase treatment depression",
        "rationale": "Treatment for a new episode of depression and remained on antidepressant drug therapy at least 180 days."
      },
      {
        "name": "Effective acute phase treatment depression",
        "rationale": "Treatment for a new episode of depression and remained on antidepressant drug therapy during the entire 84-day (12 week) acute treatment phase."
      },
      {
        "name": "Acute phase drug treatment schizophrenia",
        "rationale": "Members diagnosed with a new episode of schizophrenia, and remained on antipsychotic drugs for 12 weeks."
      },
      {
        "name": "Stabilization phase drug treatment schizophrenia",
        "rationale": "Members diagnosed with a new episode of schizophrenia, and remained on antipsychotic drugs for 6 months."
      },
      {
        "name": "Medication use in schizophrenia",
        "rationale": "Treatment with antipsychotic medication is indicated for nearly all episodes of acute psychosis in patients with schizophrenia."
      },
      {
        "name": "Post Mental illness IP admission 7 day follow-up",
        "rationale": "7 day follow up after hospitalization for treatment of selected mental illness with an outpatient visit, intensive outpatient encounter or partial hospitalization with a mental health practitioner"
      },
      {
        "name": "Post mental illness IP admission 30 day follow up",
        "rationale": "30 day follow up after hospitalization for treatment of selected mental illness with an outpatient visit, intensive outpatient encounter or partial hospitalization with a mental health practitioner"
      }
    ]
  },
  {
    "title": "Drug management",
    "rows": [
      {
        "name": "Monitoring adverse effects of statin therapy",
        "rationale": "In patients treated with statins, it is recommended to measure creatine kinase levels in individuals with severe statin-associated muscle symptoms, objective muscle weakness, and to measure liver transaminases (aspartate aminotransferase, alanine aminotransferase) as well as total bilirubin and alkaline phosphatase (hepatic panel) if there are symptoms suggesting hepatotoxicity."
      }
    ]
  },
  {
    "title": "Low back pain",
    "rows": [
      {
        "name": "Appropriate use of imaging studies",
        "rationale": "This measure assesses whether imaging studies are overused in evaluating patients with acute low back pain."
      },
      {
        "name": "Appropriate use of surgery",
        "rationale": "When non-surgical therapies fail to relieve chronic back pain after 6 to 12 weeks, surgery may be considered to relieve pain caused by worsening nerve damage, serious musculoskeletal injuries, or nerve compression."
      },
      {
        "name": "Minimized potential narcotic misuse",
        "rationale": "Identify patients with multiple narcotic prescriptions that could indicate the potential for narcotic misuse"
      }
    ]
  },
  {
    "title": "Hemophilia",
    "rows": [
      {
        "name": "Avoidance of drugs that affect platelet function",
        "rationale": "Drugs that affect platelet function, particularly acetylsalicylic acid (ASA) and non-steroidal anti-inflammatory drugs (NSAIDs) should be avoided."
      },
      {
        "name": "Psychosocial support received",
        "rationale": "As hemophilia can impact many aspects of daily living and family life, psychological and social support are important components of comprehensive care for hemophilia"
      },
      {
        "name": "Avoidance of COX-2 inhibitors",
        "rationale": "COX-2 inhibitors may be used for joint inflammation after an acute bleed and in chronic arthritis; otherwise avoided."
      },
      {
        "name": "Genetic counseling received",
        "rationale": "Genetic counselling is an essential but complex component of comprehensive care for individuals and families with a diagnosis of hemophilia and for those at risk."
      },
      {
        "name": "Hemophilia A treatment",
        "rationale": "Recombinant factor VIII products are the recommended treatment of choice for patients with hemophilia A."
      },
      {
        "name": "Hemophilia B treatment",
        "rationale": "The treatment of choice for hemophilia B is recombinant factor IX products."
      }
    ]
  },
  {
    "title": "Immunizations – children",
    "rows": [
      {
        "name": "Influenza immunization, Children",
        "rationale": "Influenza vaccination is the primary method for preventing influenza and its severe complications."
      },
      {
        "name": "Hepatitis B vaccinations",
        "rationale": "Three Hepatitis B vaccinations with different dates of service on or before the child’s second birthday or evidence of prior Hepatitis B disease or Hepatitis B virus carrier."
      },
      {
        "name": "DTaP Vaccinations",
        "rationale": "Four DTaP vaccinations on different dates of service in the period between 42 days after birth up to the second birthday"
      },
      {
        "name": "HiB Vaccinations",
        "rationale": "Three HiB vaccinations on different dates of service in the period between 42 days after birth up to the second birthday."
      },
      {
        "name": "Pneumococcal Vaccinations",
        "rationale": "Four pneumococcal conjugate vaccinations (PCV) with different dates of service in the period between 42 days after birth up to the second birthday."
      },
      {
        "name": "VZV Vaccination",
        "rationale": "At least one VZV vaccination or evidence of Varicella or Zoster disease on or before the child`s second birthday."
      },
      {
        "name": "Polio (IPV) Vaccinations",
        "rationale": "Three IPV vaccinations on different dates of service in the period between 42 days after birth up to the second birthday."
      },
      {
        "name": "MMR Vaccination",
        "rationale": "At least one MMR vaccination or evidence of Measles, Mumps or Rubella on or before the child’s second birthday."
      },
      {
        "name": "Hepatitis A Vaccinations",
        "rationale": "At least one Hepatitis A vaccination or evidence of disease on or before the child's second birthday."
      },
      {
        "name": "Rotavirus vaccinations",
        "rationale": "Two or three rotavirus vaccinations on different dates of service in the period between 42 days after birth up to the second birthday."
      }
    ]
  },
  {
    "title": "Pregnancy care",
    "rows": [
      {
        "name": "Hepatitis B screening",
        "rationale": "Hepatitis B screening during pregnancy"
      },
      {
        "name": "RH(D) blood typing and antibody testing",
        "rationale": "Rh (D) blood typing and antibody testing during pregnancy"
      },
      {
        "name": "Syphilis screening",
        "rationale": "Syphilis screening during pregnancy"
      },
      {
        "name": "Diabetes screening",
        "rationale": "Diabetes screening during pregnancy"
      },
      {
        "name": "Chlamydia screening, age < 25",
        "rationale": "Chlamydia screening for women age <25 who are pregnant"
      }
    ]
  },
  {
    "title": "Preventive care",
    "rows": [
      {
        "name": "Colon cancer screening",
        "rationale": "Adults 50-75 years of age who had appropriate screening for colorectal cancer."
      },
      {
        "name": "Annual Influenza Vaccination",
        "rationale": "Influenza vaccination is the primary method for preventing influenza and its severe complications. ACIP recommends annual influenza vaccination for everyone 6 months and older with any licensed, appropriate influenza vaccine (IIV, RIV4, or LAIV4) with no preference expressed for any one vaccine over another."
      },
      {
        "name": "Tobacco cessation intervention",
        "rationale": "Counseling and interventions were provided to prevent tobacco and/or nicotine caused disease in adults and pregnant women."
      },
      {
        "name": "Pneumococcal vaccine",
        "rationale": "ACIP recommends pneumococcal vaccines for children, adults with risk factors and the elderly."
      },
      {
        "name": "Lead screening",
        "rationale": "Children who had one or more capillary or venous lead blood tests for lead poisoning by the second birthday."
      },
      {
        "name": "BMI percentile for children",
        "rationale": "Children 3-17 years of age who had BMI percentile documentation during the measurement year."
      },
      {
        "name": "Nutrition counseling",
        "rationale": "Children 3-17 years of age who had nutrition counseling during the measurement year."
      },
      {
        "name": "Physical activity counseling",
        "rationale": "Children 3-17 years of age who had physical activity counseling during the measurement year."
      },
      {
        "name": "PSA testing avoidance",
        "rationale": "Men age >=70 who were screened unnecessarily for prostate cancer."
      }
    ]
  },
  {
    "title": "Preventive care – women",
    "rows": [
      {
        "name": "Breast cancer screening",
        "rationale": "Women 50-74 years of age who had a mammogram to screen for breast cancer"
      },
      {
        "name": "Cervical cancer screening",
        "rationale": "Women 21-64 years of age who were screened for cervical cancer."
      },
      {
        "name": "Unnecessary cervical cancer screening",
        "rationale": "Adolescent females 16-20 screened unnecessarily for cervical cancer."
      },
      {
        "name": "Chlamydia screening",
        "rationale": "Women identified as sexually active and who had at least one test for chlamydia during the measurement year."
      }
    ]
  },
  {
    "title": "Routine assessment",
    "rows": [
      {
        "name": "Annual Wellness Visits",
        "rationale": "Annual physicals allow your physician to review any changes that have occurred over the last year and encourage healthy choices and lifestyle."
      },
      {
        "name": "Biennial PSA Screening",
        "rationale": "The Task Force recommends men ages 50 to 69 make an individual decision about prostate cancer screening with their clinician, however, this measure will determine the compliance of those members who have had PSA screening within the last 24 months."
      },
      {
        "name": "COVID-19 Results",
        "rationale": "COVID19 Results for members who have a COVID19 test completed."
      }
    ]
  },
  {
    "title": "Well child",
    "rows": [
      {
        "name": "Physical exam: 5 by 12 months",
        "rationale": "Recommendations for preventive pediatric health care 6-12 months"
      },
      {
        "name": "Physical exam: 3 by 6 months",
        "rationale": "Recommendations for preventive pediatric health care 0-6 months"
      },
      {
        "name": "Physical exam: Age 1-3, 2 per year",
        "rationale": "Recommendations for preventive pediatric health care 1-3 years"
      },
      {
        "name": "Physical exam: Age 3-7, 1 per year",
        "rationale": "Recommendations for preventive pediatric health care 3-7 years"
      },
      {
        "name": "Physical exam: Age 7-12, 1 per year",
        "rationale": "Recommendations for preventive pediatric health care 7-12 years"
      },
      {
        "name": "Physical exam: Age 12-21, 1 per year",
        "rationale": "Recommendations for preventive pediatric health care 12-21 years"
      }
    ]
  }
];

/** The groups the site shows: the CMS's once it has some (Content → Clinical Guidelines), the built-in ones otherwise. */
export const guidelineGroups: GuidelineGroup[] = cms?.guidelineGroups.length ? cms.guidelineGroups : builtInGuidelineGroups;
