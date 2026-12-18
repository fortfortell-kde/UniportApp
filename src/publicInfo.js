// PUBLIC EXTERNAL INFORMATION (not application records).
// Stored as a manually reviewed static reference. Edit this file to add or correct verified items.
// Rule: never add an amount, date or location here unless an identifiable source supports it.
export const PUBLIC = {
  checked: "18 December 2026",
  how: "Stored as a verified static reference (manually reviewed). Not retrieved live.",
  website: { label: "University of Port Harcourt official website", url: "https://www.uniport.edu.ng" },
  address: {
    text: "East/West Road, PMB 5323, Choba, Port Harcourt 500001, Rivers State, Nigeria",
    source: { label: "uniRank: University of Port Harcourt location", url: "https://www.unirank.org/ng/uni/university-of-port-harcourt/map/" },
    note: "Secondary source. Confirm on the official website.",
  },
  campuses: {
    text: "Wikipedia lists Choba, Abuja and Delta campuses at the university. Exact map positions for the Abuja and Delta campuses have not been verified, so they are not shown on the map.",
    source: { label: "Wikipedia: Choba, Port Harcourt", url: "https://en.wikipedia.org/wiki/Choba,_Port_Harcourt" },
  },
  // Add more verified places here: { id, name, lat, lng, source:{label,url}, note }
  locations: [
    { id: "main", name: "Main campus, Choba", lat: 4.9071, lng: 6.917, source: { label: "Wikipedia: University of Port Harcourt (coordinates)", url: "https://en.wikipedia.org/wiki/University_of_Port_Harcourt" }, note: "Approximate campus position from a secondary source. Faculty, library, hostel and gate positions are not yet verified." },
  ],
  sections: [
    { id: "fees", title: "School fees and other charges", status: "Unavailable", note: "No current official UNIPORT fee schedule could be verified, so no amounts are shown. Several unofficial websites publish figures for 2026/2027; they were not used because they are not official and may conflict. Fees differ by programme and student category, so check the official schedule for your own category." },
    { id: "accept", title: "Acceptance fee and admission charges", status: "Unavailable", note: "No official figure could be verified. Use the official website or your admission letter." },
    { id: "cal", title: "Academic calendar", status: "Unavailable", note: "Third-party sites report that a revised calendar for 2024/2025 and 2025/2026 exists, but no official dates were verified here. The calendar in this app is entered by the admin and is not official unless they copy it from the university." },
    { id: "adm", title: "Admission requirements and deadlines", status: "Unavailable", note: "Not verified from an official source. Check the official website." },
  ],
};
