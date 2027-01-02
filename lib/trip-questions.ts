import type { Experience } from "./catalog";
import { experienceFacts, FACT_COPY } from "./experience-seo";
import { guideForProduct } from "./guide-paths";
import { requestDeadline, teaStartTimes } from "./kyoto-planning";
import { geiko, teaPath, teaOptions } from "./kyoto-tea";
import { pricingFor, yen } from "./pricing";

type Answer = { q: string; a: string };
export function addTripQuestions(x: Experience, existing: Answer[]) {
  const kind = guideForProduct(x.slug);
  const dinner = x.slug === geiko;
  if (!kind && !dinner) return existing;
  const result = [...existing];
  function add(q: string, a?: string) {
    if (a && result.length < 18 && !result.some(f => f.q === q)) result.push({q,a});
  }
  const facts = experienceFacts(x,"en");
  const fact = (key: keyof typeof FACT_COPY.en) => facts.find(f => f.name === FACT_COPY.en[key])?.value;
  const price = pricingFor(x,"en");
  const pair = price.rows.find(r => r.party === 2);
  const peak = price.highSeason?.rows.find(r => r.party === 2);
  if (dinner) {
    add("Can we plan a Kyoto geisha dinner for just two?", x.group + ". The room is reserved for your party. Include your preferred date and any alternative evenings in your request.");
    add("Should we book tea and dinner together?", "They are separate requests. [Compare Kyoto tea rooms](" + teaPath("en") + ") first, then allow time to travel between venues once both locations are confirmed.");
    add("What should we tell you about our family before we travel?", "Include each child’s age on the day of the meal, any dietary needs and your preferred start time so the venue can check arrangements.");
    if (x.venue?.known[0]) add("How do we get to dinner?", x.venue.known[0] + ". Check your confirmation for the exact address.");
  }
  if (kind === "tea") {
    add("Which Kyoto tea room suits a family or a larger group?", "This option: " + x.ages + " · " + x.group + ". [Compare private rooms and shared sessions](/en/kyoto-private-tea/) before choosing a date.");
    add("Do we need to know the tea ceremony steps?", "The host explains the steps in English. You can follow the demonstration when it is your turn to whisk the matcha.");
    add("What should I include in a family booking request?", "Give the total number attending, each child’s age on the visit date and any seating needs. Ask about nonparticipants before counting them out of your group.");
    add("Can I fit a tea ceremony and a geisha dinner into one day?", "Plan the tea session first and leave time to cross Kyoto. The [private dinner](/en/kyoto/evening-with-geiko/) requires its own availability check.");
  }
  if (kind === "ramen") add("Should I choose Tokyo or Osaka for my class?", "Choose the city where you already have a free half day. [Compare Shibuya and Dotonbori start times](/en/ramen-making-classes/) before booking a train.");
  if (kind === "kendo") add("How do I choose between a small class and a group dojo?", "This session: " + x.ages + " · " + x.group + ". [Compare training styles and cities](/en/kendo-experiences/) if your group includes younger guests or has a tight schedule.");
  if (x.slug === "dotonbori-ramen-class" && x.availability?.startTimes.includes("13:30")) {
    add("Can I finish the 13:30 Osaka ramen class by 15:00?",
      "Plan on about 105 minutes at the Dotonbori kitchen. Arrive at 13:15 for the 13:30 class. The 90 minutes include eating your ramen, so expect to finish around 15:00. Leave extra time to walk back to Namba Station before catching a train.");
  } else if (x.slug === "nihonbashi-kendo-experience" && pair) {
    add("How much time and money should two beginners allow for kendo in Tokyo?",
      "For two participants aged 16–64, the standard total is " + yen(pair.total) + " including tax, uniforms, armour and bamboo swords. For ages 6–15 or 65 and over, request a reduced-rate quote with each participant’s age. Allow about two hours for training plus a six- to seven-minute walk each way from Ningyōchō Station. Check the entrance photo in your confirmation.");
  } else {
    add("How much time should we set aside in our itinerary?", x.duration + " for the experience itself. Allow extra time for travel to and from " + x.area + ".");
  }
  if (x.slug === "kyoto-higashiyama-private-tea-ceremony" && pair && peak) {
    const rental = price.addOns?.find(a => a.id === "kimono" && a.perGuest && !a.priceFrom);
    if (rental?.price) {
      const extra = rental.price * 2;
      add("What does private tea in Higashiyama cost for two with kimono rental?",
        "For two guests renting one kimono each, the total including tax is " + yen(pair.total + extra) + " in regular season or " + yen(peak.total + extra) + " in peak season. Both totals include " + yen(extra) + " for the two rentals. For a 14:00 ceremony, arrive for dressing at 13:00 and expect to finish tea around 14:45. Allow time to change back and return both kimono by 17:00.");
    }
  }
  if (pair && price.unit === "group" && !price.visitRates) {
    add("How much should two guests budget for the base plan?", (peak ? "Regular season: " : "") + yen(pair.total) + " for two" + (peak ? ". Peak season: " + yen(peak.total) + " for two" : "") + ". Check your date and any extras in the quote.");
  } else add("What is the starting price in Japanese yen?", fact("price"));
  add("What does the base price cover?", fact("included"));
  add("Which costs should I budget for separately?", fact("excluded"));
  const starts = teaOptions.includes(x.slug) ? teaStartTimes(x, "en") : x.availability?.startTimes.join(", ");
  add("What start times can I request from abroad?", starts ? starts.replace("\n", ". ") + " (Japan time). Availability depends on the date." : undefined);
  if (!dinner) add("What is the deadline for a request?", teaOptions.includes(x.slug) ? requestDeadline(x, "en") ?? fact("cutoff") : fact("cutoff"));
  add("Can I request a date before I arrive in Japan?", "Yes. Use the date you will be in Japan and check the local time carefully if you are crossing the international date line. Wait for confirmation before fixing the rest of your itinerary.");
  return result;
}
