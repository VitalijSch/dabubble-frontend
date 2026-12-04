import { GROWING_HOVER_FILL } from "@/components/hoverBackgrounds";

type SamplePerson = { name: string; isYou: boolean };

const SAMPLE_PEOPLE: readonly SamplePerson[] = [
  { name: "Frederik Beck", isYou: true },
  { name: "Sofia Müller", isYou: false },
  { name: "Noah Braun", isYou: false },
  { name: "Elise Roth", isYou: false },
  { name: "Elias Neumann", isYou: false },
  { name: "Steffen Hoffmann", isYou: false },
];

export function DirectMessageList() {
  return (
    <ul aria-label="Direktnachrichten" className="flex flex-col gap-[13px] pl-[25px]">
      {SAMPLE_PEOPLE.map((person) => (
        <li key={person.name}>
          <PersonButton person={person} />
        </li>
      ))}
    </ul>
  );
}

function PersonButton({ person }: { person: SamplePerson }) {
  const shownName = person.isYou ? `${person.name} (Du)` : person.name;

  return (
    <button
      type="button"
      className={`hover:text-purple-1 focus-visible:outline-purple-1 relative flex h-[58px] w-fit cursor-pointer items-center gap-[15px] rounded-full px-5 text-lg leading-[25px] text-black transition-colors focus-visible:outline-2 ${GROWING_HOVER_FILL}`}
    >
      <span className="relative">{shownName}</span>
    </button>
  );
}
