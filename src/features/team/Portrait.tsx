import type { Person } from '../../content/team';

const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');

/** 4:5 crop of a person's photo, or their initials on paper when there's no photo. */
export function Portrait({ person, className = '', eager = false }: { person: Person; className?: string; eager?: boolean }) {
  return (
    <div className={`relative aspect-[4/5] overflow-hidden bg-paper-deep ${className}`}>
      {person.photo ? (
        <img
          src={person.photo}
          alt={person.name}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: person.photoPosition ?? '50% 40%' }}
        />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-serif text-[clamp(1.5rem,5vw,2.75rem)] font-semibold text-ink/35">
          {initials(person.name)}
        </span>
      )}
    </div>
  );
}
