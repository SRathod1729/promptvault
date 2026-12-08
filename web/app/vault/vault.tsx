'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import Button from '@atlaskit/button/new';
import {
  ArrowDown, ArrowDownToLine, ArrowUpRight, Bookmark, Braces, Check, ChevronDown, Code2, Copy,
  FileText, Globe2, LayoutGrid, LibraryBig, LockKeyhole, Megaphone, Plus, Search,
  Sparkles, Star, WandSparkles, X,
} from 'lucide-react';
import { theme } from '../../../packages/ui/tokens';

const categories = {
  Writing: FileText, Development: Code2, Research: Search, Marketing: Megaphone, Productivity: Bookmark,
};
type Category = keyof typeof categories;
type Draft = {
  title: string; description: string; content: string; category: Category;
  tags: string[]; favorite: boolean; visibility: 'private' | 'community';
};
type Prompt = Draft & { id: string; owned: boolean; updatedAt: string };
type View = 'vault' | 'favorites' | 'community';
const empty: Draft = { title: '', description: '', content: '', category: 'Writing', tags: [], favorite: false, visibility: 'private' };

async function request<T>(path: string, method = 'GET', body?: object): Promise<T> {
  const response = await fetch('/api' + path, {
    method, headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new Error(problem?.error ?? 'The server is unavailable. Try again.');
  }
  return response.status === 204 ? undefined as T : response.json();
}

function message(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.';
}

export default function Vault({ initialPrompt }: { initialPrompt?: string }) {
  const [view, setView] = useState<View>(initialPrompt ? 'community' : 'vault');
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [tag, setTag] = useState('');
  const [sort, setSort] = useState('category');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState<Prompt | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [tagText, setTagText] = useState('');
  const [busy, setBusy] = useState(false);
  const [tagging, setTagging] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const loadVersion = useRef(0);
  const importRequest = useRef<Promise<{ imported: number }> | null>(null);
  const announcedImport = useRef(false);
  const initialSelection = useRef(initialPrompt);
  const modalOpen = Boolean(selected || draft);

  const load = useCallback(async () => {
    const current = ++loadVersion.current;
    try {
      importRequest.current ??= request<{ imported: number }>('/legacy-import', 'POST');
      const { imported } = await importRequest.current;
      const rows = await request<Prompt[]>('/prompts' + (view === 'community' ? '?view=community' : ''));
      if (current === loadVersion.current) {
        setPrompts(rows);
        setError('');
        if (imported && !announcedImport.current) {
          setNotice('Your previous browser vault was imported.');
          announcedImport.current = true;
        }
        if (initialSelection.current && view === 'community') {
          const match = rows.find(prompt => prompt.id === initialSelection.current);
          if (match) setSelected(match);
          else setNotice('This prompt is no longer shared.');
          initialSelection.current = undefined;
        }
      }
    } catch (failure) {
      importRequest.current = null;
      if (current === loadVersion.current) setError(message(failure));
    } finally {
      if (current === loadVersion.current) setLoading(false);
    }
  }, [view]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (modalOpen && !dialog.current?.open) dialog.current?.showModal();
    if (!modalOpen && dialog.current?.open) dialog.current.close();
  }, [modalOpen]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timeout);
  }, [notice]);

  function go(destination: View) {
    if (view === destination) return;
    loadVersion.current++;
    setLoading(true);
    setPrompts([]);
    setError('');
    setView(destination);
    setQuery('');
    setCategory('All');
    setTag('');
  }

  function create() {
    setSelected(null);
    setTagText('');
    setFormError('');
    setDraft({ ...empty, visibility: view === 'community' ? 'community' : 'private' });
  }

  function close() {
    if (busy || tagging) return;
    setSelected(null);
    setDraft(null);
    setFormError('');
    setConfirmDelete(false);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft || busy) return;
    const tags = [...new Set(tagText.split(',').map(tag => tag.trim()).filter(Boolean))];
    setBusy(true);
    setFormError('');
    try {
      await request(selected ? '/prompts/' + selected.id : '/prompts', selected ? 'PUT' : 'POST', { ...draft, tags });
      setNotice(selected ? 'Prompt updated' : 'Prompt created');
      setDraft(null);
      setSelected(null);
      await load();
    } catch (failure) { setFormError(message(failure)); }
    finally { setBusy(false); }
  }

  async function suggest() {
    if (!draft || tagging) return;
    setTagging(true);
    setFormError('');
    try {
      const { tags } = await request<{ tags: string[] }>('/tags', 'POST', { content: draft.content });
      setTagText(current => [...new Set([...current.split(',').map(tag => tag.trim()).filter(Boolean), ...tags])].slice(0, 8).join(', '));
    } catch (failure) { setFormError(message(failure)); }
    finally { setTagging(false); }
  }

  async function favorite(prompt: Prompt) {
    setBusy(true);
    try {
      await request('/prompts/' + prompt.id, 'PUT', { ...prompt, favorite: !prompt.favorite });
      await load();
    } catch (failure) { setNotice(message(failure)); }
    finally { setBusy(false); }
  }

  async function destroy(prompt: Prompt) {
    setBusy(true);
    try {
      await request('/prompts/' + prompt.id, 'DELETE');
      setSelected(null);
      setConfirmDelete(false);
      setNotice('Prompt deleted');
      await load();
    } catch (failure) { setFormError(message(failure)); }
    finally { setBusy(false); }
  }

  async function duplicate(prompt: Prompt) {
    setBusy(true);
    setFormError('');
    try {
      await request('/prompts/' + prompt.id + '/duplicate', 'POST');
      setNotice('Private copy saved to My vault');
      setSelected(null);
      if (view === 'vault') await load();
      else go('vault');
    } catch (failure) { setFormError(message(failure)); }
    finally { setBusy(false); }
  }

  async function share(prompt: Prompt) {
    try {
      await navigator.clipboard.writeText(new URL('/community/' + prompt.id, window.location.origin).href);
      setNotice('Share link copied');
    } catch { setNotice('Clipboard unavailable. Open the public link to copy it.'); }
  }

  async function copy(prompt: Prompt) {
    try { await navigator.clipboard.writeText(prompt.content); setNotice('Prompt copied'); }
    catch { setNotice('Clipboard unavailable. Open the prompt to select its text.'); }
  }

  const text = query.trim().toLowerCase();
  const tags = [...new Set(prompts.flatMap(prompt => prompt.tags))].sort();
  const filtered = prompts.filter(prompt =>
    (view !== 'favorites' || prompt.favorite) &&
    (!tag || prompt.tags.includes(tag)) &&
    (category === 'All' || category === prompt.category) &&
    [prompt.title, prompt.description, prompt.content, prompt.category, ...prompt.tags].some(value => value.toLowerCase().includes(text)),
  ).sort((a, b) => {
    if (sort === 'title') return a.title.localeCompare(b.title);
    if (sort === 'updated') return b.updatedAt.localeCompare(a.updatedAt);
    return Object.keys(categories).indexOf(a.category) - Object.keys(categories).indexOf(b.category);
  });

  return (
    <div className="shell" style={theme as CSSProperties}>
      <aside className="sidebar">
        <Link className="brand" href="/">
          <span className="brand-icon"><Braces size={21} strokeWidth={2.3} /></span>
          Prompt<span>Vault</span>
        </Link>
        <nav aria-label="Workspace">
          <p className="nav-label">WORKSPACE</p>
          {([[LibraryBig, 'My vault', 'vault'], [Star, 'Favorites', 'favorites'], [Globe2, 'Community', 'community']] as const).map(([Icon, label, destination]) => (
            <button key={destination} className={view === destination ? 'nav active' : 'nav'} aria-current={view === destination ? 'page' : undefined} onClick={() => go(destination)}>
              <Icon size={18} />{label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom"><UserButton /><div><strong>Personal workspace</strong><small>Account settings</small></div></div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="crumb"><span>Workspace</span><span className="slash">/</span><strong>{view === 'community' ? 'Community' : view === 'favorites' ? 'Favorites' : 'My vault'}</strong></div>
          <div className="top-actions">{view !== 'community' && <a className="export-vault" href="/api/vault/export" download><ArrowDownToLine size={16} /> Export vault</a>}<Button appearance="primary" iconBefore={() => <Plus size={17} />} onClick={create}>New prompt</Button></div>
        </header>
        <main>
          <section className="hero">
            <div className="hero-text">
              <span className="hero-label"><Sparkles size={14} /> PROMPT LIBRARY</span>
              <h1>{view === 'community' ? 'Community vault' : view === 'favorites' ? 'Your favorites' : 'Your prompt vault'}</h1>
              <p>{view === 'community' ? 'Explore prompts shared with the community.' : view === 'favorites' ? 'Find the prompts you’ve starred for quick access.' : 'Save the prompts that work. Find them when you need them.'}</p>
              <button className="hero-action" onClick={create}><Plus size={16} /> Create a prompt</button>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="orbit one" /><div className="orbit two" /><div className="orbit three" />
              <div className="art-card rear" /><div className="art-card middle" />
              <div className="art-card front"><span className="art-icon"><Braces size={23} /></span><div className="art-lines"><i /><i /><i /></div></div>
              <Sparkles className="art-spark" size={31} /><span className="art-dot" />
            </div>
          </section>

          <section className="library" aria-labelledby="library-title">
            <div className="section-head">
              <div><h2 id="library-title">{view === 'community' ? 'Shared prompts' : view === 'favorites' ? 'Starred prompts' : 'All prompts'}</h2>
                <span className="count">{loading ? 'Loading prompts…' : `${filtered.length} ${filtered.length === 1 ? 'prompt' : 'prompts'}`}</span></div>
              <label className="search"><Search size={17} /><input ref={search} value={query} onChange={e => setQuery(e.target.value)} aria-label="Search prompts" placeholder="Search prompts…" />{query && <button className="icon-button" title="Clear search" onClick={() => { setQuery(''); search.current?.focus(); }}><X size={15} /></button>}</label>
            </div>

            <div className="filter-row">
              <div className="filters" aria-label="Filter by category">
                <button className={category === 'All' ? 'chip checked' : 'chip'} aria-pressed={category === 'All'} onClick={() => setCategory('All')}><LayoutGrid size={14} /> All categories</button>
                {(Object.keys(categories) as Category[]).map(name => <button className={category === name ? 'chip checked' : 'chip'} aria-pressed={category === name} key={name} onClick={() => setCategory(name)}>{name}</button>)}
              </div>
              <div className="filter-controls"><label className="sort"><select aria-label="Filter by tag" value={tag} onChange={e => setTag(e.target.value)}><option value="">All tags</option>{tags.map(value => <option key={value}>{value}</option>)}</select><ChevronDown size={13} /></label><label className="sort"><ArrowDown size={14} /><select aria-label="Sort prompts" value={sort} onChange={e => setSort(e.target.value)}><option value="category">Category</option><option value="updated">Last updated</option><option value="title">Title A–Z</option></select><ChevronDown size={13} /></label></div>
            </div>

            {error && <div className="empty" role="alert"><p>{error}</p><Button onClick={() => void load()}>Retry</Button></div>}
            {!loading && !error && filtered.length === 0 && <div className="empty"><LibraryBig size={28} /><h3>{query || tag || category !== 'All' ? 'No matching prompts' : 'No prompts here yet'}</h3><p>{query || tag || category !== 'All' ? 'Try another search or category.' : view === 'favorites' ? 'Star a prompt in your vault to find it here.' : 'Create a prompt to add it here.'}</p></div>}
            <div className="grid">
              {filtered.map(prompt => {
                const Icon = categories[prompt.category];
                return <article className="card" key={prompt.id}>
                  <div className="card-top">
                    <span className={`category-icon ${prompt.category.toLowerCase()}`}><Icon size={19} /></span>
                    {prompt.owned && <button className={prompt.favorite ? 'icon-button starred' : 'icon-button'} title={prompt.favorite ? 'Remove from favorites' : 'Add to favorites'} aria-pressed={prompt.favorite} disabled={busy} onClick={() => void favorite(prompt)}><Star size={18} fill={prompt.favorite ? 'currentColor' : 'none'} /></button>}
                  </div>
                  <span className="category-name">{prompt.category}</span>
                  <button className="card-title" onClick={() => { setFormError(''); setSelected(prompt); }}>{prompt.title}</button>
                  <p className="description">{prompt.description || prompt.content}</p>
                  <div className="tags">{prompt.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                  <footer><span>{prompt.visibility === 'community' ? <Globe2 size={14} /> : <LockKeyhole size={13} />}{prompt.visibility === 'community' ? 'Community' : 'Private'}</span>
                    <div><button className="icon-button" title="Copy prompt" onClick={() => void copy(prompt)}><Copy size={15} /></button><button className="icon-button" title="Open prompt" onClick={() => { setFormError(''); setSelected(prompt); }}><ArrowUpRight size={17} /></button></div>
                  </footer>
                </article>;
              })}
            </div>
          </section>
        </main>
      </div>

      <dialog ref={dialog} onCancel={event => { event.preventDefault(); close(); }} aria-labelledby="dialog-title">
        <div className="dialog-head"><h2 id="dialog-title">{draft ? selected ? 'Edit prompt' : 'New prompt' : selected?.title}</h2><button className="icon-button" title="Close" onClick={close} disabled={busy || tagging}><X size={22} /></button></div>
        {draft ? <form onSubmit={submit} className="prompt-form">
          <label>Title<input value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} required maxLength={100} /></label>
          <label>Description<input value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} maxLength={300} /></label>
          <label>Prompt<textarea value={draft.content} onChange={e => setDraft({ ...draft, content: e.target.value })} required maxLength={16000} rows={6} /></label>
          <div className="field-row">
            <label>Category<select value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value as Category })}>{Object.keys(categories).map(name => <option key={name}>{name}</option>)}</select></label>
            <label>Visibility<select value={draft.visibility} onChange={e => setDraft({ ...draft, visibility: e.target.value as Draft['visibility'] })}><option value="private">Private</option><option value="community">Community</option></select></label>
          </div>
          <label>Tags <small>Comma-separated, up to 8</small><input value={tagText} onChange={e => setTagText(e.target.value)} /></label>
          <Button iconBefore={() => <WandSparkles size={16} />} isDisabled={tagging || busy || !draft.content.trim()} onClick={() => void suggest()}>{tagging ? 'Suggesting…' : 'Suggest tags with Gemini'}</Button>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="dialog-actions"><Button onClick={close} isDisabled={busy || tagging}>Cancel</Button><Button appearance="primary" type="submit" isDisabled={busy || tagging}>{busy ? 'Saving…' : 'Save prompt'}</Button></div>
        </form> : selected && <div className="prompt-detail">
          <p>{selected.description}</p><pre>{selected.content}</pre>
          <div className="tags">{[...new Set([selected.category, ...selected.tags])].map(tag => <span key={tag}>{tag}</span>)}</div>
          <div className="exports">
            <Button isDisabled={busy} onClick={() => void duplicate(selected)}>{selected.owned ? 'Duplicate' : 'Save to my vault'}</Button>
            {selected.visibility === 'community' && <><Button onClick={() => void share(selected)}>Copy share link</Button><Link href={`/community/${selected.id}`}>Public page</Link></>}
            <Button onClick={() => void copy(selected)} iconBefore={() => <Copy size={15} />}>Copy text</Button>
            {[['json', 'JSON'], ['notion', 'Notion Markdown'], ['pdf', 'PDF']].map(([format, title]) => <a key={format} href={`/api/prompts/${selected.id}/export/${format}`} download><ArrowDownToLine size={14} />{title}</a>)}
          </div>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          {selected.owned && <div className="dialog-actions">
            {confirmDelete ? <><span>Delete this prompt permanently?</span><Button isDisabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</Button><Button appearance="danger" isDisabled={busy} onClick={() => void destroy(selected)}>Delete prompt</Button></> :
              <><Button onClick={() => setConfirmDelete(true)}>Delete</Button><Button appearance="primary" onClick={() => { setTagText(selected.tags.join(', ')); setDraft(selected); }}>Edit prompt</Button></>}
          </div>}
        </div>}
        {notice && modalOpen && <div className="toast modal-toast" role="status"><Check size={17} />{notice}</div>}
      </dialog>
      {notice && !modalOpen && <div className="toast" role="status"><Check size={17} />{notice}</div>}
    </div>
  );
}
