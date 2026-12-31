// Every unbuilt page renders this card, so anyone clicking around knows which tickets build it
// and which mock-up to follow. Delete it from your page once your story ships.
export default function StoryPlaceholder({ title, mockup, stories, children }) {
  return (
    <main className="container">
      <h1>{title}</h1>
      <section
        style={{
          border: '2px dashed var(--color-line)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-5)',
          background: 'var(--color-surface)',
        }}
      >
        <p style={{ marginTop: 0 }}>
          🚧 This screen is waiting on its developers. Build it to match mock-up <strong>{mockup}</strong>.
        </p>
        <ul>
          {stories.map((s) => (
            <li key={s}>
              <code>{s}</code>
            </li>
          ))}
        </ul>
        {children}
      </section>
    </main>
  );
}
