// Sample data for the "Demo Realty" workspace shown to real-estate agents.
// Everything here is fictional: made-up projects and people. Pure data, no I/O. Never
// put a real person or a real phone number here.

export type DemoProperty = {
  project_name: string;
  builder: string;
  location: string;
  description: string;
  price_range: string;
  configurations: string;
  amenities: string;
};

export type DemoLead = {
  name: string;
  phone: string;
  budget: string | null;
  property_type: string | null;
  preferred_location: string | null;
  timeline: string | null;
  purpose: string | null;
  status: string;
  interest_level: string;
};

export const DEMO_PROPERTIES: DemoProperty[] = [
  {
    project_name: "Skyline Residency",
    builder: "Demo Builders",
    location: "Sector 150, Noida",
    description: "Sample project for demonstration only. Possession expected December 2028.",
    price_range: "85 lakh to 1.4 crore",
    configurations: "2 BHK, 3 BHK",
    amenities: "Clubhouse, swimming pool, gym, kids play area, 24x7 security",
  },
  {
    project_name: "Green Valley Villas",
    builder: "Demo Builders",
    location: "Sohna Road, Gurgaon",
    description: "Sample project for demonstration only. Ready to move.",
    price_range: "2.2 crore to 3.5 crore",
    configurations: "3 BHK villa, 4 BHK villa",
    amenities: "Private garden, gated community, jogging track, community hall",
  },
  {
    project_name: "Harbor Heights",
    builder: "Demo Builders",
    location: "Hinjewadi, Pune",
    description: "Sample project for demonstration only. Possession expected June 2027.",
    price_range: "62 lakh to 95 lakh",
    configurations: "1 BHK, 2 BHK",
    amenities: "Gym, co-working lounge, rooftop garden, EV charging",
  },
];

// Phone numbers start with 0 on purpose: normalizeIndianPhone() rejects them, so the
// Call button can never dial a sample lead (and so never a stranger). To demo a call,
// add a new lead with the visitor's own number, with their consent, in the meeting.
export const DEMO_LEADS: DemoLead[] = [
  { name: "Aarav Mehta", phone: "+91 00000 00001", budget: "90 lakh", property_type: "2 BHK", preferred_location: "Noida", timeline: "within 3 months", purpose: "self use", status: "Site Visit", interest_level: "High" },
  { name: "Neha Kapoor", phone: "+91 00000 00002", budget: "1.2 crore", property_type: "3 BHK", preferred_location: "Gurgaon", timeline: "within 6 months", purpose: "investment", status: "Interested", interest_level: "High" },
  { name: "Rohan Iyer", phone: "+91 00000 00003", budget: "70 lakh", property_type: "2 BHK", preferred_location: "Pune", timeline: "this year", purpose: "self use", status: "Follow Up", interest_level: "Medium" },
  { name: "Simran Kaur", phone: "+91 00000 00004", budget: null, property_type: null, preferred_location: null, timeline: null, purpose: null, status: "New", interest_level: "Pending" },
  { name: "Vikram Rao", phone: "+91 00000 00005", budget: null, property_type: "3 BHK", preferred_location: "Noida", timeline: null, purpose: null, status: "New", interest_level: "Pending" },
  { name: "Ananya Das", phone: "+91 00000 00006", budget: null, property_type: null, preferred_location: null, timeline: null, purpose: null, status: "No Answer", interest_level: "Pending" },
  { name: "Karan Malhotra", phone: "+91 00000 00007", budget: "2.5 crore", property_type: "4 BHK villa", preferred_location: "Gurgaon", timeline: "within 3 months", purpose: "self use", status: "Interested", interest_level: "High" },
  { name: "Pooja Nair", phone: "+91 00000 00008", budget: null, property_type: null, preferred_location: null, timeline: null, purpose: null, status: "Not Interested", interest_level: "Low" },
];

export const DEMO_CONSENT_SOURCE = "demo workspace sample data";
