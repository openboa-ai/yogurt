import type { AgentMeshEdge } from "@openboa/yogurt";

/** The sample roster stays fixed as work moves between colleagues. */
export interface Colleague {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly team: string;
  readonly summary: string;
  readonly prop?: "document" | "magnifier" | "laptop";
  readonly state: "working" | "ready" | "done";
}

// Stable seating by desk keeps coworkers near each other as assignments change.
const seats = `Amy Ben Kit Cleo Emi Dex Fin Asha Gia Isa
Jo Nia Omi Pax Rae Tia Val Wes Xia Leo
Yan Zoe Uma Bo Dee Max Eli Gus Mae Hope
Hana Ira Jin Fay Ky Lu Nell Opal Quinn Drew
Rio Pip Taj Uri Cal Vera Wynn Kai Xiu Yves
Zia Sol Bly Coco Esme Fox Gale Ines June Ken
Hale Mo Hugo Neo Orla Arun Noa Sage Priya Theo
Ren Sam Seb Una Vic Will Leon Yuri Zuri Ada
Cora Dan Eve Femi Gem Ivy Jude Kim Mia Nico
Lumi Pia Xena Rose Seth Owen Tim Yara Zara Bri`.split(/\s+/);
export const seatOrder = new Map(seats.map((name, index) => [name.toLowerCase(), index]));
const names = seats.filter((name) => !["Sol", "Kai", "Noa"].includes(name));

// One column per team, one row per step in the recorded exchange.
const desks = [
  ["Research", "Field researcher"],
  ["Archive", "Archivist"],
  ["Publishing", "Copy editor"],
  ["Operations", "Coordinator"],
  ["Mapping", "Cartographer"],
  ["Quality", "Reviewer"],
] as const;

const exchanges = [
  ["Hana", "Cal", "Collected the field notes", "field notes"],
  ["Amy", "Leo", "Indexed the interviews", "interview index"],
  ["Emi", "Asha", "Set the photo order", "photo sequence"],
  ["Pip", "Theo", "Listed the open shifts", "open shifts"],
  ["Hale", "Xena", "Traced the river path", "river path"],
  ["Arun", "Bri", "Flagged duplicate entries", "duplicate records"],
  ["Cal", "Seb", "Matched notes to stations", "station list"],
  ["Leo", "Uma", "Aligned recording times", "recording times"],
  ["Asha", "Mae", "Added photo credits", "image credits"],
  ["Theo", "Sage", "Matched shifts to crews", "crew assignments"],
  ["Xena", "Owen", "Marked river crossings", "crossing markers"],
  ["Bri", "Lumi", "Compared original entries", "source pairs"],
  ["Seb", "Fay", "Grouped stations by region", "regional groups"],
  ["Uma", "Kit", "Linked six transcripts", "transcript links"],
  ["Mae", "Max", "Checked the captions", "caption edits"],
  ["Sage", "Drew", "Covered the late shift", "shift plan"],
  ["Owen", "Hugo", "Named the crossings", "map labels"],
  ["Lumi", "Leon", "Isolated two duplicates", "duplicate pairs"],
  ["Fay", "Hana", "Filed the regional notes", "regional notes"],
  ["Kit", "Amy", "Filed six interviews", "archive receipts"],
  ["Max", "Emi", "Prepared the photo proof", "page proof"],
  ["Drew", "Pip", "Confirmed the shift plan", "shift times"],
  ["Hugo", "Hale", "Checked the map scale", "map proof"],
  ["Leon", "Arun", "Closed the duplicate check", "review notes"],
] as const;

export const companyRoster = names.map((name, index) => {
  const assignment = exchanges.findIndex(([from]) => name === from);
  const desk = desks[(assignment < 0 ? index : assignment) % desks.length];
  if (!desk) throw new Error("Missing sample desk");
  const [team, role] = desk;
  return { id: name.toLowerCase(), name, role, team };
});

export const playbackTicks = exchanges.length - desks.length;

/** A 36-second sample loop. Each step replaces just one of the six active transfers. */
export function companyFrame(tick: number) {
  const frame = tick % playbackTicks;
  const completed = exchanges.slice(0, frame + 1);
  const active = exchanges.slice(frame + 1, frame + 1 + desks.length);
  const colleagues = companyRoster.map((person): Colleague => {
    const match = active.find(([from, to]) => person.name === from || person.name === to);
    if (match) {
      const [from, to, , item] = match;
      const summary =
        person.name === from
          ? `Sharing the ${item} with ${to}`
          : `Checking the ${item} from ${from}`;
      const prop =
        person.name === to ? "magnifier" : person.team === "Operations" ? "laptop" : "document";
      return { ...person, state: "working", summary, prop };
    }
    const last = completed.find(([from]) => person.name === from);
    if (last) return { ...person, state: "done", summary: last[2] };
    return { ...person, state: "ready", summary: "No active assignment" };
  });
  const links: AgentMeshEdge[] = active.map(([from, to, , label]) => ({
    id: `${from}-${to}`,
    from: from.toLowerCase(),
    to: to.toLowerCase(),
    kind: "peer_review",
    active: true,
    label,
  }));
  const observations = exchanges
    .slice(0, frame + 1 + desks.length)
    .toReversed()
    .map(([name, to, title, item], index) => {
      const actor = colleagues.find((person) => person.name === name);
      if (!actor) throw new Error(`Missing sample actor ${name}`);
      const time = `08:14:${23 + (frame - index) * 2}`;
      return { id: `${actor.id}-${time}`, actor, title, time, to, item };
    });
  return { colleagues, links, observations, events: observations.slice(0, 4) };
}
