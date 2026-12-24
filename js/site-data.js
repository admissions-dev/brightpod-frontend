/* BrightPod – site data. Edit timings, programmes and contact details HERE.
   The website and the server both read this file. No prices are stored on the website.
   A schedule's "name" is sent to the server with each application, so change it only together with the backend.
   Add a "label" to show parents different words.
   Keep the part after "window.BP_SITE =" as valid JSON (double quotes, no comments inside the braces). */
window.BP_SITE = {
  "name": "BrightPod Preschool & Academy",
  "tagline": "Where little dreams begin!",
  "location": "Jubilee Road, Behind Jubilee Juma Masjid, Perinthalmanna, Kerala 679322",
  "phone": "8590200407",
  "phoneDisplay": "85902 00407",
  "whatsapp": "918590200407",
  "email": "admissions@brightpod.in",
  "feeDueDay": 5,
  "programmes": ["Playschool", "Nursery", "Daycare", "Evening Tuition"],
  "schedules": [
    { "id": "half", "name": "Half-Day Care", "short": "Half-Day", "time": "9:00 AM – 1:00 PM", "desc": "Mornings of play, songs and early learning.", "for": ["Playschool", "Nursery", "Daycare"] },
    { "id": "extended", "name": "Extended Care", "short": "Extended", "time": "9:00 AM – 3:30 PM", "desc": "Adds afternoon activities and rest time.", "for": ["Playschool", "Nursery", "Daycare"] },
    { "id": "full", "name": "Full-Day Care", "short": "Full-Day", "time": "9:00 AM – 5:00 PM", "desc": "A complete, caring day for working parents.", "for": ["Playschool", "Nursery", "Daycare"] },
    { "id": "evening", "name": "Evening (6–8 PM daily)", "label": "Evening Tuition", "short": "Evening", "time": "6:00 PM – 8:00 PM, Monday to Saturday", "desc": "Mathematics, English and Science for Std 8 to 10.", "for": ["Evening Tuition"] }
  ]
};
