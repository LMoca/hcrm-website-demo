// Demo photography from Unsplash (free to use under the Unsplash License, no attribution required).
// TODO [client]: replace with HCRM's own photography, or self-host licensed images before launch.

export type Photo = { id: string; alt: string; pos?: string };

const p = (id: string, alt: string, pos?: string): Photo => ({ id, alt, pos });

export const photos = {
  worker: p("1787672357797-f5fa35bb0d18", "A plan member in a work uniform, arms crossed, standing outside his workplace", "50% 30%"),
  bloodPressure: p("1631815590058-860e4f83c1e8", "A clinician checks a patient's blood pressure during a clinic visit", "40% 40%"),
  clinicVisit: p("1631217868264-e5b90bb7e133", "A physician talks with a patient in an exam room"),
  careTeam: p("1666886573440-16ac24f89e31", "Two clinicians review a patient list on a tablet", "50% 30%"),
  consult: p("1758691462858-f1286e5daf40", "A physician consults with an older patient across a desk"),
  nurse: p("1765896387387-0538bc9f997e", "A care manager smiles with an older member during a visit", "40% 40%"),
  brokers: p("1758518731706-be5d5230e5a5", "Benefits advisors meet with an employer client around a table"),
  review: p("1630487656049-6db93a53a7e9", "An administration team reviews plan documents together"),
  boardroom: p("1758518729685-f88df7890776", "Underwriting and finance professionals in a meeting"),
  skyline: p("1493134799591-2c9eed26201a", "The Chicago skyline across Lake Michigan, home of HCRM", "50% 60%"),
  pharmacist: p("1580281657527-47f249e8f4df", "A pharmacist reaches for a medication on a pharmacy shelf", "40% 30%"),
  factory: p("1589793463357-5fb813435467", "Employees at work on a manufacturing floor"),
  couple: p("1625690987114-86f5af994b49", "An older couple walks arm in arm down a country road", "50% 40%"),
  dashboard: p("1551288049-bebda4e38f71", "Analytics charts on a laptop screen"),
  laptop: p("1542744173-05336fcc7ad4", "An analyst working through data on a laptop"),
  city: p("1477959858617-67f85cf4f1df", "Aerial view of a dense city of buildings, like a portfolio of employer groups"),
  smile: p("1679679811837-c28b2586f533", "A tradesman in a hard hat smiling", "50% 35%"),

  // People: moments of care and everyday life.
  careVisit: p("1576765608535-5f04d1e3f289", "A nurse gives an older woman a vaccination during a visit", "45% 40%"),
  bedside: p("1581056771107-24ca5f033842", "A physician checks in with an older patient at her bedside", "50% 35%"),
  holdingHands: p("1584515933487-779824d29309", "A caregiver holds an older person's hand"),
  family: p("1609220136736-443140cffec6", "A father carries his two young children outside their home", "50% 30%"),
  population: p("1511895426328-dc8714191300", "A large group of people stand together on a beach at sunset", "50% 70%"),
  friends: p("1529156069898-49953e39b3ac", "Friends sit arm in arm looking out over a city", "50% 40%"),
  workforce: p("1541888946425-d81bb19240f5", "A crew of construction workers on a job site seen from above", "50% 70%"),
  atHome: p("1581579438747-1dc8d17bbce4", "An older woman prepares dinner in her kitchen", "40% 40%"),
  outdoors: p("1558898479-33c0057a5d12", "A young woman relaxes on the grass in a park", "50% 45%"),
  handshake: p("1521791136064-7986c2920216", "Two business partners shake hands across a table"),
  handsIn: p("1600880292089-90a7e086ee0c", "Colleagues join hands in the middle of a table"),
  analysts: p("1531545514256-b1400bc00f31", "An analytics team gathers around a laptop to review results", "50% 40%"),
  workshop: p("1552664730-d307ca884978", "A team plans together at a whiteboard of sticky notes", "50% 40%"),
  conversation: p("1543269865-cbf427effbad", "Colleagues talk through a project at a table", "50% 40%"),
  deskWork: p("1551836022-d5d88e9218df", "A client services specialist works at her laptop", "45% 40%"),

  // Portraits: illustrative plan members and the people who serve them.
  member0417: p("1472099645785-5658abf4ff4e", "A man in his late fifties with glasses, an illustrative plan member", "50% 30%"),
  memberGrey: p("1614289371518-722f2615943d", "A grey-bearded man, an illustrative plan member", "50% 30%"),
  memberBeard: p("1552058544-f2b08422138a", "A smiling bearded man, an illustrative plan member", "50% 30%"),
  memberRose: p("1508214751196-bcfd4ca60f91", "A smiling woman outdoors, an illustrative plan member", "50% 30%"),
  memberAmara: p("1531123897727-8f129e1688ce", "A young woman in a white collar, an illustrative plan member", "50% 30%"),
  memberSam: p("1507003211169-0a1dd7228f2d", "A smiling man in a white T-shirt, an illustrative plan member", "50% 25%"),
  memberJo: p("1546961329-78bef0414d7c", "A smiling woman in a denim jacket, an illustrative plan member", "50% 30%"),
  memberLee: p("1607990281513-2c110a25bd8c", "A smiling man in a hoodie, an illustrative plan member", "50% 30%"),
  memberAna: p("1567532939604-b6b5b0db2604", "A smiling woman in a black top, an illustrative plan member", "50% 30%"),
  memberRaj: p("1547425260-76bcadfb4f2c", "A man with glasses and a beard, an illustrative plan member", "50% 30%"),
  memberMia: p("1520813792240-56fc4a3765a7", "A smiling woman with bangs, an illustrative plan member", "50% 30%"),
  memberTom: p("1531427186611-ecfd6d936c79", "A smiling man in a blue shirt, an illustrative plan member", "50% 25%"),
  careManager: p("1594824476967-48c8b964273f", "A nurse care manager in teal scrubs", "50% 25%"),
  nurseBlue: p("1622253692010-333f2da6031d", "A nurse in blue scrubs with a stethoscope", "50% 25%"),
  physician: p("1612349317150-e413f6a5b16d", "A physician in a white coat with arms crossed", "50% 25%"),
  doctorPark: p("1559839734-2b71ea197ec2", "A physician in a white coat outdoors", "50% 25%"),
  hrLead: p("1573497019940-1c28c88b4f3e", "A smiling benefits manager in an office", "50% 25%"),
  broker: p("1573496359142-b8d87734a5a2", "A benefits consultant in a grey blazer", "50% 20%"),
  underwriter: p("1560250097-0b93528c311a", "An underwriter in a dark suit and glasses", "50% 20%"),
  analyst: p("1568602471122-7832951cc4c5", "A data analyst with glasses and curly hair", "50% 25%"),
  coach: p("1580489944761-15a19d654956", "A smiling wellness coach", "50% 25%"),
  admin: p("1557862921-37829c790f19", "A plan administrator with arms crossed", "50% 25%"),
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

export const photoSrc = (ph: Photo, w: number, h?: number) =>
  `https://images.unsplash.com/photo-${ph.id}?auto=format&fit=crop&q=70&w=${w}${h ? `&h=${h}` : ""}`;

/** A square crop centred on the face, for avatars and portrait chips. */
export const faceSrc = (ph: Photo, size: number) =>
  `https://images.unsplash.com/photo-${ph.id}?auto=format&fit=crop&crop=faces&q=72&w=${size}&h=${size}`;

export const audiencePhoto: Record<string, PhotoKey> = {
  "health-insurance-consultants-2": "brokers",
  "third-party-administrators-2": "review",
  "self-funded-employers-2": "factory",
  "insurance-companies-with-fully-insured-plans-2": "boardroom",
  "health-plans-2": "couple",
  "stop-loss-carriers-and-captives-2": "city",
  "clinics-and-healthcare-providers-2": "bloodPressure",
  "employer-clinics-page": "clinicVisit",
  "accountable-care-organizations-2": "consult",
  "population-health-management-teams-2": "careTeam",
  "health-management-mendors": "nurse",
};

export const groupPhoto: Record<string, PhotoKey> = {
  advisors: "brokers",
  risk: "factory",
  clinical: "bloodPressure",
  programs: "nurse",
};

export const solutionPhoto: Record<string, PhotoKey> = {
  "healthcare-predictive-analytics": "analysts",
  "data-normalization-and-validation": "pharmacist",
  "clinical-reporting-and-outcome-assessment": "careTeam",
  "healthcare-management": "careVisit",
  "stop-loss-reporting": "workshop",
};
