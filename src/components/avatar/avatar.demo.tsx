import { Avatar } from './avatar';

const PEOPLE = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Edsger Dijkstra', 'Barbara Liskov', 'Donald Knuth'];

export default function AvatarDemo() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Avatar name="Ada Lovelace" size="small" />
        <Avatar name="Ada Lovelace" />
        <Avatar name="Ada Lovelace" size="large" />
        <Avatar name="Ada Lovelace" size="xlarge" />
        <Avatar />
      </div>
      <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 16, margin: 0, padding: 0, listStyle: 'none' }}>
        {PEOPLE.map((name) => (
          <li key={name} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Avatar name={name} size="small" decorative />
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}
