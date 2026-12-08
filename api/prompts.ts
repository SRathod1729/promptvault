import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { MongoClient, type Collection } from 'mongodb';
import { z } from 'zod';

export const promptInput = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(300),
  content: z.string().trim().min(1).max(16000),
  category: z.enum(['Writing', 'Development', 'Research', 'Marketing', 'Productivity']),
  tags: z.array(z.string().trim().min(1).max(32)).max(8),
  visibility: z.enum(['private', 'community']),
  favorite: z.boolean(),
});

type Prompt = z.infer<typeof promptInput> & {
  id: string;
  owner: string;
  updatedAt: string;
};

const examples = [
  ['Writing', 'The first-draft editor', 'Turn rough notes into a clear first draft without losing your voice.', ['writing', 'editing'], 'You are my editor. Turn the notes below into a clear first draft for [audience]. Preserve my tone, avoid invented facts, and flag any detail that needs clarification.\n\nNotes: [paste notes]'],
  ['Development', 'Code review companion', 'Review a pull request for correctness, readability, and edge cases.', ['code review', 'engineering'], 'Review this diff for correctness, readability, and edge cases. Report actionable findings by severity. Suggest a focused test for each behavior change.\n\nDiff: [paste diff]'],
  ['Research', 'Research brief builder', 'Go from an open-ended question to a structured research plan.', ['research', 'strategy'], 'Turn [question] into a research brief. Outline what we know, what we need to validate, candidate sources, and a realistic sequence of next steps.'],
  ['Marketing', 'Launch copy studio', 'Draft a product launch announcement across three channels.', ['copywriting', 'launch'], 'Draft a launch email, social post, and product banner for [product]. Use only the benefits and evidence I provide. Tailor the call to action to each channel.'],
  ['Productivity', 'Weekly reset', 'Reflect on the week and pick three priorities for the next one.', ['planning', 'reflection'], 'Help me reflect on my week using the notes below. Group wins and blockers, then suggest three next-week priorities and one thing to defer.\n\nNotes: [paste notes]'],
  ['Development', 'Debugging partner', 'Turn a confusing bug report into a concrete debugging plan.', ['debugging', 'engineering'], 'Help diagnose [problem]. Ask about the expected behavior, environment, and recent changes. Propose the smallest observations that would distinguish likely causes.'],
] as const;

let collection: Collection<Prompt> | undefined;
let db: DatabaseSync | undefined;
if (process.env.MONGODB_URI) {
  const client = await MongoClient.connect(process.env.MONGODB_URI);
  collection = client.db(process.env.MONGODB_DATABASE ?? 'promptvault').collection<Prompt>('prompts');
  await collection.createIndex({ id: 1 }, { unique: true });
  await collection.createIndex({ owner: 1, updatedAt: -1 });
} else {
  mkdirSync('data', { recursive: true });
  db = new DatabaseSync('data/promptvault.sqlite');
  db.exec('PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS prompts (id TEXT PRIMARY KEY, owner TEXT NOT NULL, visibility TEXT NOT NULL, document TEXT NOT NULL)');
}

export async function list(owner: string, community: boolean) {
  const filter = community ? { visibility: 'community' as const } : { owner };
  return collection
    ? collection.find(filter, { projection: { _id: 0 } }).toArray()
    : db!.prepare(`SELECT document FROM prompts WHERE ${community ? 'visibility' : 'owner'} = ?`)
        .all(community ? 'community' : owner).map(row => JSON.parse(String(row.document)) as Prompt);
}

export async function get(id: string) {
  if (collection) return collection.findOne({ id }, { projection: { _id: 0 } });
  const row = db!.prepare('SELECT document FROM prompts WHERE id = ?').get(id);
  return row ? JSON.parse(String(row.document)) as Prompt : null;
}

export async function save(prompt: Prompt, create: boolean) {
  if (collection) {
    if (create) await collection.insertOne({ ...prompt });
    else return (await collection.replaceOne({ id: prompt.id, owner: prompt.owner }, prompt)).matchedCount > 0;
  } else if (create) {
    db!.prepare('INSERT INTO prompts VALUES (?, ?, ?, ?)').run(prompt.id, prompt.owner, prompt.visibility, JSON.stringify(prompt));
  } else {
    return db!.prepare('UPDATE prompts SET visibility = ?, document = ? WHERE id = ? AND owner = ?')
      .run(prompt.visibility, JSON.stringify(prompt), prompt.id, prompt.owner).changes > 0;
  }
  return true;
}

export async function remove(id: string, owner: string) {
  return collection
    ? (await collection.deleteOne({ id, owner })).deletedCount > 0
    : db!.prepare('DELETE FROM prompts WHERE id = ? AND owner = ?').run(id, owner).changes > 0;
}

export async function seed(owner: string) {
  const updatedAt = new Date().toISOString();
  await Promise.all(examples.map(([category, title, description, tags, content], index) =>
    save({ id: crypto.randomUUID(), owner, title, description, category, tags: [...tags], content,
      updatedAt, visibility: 'private', favorite: index === 1 }, true)));
}

if (!await get('community-welcome')) {
  // A fixed ID keeps this operation idempotent across restarts and concurrent starts.
  const [category, title, description, tags, content] = examples[0];
  try {
    await save({ id: 'community-welcome', owner: 'examples', title, description, category,
      tags: [...tags], content, favorite: false, visibility: 'community', updatedAt: '2026-01-01T00:00:00.000Z' }, true);
  } catch (error) {
    if (!await get('community-welcome')) throw error;
  }
}
